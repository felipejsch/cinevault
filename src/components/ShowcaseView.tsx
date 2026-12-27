import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Info,
  Star,
  Clock,
  Check,
  Eye,
  Award,
} from 'lucide-react';
import { MediaItem } from '../types';
import { STATUS_META, getPlatformStyle, getFallbackPosterSvg } from '../utils/format';

interface ShowcaseViewProps {
  items: MediaItem[];
  onOpenDetail: (item: MediaItem, autoplayTrailer?: boolean) => void;
  onCycleStatus: (id: string) => void;
}

export const ShowcaseView: React.FC<ShowcaseViewProps> = ({
  items,
  onOpenDetail,
  onCycleStatus,
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= items.length) setIndex(0);
  }, [items.length, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [items.length]);

  if (items.length === 0) return null;
  const item = items[index] || items[0];
  const statusInfo = STATUS_META[item.status];

  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);

  return (
    <div className="space-y-5">
      {/* Main Theater Frame */}
      <div className="relative rounded-[32px] overflow-hidden border border-white/[0.1] bg-[#0c0d11] min-h-[560px] md:min-h-[600px] flex items-center">
        {/* Background Glow */}
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0 z-0"
          >
            <img
              src={item.backdropUrl || item.posterUrl}
              alt=""
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
              }}
              className="w-full h-full object-cover opacity-35 blur-3xl scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/95 via-[#08080a]/75 to-[#08080a]/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-transparent to-[#08080a]/40" />
          </motion.div>
        </AnimatePresence>

        {/* Left / Right arrows */}
        <button
          onClick={prev}
          aria-label="Anterior"
          className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/50 hover:bg-[#e5b454] border border-white/15 hover:border-[#e5b454] text-[#f5f2eb] hover:text-[#08080a] backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={next}
          aria-label="Próximo"
          className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/50 hover:bg-[#e5b454] border border-white/15 hover:border-[#e5b454] text-[#f5f2eb] hover:text-[#08080a] backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Content */}
        <div className="relative z-10 w-full px-14 sm:px-20 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Poster */}
          <div className="lg:col-span-5 flex justify-center">
            <AnimatePresence mode="wait">
              <motion.button
                key={item.id}
                onClick={() => onOpenDetail(item, true)}
                initial={{ opacity: 0, x: 24, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -24, scale: 0.95 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-[290px] sm:max-w-[320px] aspect-[2/3] rounded-2xl overflow-hidden poster-shadow group cursor-pointer"
              >
                <img
                  src={item.posterUrl}
                  alt={item.titlePt}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-[#e5b454] text-[#08080a] flex items-center justify-center shadow-2xl">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>
              </motion.button>
            </AnimatePresence>
          </div>

          {/* Info */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs text-[#e5b454] tabular-nums">
                    {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                  {item.rank && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-white/[0.08] text-[#e5e2dc]">
                      Sua Lista #{item.rank}
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${getPlatformStyle(
                      item.platform
                    )}`}
                  >
                    {item.platform}
                  </span>
                </div>

                <div>
                  <h2 className="font-editorial text-4xl sm:text-5xl xl:text-6xl leading-[0.98] text-[#f5f2eb]">
                    {item.titlePt}
                  </h2>
                  <p className="font-editorial italic text-xl text-[#a6a49e] mt-1">
                    {item.titleOriginal} · {item.year}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#d5d2cb]">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f5c518] text-[#08080a] font-mono font-bold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    IMDb {item.imdbRating.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#e5b454]" />
                    {item.runtimeLabel}
                  </span>
                  <span>
                    <span className="text-[#8d8d99]">Direção:</span> {item.directorOrCreator}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-[#d0cdc6] leading-relaxed max-w-2xl">
                  {item.synopsis}
                </p>

                {item.awards && (
                  <p className="flex items-center gap-2 text-xs text-[#f0cb7a]">
                    <Award className="w-4 h-4 shrink-0" />
                    {item.awards}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {item.cast.slice(0, 4).map((actor) => (
                    <span
                      key={actor}
                      className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.08] text-xs text-[#cfccc6]"
                    >
                      {actor}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => onOpenDetail(item, true)}
                    className="h-11 px-6 rounded-full bg-[#f5f2eb] hover:bg-[#e5b454] text-[#08080a] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Assistir Trailer
                  </button>
                  <button
                    onClick={() => onOpenDetail(item, false)}
                    className="h-11 px-5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.14] text-[#f5f2eb] text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Info className="w-4 h-4" />
                    Detalhes
                  </button>
                  <button
                    onClick={() => onCycleStatus(item.id)}
                    className={`h-11 px-4 rounded-full border text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${statusInfo.badgeClass}`}
                  >
                    {item.status === 'watched' ? (
                      <Check className="w-4 h-4" />
                    ) : item.status === 'watching' ? (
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
        </div>
      </div>

      {/* Filmstrip Selector */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2">
        {items.map((it, i) => {
          const active = i === index;
          return (
            <button
              key={it.id}
              onClick={() => setIndex(i)}
              className={`relative shrink-0 w-16 sm:w-20 aspect-[2/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                active
                  ? 'border-[#e5b454] scale-105 opacity-100 shadow-lg shadow-[#e5b454]/20'
                  : 'border-transparent opacity-45 hover:opacity-80'
              }`}
              title={it.titlePt}
            >
              <img
                src={it.posterUrl}
                alt={it.titlePt}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(it.titlePt);
                }}
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
