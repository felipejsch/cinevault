import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Check,
  Play,
  Star,
  Tv,
  Sparkles,
  Clock,
  EyeOff,
  CheckCheck,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Loader2,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { MediaItem, WatchStatus } from '../types';
import { getPlatformStyle, getFallbackPosterSvg } from '../utils/format';

interface SeriesSuggestionsProps {
  suggestions: MediaItem[];
  watchlistStatusById: Map<string, WatchStatus>;
  dismissedIds: Set<string>;
  onAddSuggestion: (item: MediaItem, status?: WatchStatus) => void;
  onRemoveSuggestion: (id: string) => void;
  onDismissSuggestion: (id: string) => void;
  onRestoreSuggestion: (id: string) => void;
  onOpenDetail: (item: MediaItem, autoplayTrailer?: boolean) => void;
  onLoadMoreLive: () => Promise<number>;
  isLoadingLive: boolean;
  canLoadMoreLive: boolean;
  onGoToMySeries?: () => void;
}

const PAGE_SIZE = 8;

export const SeriesSuggestions: React.FC<SeriesSuggestionsProps> = ({
  suggestions,
  watchlistStatusById,
  dismissedIds,
  onAddSuggestion,
  onRemoveSuggestion,
  onDismissSuggestion,
  onRestoreSuggestion,
  onOpenDetail,
  onLoadMoreLive,
  isLoadingLive,
  canLoadMoreLive,
  onGoToMySeries,
}) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showDismissed, setShowDismissed] = useState(false);

  const activeSuggestions = suggestions.filter((s) => !dismissedIds.has(s.id));
  const dismissedSuggestions = suggestions.filter((s) => dismissedIds.has(s.id));

  const displayedList = showDismissed
    ? dismissedSuggestions
    : activeSuggestions.slice(0, visibleCount);

  const remainingCount = Math.max(0, activeSuggestions.length - visibleCount);
  const addedCount = suggestions.filter((s) => watchlistStatusById.has(s.id)).length;
  const watchedCount = suggestions.filter(
    (s) => watchlistStatusById.get(s.id) === 'watched'
  ).length;

  const handleLoadMore = async () => {
    if (remainingCount > 0) {
      setVisibleCount((c) => c + PAGE_SIZE);
      return;
    }
    const added = await onLoadMoreLive();
    if (added > 0) {
      setVisibleCount((c) => c + added);
    }
  };

  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e5b454]/12 border border-[#e5b454]/25 text-[#f0cb7a] font-mono text-[10px] uppercase tracking-[0.2em]">
            <Sparkles className="w-3 h-3" />
            Curadoria + Catálogo Contínuo · {suggestions.length} carregadas
          </span>
          <h2 className="font-editorial text-4xl sm:text-5xl text-[#f5f2eb] leading-none">
            Sugestões de <span className="italic text-[#e5b454]">Séries</span>
          </h2>
          <p className="text-sm text-[#9898a3] max-w-2xl">
            Escolha o que entra na sua lista com <span className="text-[#e5b454] font-semibold">+ Quero ver</span>,
            marque como <span className="text-emerald-300 font-semibold">Já assisti</span> ou dispense com{' '}
            <span className="text-[#d0cdc6] font-semibold">Não quero</span>.
          </p>
        </div>

        {/* Status Summary & Dismissed Toggle */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="font-mono text-xs text-[#8d8d99] flex items-center gap-3">
            {onGoToMySeries && addedCount > 0 ? (
              <button
                onClick={onGoToMySeries}
                className="px-3 py-1 rounded-full bg-[#e5b454]/15 hover:bg-[#e5b454] border border-[#e5b454]/30 text-[#f0cb7a] hover:text-[#08080a] font-semibold transition-colors cursor-pointer"
              >
                {addedCount} na Minha Lista →
              </button>
            ) : (
              <span>
                <span className="text-[#f5f2eb] font-semibold">{addedCount}</span> na lista
              </span>
            )}
            <span className="text-white/15">·</span>
            <span>
              <span className="text-emerald-400 font-semibold">{watchedCount}</span> assistidas
            </span>
          </div>

          {dismissedSuggestions.length > 0 && (
            <button
              onClick={() => setShowDismissed((v) => !v)}
              className={`h-8 px-3.5 rounded-full text-[11px] font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                showDismissed
                  ? 'bg-[#f5f2eb] text-[#08080a] border-[#f5f2eb]'
                  : 'bg-white/[0.04] text-[#9898a3] border-white/[0.1] hover:text-[#f5f2eb] hover:bg-white/[0.08]'
              }`}
            >
              <EyeOff className="w-3 h-3" />
              {showDismissed
                ? 'Voltar às sugestões'
                : `Dispensadas (${dismissedSuggestions.length})`}
            </button>
          )}
        </div>
      </div>

      {/* Empty state if all dismissed or viewing empty dismissed */}
      {displayedList.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-[#0e0f14] border border-white/[0.08] space-y-3">
          <p className="font-editorial text-2xl text-[#f5f2eb]">
            {showDismissed
              ? 'Nenhuma série dispensada'
              : 'Você avaliou todas as sugestões!'}
          </p>
          <p className="text-xs text-[#8d8d99]">
            {showDismissed
              ? 'As séries marcadas como “Não quero” aparecerão aqui.'
              : 'Você pode revisar as séries dispensadas ou pedir novas recomendações no chat.'}
          </p>
          {showDismissed && (
            <button
              onClick={() => setShowDismissed(false)}
              className="mt-2 h-9 px-4 rounded-full bg-white/[0.08] text-xs text-[#f5f2eb] cursor-pointer"
            >
              Ver sugestões ativas
            </button>
          )}
        </div>
      ) : (
        /* Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {displayedList.map((series, idx) => {
              const currentStatus = watchlistStatusById.get(series.id);
              const isAdded = currentStatus === 'watchlist' || currentStatus === 'watching';
              const isWatched = currentStatus === 'watched';
              const isDismissed = dismissedIds.has(series.id);

              return (
                <motion.article
                  layout
                  key={series.id}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.32, delay: Math.min((idx % PAGE_SIZE) * 0.035, 0.25) }}
                  className={`group rounded-3xl overflow-hidden bg-[#101116] border transition-all duration-300 flex flex-col ${
                    isWatched
                      ? 'border-emerald-500/35 bg-[#0e1512]'
                      : isAdded
                      ? 'border-[#e5b454]/40 bg-[#14130f]'
                      : isDismissed
                      ? 'border-white/[0.06] opacity-75 hover:opacity-100'
                      : 'border-white/[0.08] hover:border-[#e5b454]/35'
                  }`}
                >
                  {/* Poster Top */}
                  <div
                    onClick={() => onOpenDetail(series, false)}
                    className="relative aspect-[2/3] w-full overflow-hidden bg-[#161820] cursor-pointer"
                  >
                    <img
                      src={series.posterUrl}
                      alt={series.titlePt}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(
                          series.titlePt
                        );
                      }}
                      className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
                        isDismissed ? 'grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-90' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101116] via-transparent to-black/45" />

                    {/* Top badges */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border backdrop-blur-md ${getPlatformStyle(
                          series.platform
                        )}`}
                      >
                        {series.platform}
                      </span>

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-[#f5c518]/30 font-mono text-[11px] font-semibold text-[#f5c518] tabular-nums">
                        <Star className="w-3 h-3 fill-[#f5c518]" />
                        {series.imdbRating.toFixed(1)}
                      </span>
                    </div>

                    {/* State pill on poster when marked */}
                    {(isAdded || isWatched) && (
                      <div className="absolute bottom-3 right-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md border flex items-center gap-1 ${
                            isWatched
                              ? 'bg-emerald-500/90 text-[#08080a] border-emerald-400'
                              : 'bg-[#e5b454]/95 text-[#08080a] border-[#f0cb7a]'
                          }`}
                        >
                          {isWatched ? (
                            <>
                              <CheckCheck className="w-3 h-3" />
                              Já assistida
                            </>
                          ) : (
                            <>
                              <Check className="w-3 h-3" />
                              Na sua lista
                            </>
                          )}
                        </span>
                      </div>
                    )}

                    {/* Quick trailer button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(series, true);
                      }}
                      title="Assistir Trailer"
                      className="absolute bottom-3 left-3 w-10 h-10 rounded-full bg-black/70 hover:bg-white text-[#f5f2eb] hover:text-[#08080a] border border-white/15 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </button>
                  </div>

                  {/* Copy */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-mono text-[10px] text-[#7d7d88]">
                        <Tv className="w-3 h-3 text-[#e5b454]" />
                        <span>{series.year}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {series.runtimeLabel}
                        </span>
                      </div>
                      <h3
                        onClick={() => onOpenDetail(series, false)}
                        className="font-editorial text-2xl text-[#f5f2eb] group-hover:text-[#e5b454] transition-colors cursor-pointer leading-tight"
                      >
                        {series.titlePt}
                      </h3>
                      {series.titleOriginal !== series.titlePt && (
                        <p className="font-editorial italic text-sm text-[#8d8d99]">
                          {series.titleOriginal}
                        </p>
                      )}
                      <p className="text-xs text-[#b5b3ac] leading-relaxed line-clamp-3">
                        {series.synopsis}
                      </p>
                    </div>

                    <div className="space-y-3">
                      {series.reasonToWatch && !isDismissed && (
                        <div className="bg-[#e5b454]/[0.07] border border-[#e5b454]/15 rounded-xl px-3 py-2">
                          <p className="text-[11px] text-[#e5c988]/90 leading-relaxed line-clamp-2">
                            {series.reasonToWatch}
                          </p>
                        </div>
                      )}

                      {/* Action Buttons Row */}
                      {isDismissed ? (
                        <button
                          onClick={() => onRestoreSuggestion(series.id)}
                          className="w-full h-9 rounded-full bg-white/[0.08] hover:bg-[#f5f2eb] text-[#e5e2dc] hover:text-[#08080a] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restaurar às sugestões
                        </button>
                      ) : (
                        <div className="grid grid-cols-12 gap-1.5 pt-2 border-t border-white/[0.07]">
                          {/* + Quero ver */}
                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            onClick={() => {
                              if (isAdded) onRemoveSuggestion(series.id);
                              else onAddSuggestion(series, 'watchlist');
                            }}
                            title={isAdded ? 'Remover da sua lista' : 'Adicionar como Quero Ver'}
                            className={`col-span-5 h-9 px-2 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                              isAdded
                                ? 'bg-[#e5b454] text-[#08080a]'
                                : 'bg-[#e5b454]/15 hover:bg-[#e5b454] text-[#f0cb7a] hover:text-[#08080a] border border-[#e5b454]/30'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
                                Na lista
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
                                Quero ver
                              </>
                            )}
                          </motion.button>

                          {/* Já assisti */}
                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            onClick={() => {
                              if (isWatched) onRemoveSuggestion(series.id);
                              else onAddSuggestion(series, 'watched');
                            }}
                            title={isWatched ? 'Desmarcar como assistida' : 'Marcar como Já assisti'}
                            className={`col-span-4 h-9 px-2 rounded-full text-[11px] font-medium flex items-center justify-center gap-1 border transition-all cursor-pointer whitespace-nowrap ${
                              isWatched
                                ? 'bg-emerald-500 text-[#08080a] border-emerald-400 font-semibold'
                                : 'bg-white/[0.04] hover:bg-emerald-500/20 text-[#cfccc6] hover:text-emerald-300 border-white/[0.1] hover:border-emerald-400/35'
                            }`}
                          >
                            <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{isWatched ? 'Assisti' : 'Já vi'}</span>
                          </motion.button>

                          {/* Não quero */}
                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            onClick={() => onDismissSuggestion(series.id)}
                            title="Não quero ver esta série"
                            aria-label={`Não quero ${series.titlePt}`}
                            className="col-span-3 h-9 px-2 rounded-full text-[11px] font-medium bg-white/[0.03] hover:bg-red-500/15 text-[#9898a3] hover:text-red-300 border border-white/[0.08] hover:border-red-400/30 flex items-center justify-center gap-1 transition-all cursor-pointer"
                          >
                            <EyeOff className="w-3.5 h-3.5 shrink-0" />
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Continuous Load More / Collapse Controls */}
      {!showDismissed && (remainingCount > 0 || canLoadMoreLive || visibleCount > PAGE_SIZE) && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          {(remainingCount > 0 || canLoadMoreLive) && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              disabled={isLoadingLive}
              onClick={handleLoadMore}
              className="h-12 px-7 rounded-full bg-[#e5b454] hover:bg-[#f0c66c] disabled:opacity-70 text-[#08080a] text-sm font-semibold flex items-center gap-2.5 shadow-xl shadow-[#e5b454]/15 transition-colors cursor-pointer"
            >
              {isLoadingLive ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Buscando mais séries...
                </>
              ) : remainingCount > 0 ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  Mais sugestões de séries
                  <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-[#08080a]/15 tabular-nums">
                    +{remainingCount}
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </>
              ) : (
                <>
                  <InfinityIcon className="w-4 h-4" />
                  Carregar mais séries (contínuo)
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </motion.button>
          )}

          {visibleCount > PAGE_SIZE && (
            <button
              onClick={() => setVisibleCount(PAGE_SIZE)}
              className="h-12 px-5 rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] text-xs font-medium text-[#e5e2dc] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" />
              Recolher
            </button>
          )}
        </div>
      )}
    </section>
  );
};
