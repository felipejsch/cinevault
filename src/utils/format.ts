import { MediaItem, WatchStatus } from '../types';

export const STATUS_META: Record<
  WatchStatus,
  { label: string; shortLabel: string; dotClass: string; badgeClass: string }
> = {
  watchlist: {
    label: 'Quero assistir',
    shortLabel: 'Quero ver',
    dotClass: 'bg-[#e5b454]',
    badgeClass: 'bg-[#e5b454]/12 text-[#f0cb7a] border-[#e5b454]/25',
  },
  watching: {
    label: 'Assistindo',
    shortLabel: 'Assistindo',
    dotClass: 'bg-sky-400',
    badgeClass: 'bg-sky-500/12 text-sky-300 border-sky-400/25',
  },
  watched: {
    label: 'Já assisti',
    shortLabel: 'Visto',
    dotClass: 'bg-emerald-400',
    badgeClass: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/25',
  },
};

export function cycleStatus(status: WatchStatus): WatchStatus {
  if (status === 'watchlist') return 'watching';
  if (status === 'watching') return 'watched';
  return 'watchlist';
}

export function getPlatformStyle(platform: string): string {
  const p = platform.toLowerCase();
  if (p.includes('netflix')) return 'bg-red-500/15 text-red-300 border-red-500/25';
  if (p.includes('prime')) return 'bg-sky-500/15 text-sky-300 border-sky-500/25';
  if (p.includes('apple')) return 'bg-zinc-200/12 text-zinc-200 border-zinc-200/25';
  if (p.includes('max') || p.includes('hbo')) return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25';
  if (p.includes('disney')) return 'bg-blue-500/15 text-blue-300 border-blue-500/25';
  if (p.includes('a24') || p.includes('cinema')) return 'bg-[#e5b454]/15 text-[#f0cb7a] border-[#e5b454]/25';
  return 'bg-white/8 text-zinc-300 border-white/12';
}

export function extractYouTubeId(input: string): string | undefined {
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const rx of patterns) {
    const m = trimmed.match(rx);
    if (m) return m[1];
  }
  return undefined;
}

export function buildYouTubeEmbedUrl(videoId: string, preferPtCaptions = false): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    autoplay: '1',
    playsinline: '1',
  });
  if (preferPtCaptions) {
    params.set('cc_load_policy', '1');
    params.set('cc_lang_pref', 'pt');
    params.set('hl', 'pt-BR');
  }
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export function buildYouTubeSearchUrl(item: MediaItem): string {
  const query = `${item.titleOriginal} ${item.year} trailer legendado portugues`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function getImdbUrl(item: MediaItem): string {
  if (item.imdbId) return `https://www.imdb.com/title/${item.imdbId}/`;
  return `https://www.imdb.com/find/?q=${encodeURIComponent(`${item.titleOriginal} ${item.year}`)}`;
}

export function formatTotalHours(items: MediaItem[]): string {
  const mins = items.reduce((acc, item) => acc + (item.runtimeMinutes || 0), 0);
  if (mins === 0) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getFallbackPosterSvg(title: string): string {
  const initials = title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1a1c24"/>
        <stop offset="100%" stop-color="#0b0c10"/>
      </linearGradient>
    </defs>
    <rect width="600" height="900" fill="url(#g)"/>
    <circle cx="300" cy="360" r="110" fill="none" stroke="rgba(229,180,84,0.28)" stroke-width="2"/>
    <text x="300" y="382" text-anchor="middle" fill="#e5b454" font-family="Georgia, serif" font-size="68">${initials}</text>
    <text x="300" y="540" text-anchor="middle" fill="#f5f2eb" font-family="Georgia, serif" font-size="28" opacity="0.85">${title
      .replace(/[<>&'"]/g, '')
      .slice(0, 28)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
