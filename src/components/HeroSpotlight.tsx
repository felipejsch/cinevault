import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, Star, Clock, Sparkles, Check, Eye } from 'lucide-react';
import { MediaItem } from '../types';
import { getPlatformStyle, STATUS_META, getFallbackPosterSvg, formatTotalHours } from '../utils/format';

interface HeroSpotlightProps {
  items: MediaItem[];
  featuredItem: MediaItem;
  onSelectFeatured: (id: string) => void;
  onOpenDetail: (item: MediaItem, autoplayTrailer?: boolean) => void;
  onCycleStatus: (id: string) => void;
  totalStats: {
    movies: number;
    series: number;
    watched: number;
    avgImdb: string;
  };
}

export const HeroSpotlight: React.FC<HeroSpotlightProps> = ({
  items,
  featuredItem,
  onSelectFeatured,
  onOpenDetail,
  onCycleStatus,
  totalStats,
}) => {
  const statusInfo = STATUS_META[featuredItem.status];
  const topPicks = items.slice(0, 6);

  return (
    <section className="relative min-h-[82vh] md:min-h-[86vh] w-full flex flex-col justify-end pt-28 pb-10 overflow-hidden">
      {/* Ambient full-bleed backdrop */}
      <AnimatePresence mode="wait">
        <motion.div
          key={featuredItem.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-0"
        >
          <img
            src={featuredItem.backdropUrl || featuredItem.posterUrl}
            alt=""
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(featuredItem.titlePt);
            }}
            className="w-full h-full object-cover object-center opacity-40 blur-2xl scale-110"
          />
          {/* Subtle crisp right-side artistic poster bleed on desktop */}
          <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-[52%] overflow-hidden opacity-55">
            <img
              src={featuredItem.backdropUrl || featuredItem.posterUrl}
              alt=""
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(featuredItem.titlePt);
              }}
              className="w-full h-full object-cover object-center scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#08080a] via-[#08080a]/60 to-transparent" />
          </div>
          {/* Vignette & seamless bottom fade */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/55 to-[#08080a]/70" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a] via-[#08080a]/75 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Main Content */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          {/* Left Editorial Column */}
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={featuredItem.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                {/* Eyebrow pills */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e5b454]/14 border border-[#e5b454]/30 text-[#f0cb7a] font-mono text-[10px] uppercase tracking-[0.18em]">
                    <Sparkles className="w-3 h-3" />
                    {featuredItem.rank
                      ? `Destaque #${String(featuredItem.rank).padStart(2, '0')} da Sua Lista`
                      : featuredItem.type === 'series'
                      ? 'Série em Destaque'
                      : 'Filme em Destaque'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${getPlatformStyle(
                      featuredItem.platform
                    )}`}
                  >
                    {featuredItem.platform}
                  </span>
                  <span className="font-mono text-[11px] text-[#9898a3] tabular-nums">
                    {featuredItem.year}
                  </span>
                </div>

                {/* Display Title */}
                <div className="space-y-1.5">
                  <h1 className="font-editorial text-5xl sm:text-6xl md:text-7xl xl:text-[84px] leading-[0.95] text-[#f5f2eb] max-w-3xl">
                    {featuredItem.titlePt}
                  </h1>
                  {featuredItem.titleOriginal !== featuredItem.titlePt && (
                    <p className="font-editorial italic text-xl md:text-2xl text-[#b6b4ad]">
                      {featuredItem.titleOriginal}
                    </p>
                  )}
                </div>

                {/* Metadata ribbon */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#d5d2cb]">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f5c518] text-[#08080a] font-mono font-bold text-xs tabular-nums">
                    IMDb {featuredItem.imdbRating.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#c7c5bf]">
                    <Clock className="w-3.5 h-3.5 text-[#e5b454]" />
                    {featuredItem.runtimeLabel}
                  </span>
                  <span className="text-[#c7c5bf]">
                    Dir. <span className="text-[#f5f2eb] font-medium">{featuredItem.directorOrCreator}</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {featuredItem.genres.slice(0, 3).map((g) => (
                      <span
                        key={g}
                        className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-[11px] text-[#cfccc6]"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Synopsis */}
                <p className="text-sm md:text-base text-[#cbc9c3] leading-relaxed max-w-2xl line-clamp-3">
                  {featuredItem.synopsis}
                </p>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => onOpenDetail(featuredItem, true)}
                    className="h-12 px-6 rounded-full bg-[#f5f2eb] hover:bg-white text-[#08080a] text-sm font-semibold flex items-center gap-2.5 transition-all active:scale-95 cursor-pointer shadow-xl shadow-black/40"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Assistir Trailer
                  </button>
                  <button
                    onClick={() => onOpenDetail(featuredItem, false)}
                    className="h-12 px-6 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.14] text-[#f5f2eb] text-sm font-medium flex items-center gap-2 backdrop-blur-md transition-all cursor-pointer"
                  >
                    <Info className="w-4 h-4" />
                    Ficha Completa
                  </button>
                  <button
                    onClick={() => onCycleStatus(featuredItem.id)}
                    className={`h-12 px-5 rounded-full border text-xs font-medium flex items-center gap-2 backdrop-blur-md transition-all cursor-pointer ${statusInfo.badgeClass}`}
                    title="Clique para alternar status"
                  >
                    {featuredItem.status === 'watched' ? (
                      <Check className="w-4 h-4" />
                    ) : featuredItem.status === 'watching' ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <span className={`w-2 h-2 rounded-full ${statusInfo.dotClass}`} />
                    )}
                    {statusInfo.label}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Poster Frame */}
          <div className="hidden lg:flex lg:col-span-4 justify-end">
            <AnimatePresence mode="wait">
              <motion.button
                key={featuredItem.id}
                onClick={() => onOpenDetail(featuredItem, false)}
                initial={{ opacity: 0, y: 24, rotate: 1 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: -16 }}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-[270px] xl:w-[300px] aspect-[2/3] rounded-2xl overflow-hidden poster-shadow group cursor-pointer"
              >
                <img
                  src={featuredItem.posterUrl}
                  alt={featuredItem.titlePt}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(featuredItem.titlePt);
                  }}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                  <span className="text-xs font-medium text-white flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 fill-current text-[#e5b454]" />
                    Ver detalhes e trailer
                  </span>
                </div>
              </motion.button>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom strip: Quick Spotlight Switcher + Stats */}
        <div className="mt-12 pt-6 border-t border-white/[0.08] flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          {/* Quick spotlight selectors */}
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 xl:pb-0 pr-8 min-w-0 flex-1"
            style={{
              WebkitMaskImage: 'linear-gradient(to right, black 90%, transparent 100%)',
              maskImage: 'linear-gradient(to right, black 90%, transparent 100%)',
            }}
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6e6e78] mr-1 shrink-0">
              Destaques
            </span>
            {topPicks.map((item) => {
              const active = item.id === featuredItem.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectFeatured(item.id)}
                  className={`flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border text-left transition-all shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white/[0.12] border-[#e5b454]/50 text-[#f5f2eb]'
                      : 'bg-white/[0.03] border-white/[0.07] text-[#9898a3] hover:text-[#f5f2eb] hover:bg-white/[0.07]'
                  }`}
                >
                  <img
                    src={item.posterUrl}
                    alt=""
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
                    }}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="text-xs font-medium max-w-[130px] truncate">{item.titlePt}</span>
                  <span className="font-mono text-[10px] text-[#e5b454] tabular-nums">
                    {item.imdbRating.toFixed(1)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Minimal stats ribbon */}
          <div className="flex items-center gap-6 shrink-0 font-mono text-[11px]">
            <div>
              <span className="text-[#f5f2eb] font-semibold text-sm tabular-nums">{totalStats.movies}</span>
              <span className="text-[#7d7d88] ml-1.5">filmes</span>
            </div>
            <div>
              <span className="text-[#f5f2eb] font-semibold text-sm tabular-nums">{totalStats.series}</span>
              <span className="text-[#7d7d88] ml-1.5">séries</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-[#f5c518] fill-[#f5c518]" />
              <span className="text-[#f5f2eb] font-semibold text-sm tabular-nums">{totalStats.avgImdb}</span>
              <span className="text-[#7d7d88] ml-0.5">média</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-[#f5f2eb] font-semibold text-sm tabular-nums">
                {formatTotalHours(items)}
              </span>
              <span className="text-[#7d7d88] ml-1.5">duração</span>
            </div>
            <div className="hidden md:block">
              <span className="text-emerald-400 font-semibold text-sm tabular-nums">{totalStats.watched}</span>
              <span className="text-[#7d7d88] ml-1.5">vistos</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
