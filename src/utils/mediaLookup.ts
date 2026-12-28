import { MediaItem, MediaType } from '../types';

export interface LookupCandidate {
  id: string;
  type: MediaType;
  titlePt: string;
  titleOriginal: string;
  year: number;
  runtimeMinutes?: number;
  runtimeLabel: string;
  imdbRating: number;
  imdbId?: string;
  genres: string[];
  directorOrCreator: string;
  cast: string[];
  country: string;
  language: string;
  platform: string;
  synopsis: string;
  posterUrl: string;
  source: 'iTunes' | 'TVMaze';
}

const GENRE_PT: Record<string, string> = {
  Drama: 'Drama',
  Comedy: 'Comédia',
  Crime: 'Crime',
  Thriller: 'Suspense',
  Mystery: 'Mistério',
  'Science-Fiction': 'Ficção Científica',
  'Sci-Fi & Fantasy': 'Ficção Científica',
  Action: 'Ação',
  'Action & Adventure': 'Ação e Aventura',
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
  Documentary: 'Documentário',
  Animation: 'Animação',
  Family: 'Família',
  'Kids & Family': 'Família',
  Western: 'Faroeste',
  Anime: 'Anime',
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
};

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

function normalizePlatform(raw?: string | null): string {
  if (!raw) return 'A confirmar';
  const low = raw.toLowerCase();
  if (low.includes('netflix')) return 'Netflix';
  if (low.includes('apple')) return 'Apple TV+';
  if (low.includes('prime') || low.includes('amazon')) return 'Prime Video';
  if (low.includes('hbo') || low === 'max') return 'Max';
  if (low.includes('disney') || low === 'fx' || low === 'hulu' || low === 'star+') return 'Disney+';
  if (low.includes('paramount') || low.includes('showtime')) return 'Paramount+';
  return raw;
}

export async function lookupMediaByName(
  query: string,
  type: MediaType
): Promise<LookupCandidate[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  if (type === 'series') {
    const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Falha ao buscar séries');
    const data = (await resp.json()) as Array<{
      show: {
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
      };
    }>;

    return data.slice(0, 6).map(({ show }) => {
      const year = show.premiered ? parseInt(show.premiered.slice(0, 4), 10) || 2025 : 2025;
      const epMins = show.averageRuntime || show.runtime || 45;
      const genres = (show.genres || []).map((g) => GENRE_PT[g] || g).slice(0, 3);
      return {
        id: `tvmaze-${show.id}`,
        type: 'series',
        titlePt: show.name,
        titleOriginal: show.name,
        year,
        runtimeMinutes: epMins * 8,
        runtimeLabel: `~${epMins} min/ep`,
        imdbRating: Number((show.rating?.average || 0).toFixed(1)),
        imdbId: show.externals?.imdb || undefined,
        genres: genres.length ? genres : ['Série'],
        directorOrCreator: show.network?.name || show.webChannel?.name || 'A definir',
        cast: [],
        country: show.webChannel?.country?.name || show.network?.country?.name || '—',
        language: show.language ? LANG_PT[show.language] || show.language : 'Inglês',
        platform: normalizePlatform(show.webChannel?.name || show.network?.name),
        synopsis: show.summary ? stripHtml(show.summary) : '',
        posterUrl: show.image?.original || show.image?.medium || '',
        source: 'TVMaze',
      };
    });
  }

  // Movies: iTunes Search API (free, CORS-friendly, BR store returns PT-BR titles & synopses!)
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    q
  )}&entity=movie&country=br&lang=pt_br&limit=6`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('Falha ao buscar filmes');
  const json = (await resp.json()) as {
    results?: Array<{
      trackId: number;
      trackName?: string;
      artistName?: string;
      releaseDate?: string;
      primaryGenreName?: string;
      trackTimeMillis?: number;
      artworkUrl100?: string;
      longDescription?: string;
      shortDescription?: string;
      country?: string;
    }>;
  };

  return (json.results || []).slice(0, 6).map((r) => {
    const mins = r.trackTimeMillis ? Math.round(r.trackTimeMillis / 60000) : undefined;
    const h = mins ? Math.floor(mins / 60) : 0;
    const m = mins ? mins % 60 : 0;
    const runtimeLabel = mins ? (h > 0 ? `${h}h ${m}min` : `${m}min`) : '—';
    const year = r.releaseDate ? parseInt(r.releaseDate.slice(0, 4), 10) || 2025 : 2025;
    const art = r.artworkUrl100
      ? r.artworkUrl100.replace(/\d+x\d+bb/, '900x1350bb')
      : '';
    const genre = r.primaryGenreName ? GENRE_PT[r.primaryGenreName] || r.primaryGenreName : 'Drama';
    return {
      id: `itunes-${r.trackId}`,
      type: 'movie',
      titlePt: r.trackName || q,
      titleOriginal: r.trackName || q,
      year,
      runtimeMinutes: mins,
      runtimeLabel,
      imdbRating: 0,
      genres: [genre],
      directorOrCreator: r.artistName || 'A definir',
      cast: [],
      country: r.country === 'BRA' ? 'EUA / Internacional' : r.country || '—',
      language: 'Inglês',
      platform: 'A confirmar',
      synopsis: r.longDescription || r.shortDescription || '',
      posterUrl: art,
      source: 'iTunes',
    };
  });
}

export function candidateToMediaItem(c: LookupCandidate, trailerId?: string, note?: string): MediaItem {
  return {
    id: `${c.id}-${Date.now()}`,
    type: c.type,
    titlePt: c.titlePt,
    titleOriginal: c.titleOriginal,
    year: c.year,
    runtimeMinutes: c.runtimeMinutes,
    runtimeLabel: c.runtimeLabel,
    imdbRating: c.imdbRating,
    imdbId: c.imdbId,
    genres: c.genres,
    directorOrCreator: c.directorOrCreator,
    cast: c.cast,
    country: c.country,
    language: c.language,
    platform: c.platform,
    synopsis: c.synopsis || 'Sem sinopse cadastrada ainda.',
    userNote: note?.trim() || undefined,
    posterUrl: c.posterUrl,
    trailerLegendadoId: trailerId,
    trailerOriginalId: trailerId,
    status: 'watchlist',
    addedAt: new Date().toISOString(),
  };
}
