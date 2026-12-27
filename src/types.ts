export type MediaType = 'movie' | 'series';

export type WatchStatus = 'watchlist' | 'watching' | 'watched';

export type ViewMode = 'grid' | 'editorial' | 'list' | 'showcase';

export interface MediaItem {
  id: string;
  rank?: number;
  type: MediaType;
  titlePt: string;
  titleOriginal: string;
  year: number;
  runtimeMinutes?: number;
  runtimeLabel: string; // e.g. "2h 53min" or "2 temporadas · 19 eps"
  seasons?: number;
  imdbRating: number;
  imdbId?: string;
  genres: string[];
  directorOrCreator: string;
  cast: string[];
  country: string;
  language: string;
  platform: string; // e.g. "Netflix", "Prime Video", "Nos Cinemas / A24", "Apple TV+"
  synopsis: string;
  curiosity?: string;
  userNote?: string;
  awards?: string;
  posterUrl: string;
  backdropUrl?: string;
  trailerLegendadoId?: string;
  trailerLegendadoLabel?: string;
  trailerOriginalId?: string;
  trailerOriginalLabel?: string;
  accentColor?: string;
  status: WatchStatus;
  personalRating?: number; // 0..5
  addedAt: string;
  isSuggestion?: boolean;
  reasonToWatch?: string;
}

export interface WatchlistState {
  status: WatchStatus;
  personalRating?: number;
  userNote?: string;
}
