import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Play,
  Star,
  Clock,
  Globe,
  Award,
  ExternalLink,
  Check,
  Eye,
  Bookmark,
  Trash2,
  Subtitles,
  Volume2,
  Sparkles,
  Calendar,
  CheckCheck,
  EyeOff,
} from 'lucide-react';
import { MediaItem, WatchStatus } from '../types';
import {
  buildYouTubeEmbedUrl,
  buildYouTubeSearchUrl,
  getImdbUrl,
  getPlatformStyle,
  getFallbackPosterSvg,
} from '../utils/format';

interface DetailModalProps {
  item: MediaItem | null;
  autoplayTrailer?: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: WatchStatus) => void;
  onUpdatePersonalRating: (id: string, rating: number) => void;
  onUpdateUserNote: (id: string, note: string) => void;
  onRemoveItem?: (id: string) => void;
  onAddSuggestion?: (item: MediaItem, status?: WatchStatus) => void;
  onDismissSuggestion?: (id: string) => void;
  isInWatchlist: boolean;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  item,
  autoplayTrailer = false,
  onClose,
  onUpdateStatus,
  onUpdatePersonalRating,
  onUpdateUserNote,
  onRemoveItem,
  onAddSuggestion,
  onDismissSuggestion,
  isInWatchlist,
}) => {
  const [showTrailer, setShowTrailer] = useState(autoplayTrailer);
  const [trailerTrack, setTrailerTrack] = useState<'legendado' | 'original'>('legendado');
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    if (!item) return;
    setShowTrailer(autoplayTrailer);
    setNoteDraft(item.userNote || '');
    if (item.trailerLegendadoId) {
      setTrailerTrack('legendado');
    } else {
      setTrailerTrack('original');
    }
  }, [item, autoplayTrailer]);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  const activeVideoId =
    trailerTrack === 'legendado'
      ? item.trailerLegendadoId || item.trailerOriginalId
      : item.trailerOriginalId || item.trailerLegendadoId;

  const activeIsLegendado =
    (trailerTrack === 'legendado' && Boolean(item.trailerLegendadoId)) ||
    (!item.trailerOriginalId && Boolean(item.trailerLegendadoId));

  const statusButtons: { value: WatchStatus; label: string; icon: React.ReactNode }[] = [
    { value: 'watchlist', label: 'Quero Ver', icon: <Bookmark className="w-3.5 h-3.5" /> },
    { value: 'watching', label: 'Assistindo', icon: <Eye className="w-3.5 h-3.5" /> },
    { value: 'watched', label: 'Já Assisti', icon: <Check className="w-3.5 h-3.5" /> },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5 md:p-8">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Dialog */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="relative z-10 w-full max-w-5xl max-h-[100vh] sm:max-h-[92vh] sm:rounded-[28px] bg-[#0e0f14] border border-white/[0.12] shadow-2xl overflow-y-auto no-scrollbar"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="sticky top-4 float-right mr-4 z-30 w-10 h-10 rounded-full bg-black/70 hover:bg-white text-[#f5f2eb] hover:text-[#08080a] border border-white/15 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header / Backdrop or Trailer Stage */}
          <div className="relative w-full overflow-hidden">
            {showTrailer && activeVideoId ? (
              <div className="bg-black pt-2">
                <div className="relative aspect-video w-full bg-black">
                  <iframe
                    key={`${activeVideoId}-${activeIsLegendado}`}
                    src={buildYouTubeEmbedUrl(activeVideoId, !activeIsLegendado)}
                    title={`Trailer de ${item.titlePt}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
                {/* Trailer controls bar */}
                <div className="px-6 py-3 bg-[#121319] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.trailerLegendadoId && (
                      <button
                        onClick={() => setTrailerTrack('legendado')}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition-colors cursor-pointer ${
                          trailerTrack === 'legendado'
                            ? 'bg-[#e5b454] text-[#08080a] border-[#e5b454]'
                            : 'bg-white/[0.04] text-[#cfccc6] border-white/[0.1] hover:bg-white/[0.08]'
                        }`}
                      >
                        <Subtitles className="w-3.5 h-3.5" />
                        Legendado PT-BR
                      </button>
                    )}
                    {item.trailerOriginalId && (
                      <button
                        onClick={() => setTrailerTrack('original')}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition-colors cursor-pointer ${
                          trailerTrack === 'original' || !item.trailerLegendadoId
                            ? 'bg-[#f5f2eb] text-[#08080a] border-[#f5f2eb]'
                            : 'bg-white/[0.04] text-[#cfccc6] border-white/[0.1] hover:bg-white/[0.08]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Original (c/ opção de legenda CC)
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <a
                      href={`https://www.youtube.com/watch?v=${activeVideoId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#b5b3ac] hover:text-[#e5b454] flex items-center gap-1 transition-colors"
                    >
                      Abrir no YouTube
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={buildYouTubeSearchUrl(item)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#8d8d99] hover:text-[#f5f2eb] flex items-center gap-1 transition-colors"
                    >
                      Buscar mais legendados
                    </a>
                    <button
                      onClick={() => setShowTrailer(false)}
                      className="text-xs text-[#9898a3] hover:text-white underline cursor-pointer"
                    >
                      Ocultar player
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative h-[260px] sm:h-[320px] w-full overflow-hidden -mt-10">
                <img
                  src={item.backdropUrl || item.posterUrl}
                  alt=""
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
                  }}
                  className="w-full h-full object-cover opacity-55 blur-md scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f14] via-[#0e0f14]/55 to-[#0e0f14]/35" />

                {activeVideoId ? (
                  <button
                    onClick={() => setShowTrailer(true)}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 group cursor-pointer"
                  >
                    <span className="w-16 h-16 rounded-full bg-[#e5b454] text-[#08080a] flex items-center justify-center shadow-2xl shadow-black/60 group-hover:scale-110 transition-transform duration-300">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </span>
                    <span className="px-4 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-xs font-medium text-[#f5f2eb] flex items-center gap-1.5">
                      <Subtitles className="w-3.5 h-3.5 text-[#e5b454]" />
                      {item.trailerLegendadoId
                        ? 'Reproduzir Trailer Legendado'
                        : 'Reproduzir Trailer Original'}
                    </span>
                  </button>
                ) : (
                  <a
                    href={buildYouTubeSearchUrl(item)}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 group cursor-pointer"
                  >
                    <span className="w-16 h-16 rounded-full bg-white/15 hover:bg-[#e5b454] text-[#f5f2eb] hover:text-[#08080a] border border-white/25 flex items-center justify-center shadow-2xl backdrop-blur-md transition-all duration-300">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </span>
                    <span className="px-4 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-xs font-medium text-[#f5f2eb] flex items-center gap-1.5">
                      <Subtitles className="w-3.5 h-3.5 text-[#e5b454]" />
                      Buscar Trailer Legendado no YouTube
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Body Content */}
          <div className="px-6 md:px-10 pb-10 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {/* Left Poster Column */}
              <div className="md:col-span-4 space-y-5">
                <div
                  className={`relative aspect-[2/3] w-48 md:w-full mx-auto md:mx-0 rounded-2xl overflow-hidden poster-shadow ${
                    !showTrailer ? 'md:-mt-28' : ''
                  }`}
                >
                  <img
                    src={item.posterUrl}
                    alt={item.titlePt}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* IMDb & Platform Box */}
                <div className="rounded-2xl bg-[#14161d] border border-white/[0.08] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase font-mono tracking-widest text-[#7d7d88]">
                      Avaliação IMDb
                    </span>
                    <a
                      href={getImdbUrl(item)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[#e5b454] hover:underline flex items-center gap-1"
                    >
                      Ver no IMDb
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <Star className="w-5 h-5 text-[#f5c518] fill-[#f5c518] self-center" />
                    <span className="font-mono text-3xl font-bold text-[#f5f2eb] tabular-nums">
                      {item.imdbRating.toFixed(1)}
                    </span>
                    <span className="font-mono text-sm text-[#6e6e78]">/ 10</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#e5b454] to-[#f5c518]"
                      style={{ width: `${Math.min(100, item.imdbRating * 10)}%` }}
                    />
                  </div>
                </div>

                {/* Technical Specs */}
                <div className="rounded-2xl bg-[#14161d] border border-white/[0.08] p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#7d7d88] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Ano
                    </span>
                    <span className="font-mono text-[#e5e2dc] tabular-nums">{item.year}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#7d7d88] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Duração
                    </span>
                    <span className="font-mono text-[#e5e2dc]">{item.runtimeLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#7d7d88] flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" /> País / Idioma
                    </span>
                    <span className="text-[#e5e2dc] text-right">
                      {item.country} · {item.language}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[#7d7d88]">Onde assistir</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${getPlatformStyle(
                        item.platform
                      )}`}
                    >
                      {item.platform}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Details Column */}
              <div className="md:col-span-8 space-y-6">
                {/* Title Header */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.rank && (
                      <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#e5b454]/15 text-[#f0cb7a] border border-[#e5b454]/30">
                        #{String(item.rank).padStart(2, '0')} na sua lista
                      </span>
                    )}
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-white/[0.06] text-[#b5b3ac]">
                      {item.type === 'series' ? 'Série' : 'Filme'}
                    </span>
                  </div>

                  <h2 className="font-editorial text-4xl sm:text-5xl leading-[0.98] text-[#f5f2eb]">
                    {item.titlePt}
                  </h2>
                  {item.titleOriginal !== item.titlePt && (
                    <p className="font-editorial italic text-xl text-[#9898a3]">
                      {item.titleOriginal}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {item.genres.map((g) => (
                      <span
                        key={g}
                        className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-xs text-[#cfccc6]"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Add suggestion buttons or Status controls */}
                {!isInWatchlist && onAddSuggestion ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => onAddSuggestion(item, 'watchlist')}
                      className="h-11 px-6 rounded-full bg-[#e5b454] hover:bg-[#efc36a] text-[#08080a] text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#e5b454]/20"
                    >
                      <Sparkles className="w-4 h-4" />
                      Quero Ver (+)
                    </button>
                    <button
                      onClick={() => onAddSuggestion(item, 'watched')}
                      className="h-11 px-5 rounded-full bg-white/[0.06] hover:bg-emerald-500/20 border border-white/[0.12] hover:border-emerald-400/40 text-[#f5f2eb] hover:text-emerald-300 text-xs font-medium flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <CheckCheck className="w-4 h-4" />
                      Já assisti
                    </button>
                    {onDismissSuggestion && (
                      <button
                        onClick={() => {
                          onDismissSuggestion(item.id);
                          onClose();
                        }}
                        className="h-11 px-4 rounded-full bg-white/[0.04] hover:bg-red-500/15 border border-white/[0.1] hover:border-red-400/35 text-[#9898a3] hover:text-red-300 text-xs font-medium flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <EyeOff className="w-4 h-4" />
                        Não quero
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {statusButtons.map((btn) => {
                      const active = item.status === btn.value;
                      return (
                        <button
                          key={btn.value}
                          onClick={() => onUpdateStatus(item.id, btn.value)}
                          className={`h-10 px-4 rounded-full text-xs font-medium flex items-center gap-1.5 border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#f5f2eb] text-[#08080a] border-[#f5f2eb]'
                              : 'bg-white/[0.04] text-[#b5b3ac] border-white/[0.1] hover:bg-white/[0.08] hover:text-white'
                          }`}
                        >
                          {btn.icon}
                          {btn.label}
                        </button>
                      );
                    })}

                    {!showTrailer && activeVideoId && (
                      <button
                        onClick={() => setShowTrailer(true)}
                        className="h-10 px-4 rounded-full bg-[#e5b454]/15 hover:bg-[#e5b454] border border-[#e5b454]/35 text-[#f0cb7a] hover:text-[#08080a] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Assistir Trailer
                      </button>
                    )}
                  </div>
                )}

                {/* Synopsis */}
                <div className="space-y-2">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7d7d88]">
                    Sinopse
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#dcd9d2] leading-relaxed">
                    {item.synopsis}
                  </p>
                </div>

                {/* Why watch / awards / curiosity */}
                {(item.awards || item.curiosity || item.reasonToWatch) && (
                  <div className="grid grid-cols-1 gap-3">
                    {item.awards && (
                      <div className="rounded-2xl bg-[#e5b454]/[0.08] border border-[#e5b454]/22 p-4 flex items-start gap-3">
                        <Award className="w-4 h-4 text-[#e5b454] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#e5b454] mb-0.5">
                            Destaques & Prêmios
                          </div>
                          <p className="text-xs text-[#efe5cf] leading-relaxed">{item.awards}</p>
                        </div>
                      </div>
                    )}
                    {(item.curiosity || item.reasonToWatch) && (
                      <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 flex items-start gap-3">
                        <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-300 mb-0.5">
                            {item.reasonToWatch ? 'Por que assistir' : 'Curiosidade'}
                          </div>
                          <p className="text-xs text-[#cfccc6] leading-relaxed">
                            {item.reasonToWatch || item.curiosity}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Director & Cast */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-white/[0.07]">
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7d7d88] mb-2">
                      {item.type === 'series' ? 'Criação / Showrunner' : 'Direção'}
                    </h3>
                    <p className="text-sm text-[#f5f2eb] font-medium">{item.directorOrCreator}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7d7d88] mb-2">
                      Elenco Principal
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {item.cast.map((actor) => (
                        <span
                          key={actor}
                          className="px-2.5 py-1 rounded-full bg-white/[0.05] text-xs text-[#d5d2cb]"
                        >
                          {actor}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Personal Rating & Note (only if in watchlist) */}
                {isInWatchlist && (
                  <div className="pt-4 border-t border-white/[0.07] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7d7d88]">
                        Sua Avaliação
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const filled = (item.personalRating || 0) >= star;
                          return (
                            <button
                              key={star}
                              onClick={() =>
                                onUpdatePersonalRating(
                                  item.id,
                                  item.personalRating === star ? 0 : star
                                )
                              }
                              className="p-1 cursor-pointer transition-transform hover:scale-110"
                              aria-label={`Avaliar com ${star} estrelas`}
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  filled
                                    ? 'text-[#e5b454] fill-[#e5b454]'
                                    : 'text-[#44454f] hover:text-[#9898a3]'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7d7d88] block">
                        Suas Anotações
                      </label>
                      <textarea
                        value={noteDraft}
                        onChange={(e) => {
                          setNoteDraft(e.target.value);
                          onUpdateUserNote(item.id, e.target.value);
                        }}
                        rows={3}
                        placeholder="Por que você quer assistir, quem indicou, o que achou depois..."
                        className="w-full rounded-2xl bg-[#14161d] border border-white/[0.09] focus:border-[#e5b454]/50 p-3.5 text-xs text-[#e5e2dc] placeholder-[#686874] outline-none resize-none transition-colors"
                      />
                    </div>

                    {onRemoveItem && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => {
                            onRemoveItem(item.id);
                            onClose();
                          }}
                          className="text-xs text-red-300/75 hover:text-red-300 flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remover da lista
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
