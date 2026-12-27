import { MediaItem } from '../types';

interface TvMazeShow {
  id: number;
  name: string;
  language?: string;
  genres?: string[];
  premiered?: string;
  averageRuntime?: number;
  runtime?: number;
  rating?: { average?: number | null };
  network?: { name?: string; country?: { name?: string } } | null;
  webChannel?: { name?: string; country?: { name?: string } } | null;
  externals?: { imdb?: string | null };
  image?: { medium?: string; original?: string } | null;
  summary?: string | null;
}

const GENRE_PT: Record<string, string> = {
  Drama: 'Drama',
  Comedy: 'Comédia',
  Crime: 'Crime',
  Thriller: 'Suspense',
  Mystery: 'Mistério',
  'Science-Fiction': 'Ficção Científica',
  Action: 'Ação',
  Adventure: 'Aventura',
  Fantasy: 'Fantasia',
  Horror: 'Terror',
  Romance: 'Romance',
  History: 'História',
  War: 'Guerra',
  Supernatural: 'Sobrenatural',
  Medical: 'Médico',
  Legal: 'Jurídico',
  Espionage: 'Espionagem',
  Family: 'Família',
  Music: 'Música',
  Anime: 'Anime',
  Western: 'Faroeste',
  Sports: 'Esporte',
  'Slice of Life': 'Cotidiano',
};

const LANG_PT: Record<string, string> = {
  English: 'Inglês',
  Spanish: 'Espanhol',
  French: 'Francês',
  German: 'Alemão',
  Japanese: 'Japonês',
  Korean: 'Coreano',
  Portuguese: 'Português',
  Italian: 'Italiano',
  Danish: 'Dinamarquês',
  Swedish: 'Sueco',
  Norwegian: 'Norueguês',
};

const SKIP_GENRES = new Set([
  'Reality',
  'Talk-Show',
  'Game-Show',
  'News',
  'DIY',
  'Food',
  'Travel',
  'Nature',
  'Children',
]);

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizePlatform(show: TvMazeShow): string {
  const raw = show.webChannel?.name || show.network?.name || 'Streaming';
  const low = raw.toLowerCase();
  if (low.includes('netflix')) return 'Netflix';
  if (low.includes('apple')) return 'Apple TV+';
  if (low.includes('prime') || low.includes('amazon')) return 'Prime Video';
  if (low.includes('hbo') || low === 'max') return 'Max';
  if (low.includes('disney') || low === 'fx' || low === 'hulu' || low === 'star+') return 'Disney+';
  if (low.includes('paramount') || low.includes('showtime')) return 'Paramount+';
  return raw;
}

function toMediaItem(show: TvMazeShow): MediaItem {
  const year = show.premiered ? parseInt(show.premiered.slice(0, 4), 10) || 2024 : 2024;
  const epMins = show.averageRuntime || show.runtime || 48;
  const genresPt = (show.genres || [])
    .map((g) => GENRE_PT[g] || g)
    .filter(Boolean)
    .slice(0, 3);

  const country =
    show.webChannel?.country?.name || show.network?.country?.name || 'Internacional';
  const lang = show.language ? LANG_PT[show.language] || show.language : 'Inglês';

  return {
    id: `tvmaze-${show.id}`,
    type: 'series',
    titlePt: show.name,
    titleOriginal: show.name,
    year,
    runtimeMinutes: epMins * 8,
    runtimeLabel: `~${epMins} min/ep`,
    imdbRating: Number((show.rating?.average || 7.8).toFixed(1)),
    imdbId: show.externals?.imdb || undefined,
    genres: genresPt.length ? genresPt : ['Série', 'Drama'],
    directorOrCreator: show.network?.name || show.webChannel?.name || 'Série de TV',
    cast: [],
    country,
    language: lang,
    platform: normalizePlatform(show),
    synopsis: show.summary ? stripHtml(show.summary) : 'Série aclamada descoberta no catálogo contínuo.',
    reasonToWatch: `Sugestão contínua · Nota ${Number(show.rating?.average || 7.8).toFixed(1)} no catálogo TVMaze.`,
    posterUrl: show.image?.original || show.image?.medium || '',
    status: 'watchlist',
    addedAt: new Date().toISOString(),
    isSuggestion: true,
  };
}

export interface DiscoveryCursor {
  page: number;
  buffer: MediaItem[];
  minRating: number;
}

export async function fetchMoreSeriesBatch(
  cursor: DiscoveryCursor,
  existingTitles: Set<string>,
  existingImdbIds: Set<string>,
  existingIds: Set<string>,
  desiredCount = 8
): Promise<{ items: MediaItem[]; nextCursor: DiscoveryCursor; exhausted: boolean }> {
  const collected: MediaItem[] = [];
  let page = cursor.page;
  let minRating = cursor.minRating;
  const buffer = [...cursor.buffer];

  const seenKey = (item: MediaItem) => item.titleOriginal.trim().toLowerCase();

  const tryAdd = (item: MediaItem) => {
    if (existingIds.has(item.id)) return false;
    if (item.imdbId && existingImdbIds.has(item.imdbId)) return false;
    if (existingTitles.has(seenKey(item))) return false;
    existingIds.add(item.id);
    if (item.imdbId) existingImdbIds.add(item.imdbId);
    existingTitles.add(seenKey(item));
    collected.push(item);
    return true;
  };

  // First drain buffer
  while (buffer.length > 0 && collected.length < desiredCount) {
    const next = buffer.shift()!;
    tryAdd(next);
  }

  let attempts = 0;
  let exhausted = false;

  while (collected.length < desiredCount && attempts < 6) {
    attempts += 1;
    try {
      const resp = await fetch(`https://api.tvmaze.com/shows?page=${page}`);
      if (resp.status === 404) {
        exhausted = true;
        break;
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const shows = (await resp.json()) as TvMazeShow[];
      page += 1;

      if (!Array.isArray(shows) || shows.length === 0) {
        exhausted = true;
        break;
      }

      // Filter high-quality scripted series with crisp posters & summaries
      const candidates = shows
        .filter((s) => {
          if (!s.image?.original && !s.image?.medium) return false;
          if (!s.summary || s.summary.length < 40) return false;
          const rating = s.rating?.average ?? 0;
          if (rating < minRating) return false;
          const genres = s.genres || [];
          if (genres.some((g) => SKIP_GENRES.has(g))) return false;
          return true;
        })
        .sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0))
        .map(toMediaItem);

      for (const c of candidates) {
        if (collected.length < desiredCount) {
          tryAdd(c);
        } else {
          buffer.push(c);
        }
      }

      // Gradually relax threshold only if pages stay sparse
      if (collected.length < desiredCount && page > 4 && minRating > 7.2) {
        minRating = 7.2;
      }
    } catch {
      break;
    }
  }

  return {
    items: collected,
    nextCursor: { page, buffer, minRating },
    exhausted,
  };
}
