import React from 'react';
import { motion } from 'framer-motion';
import { Play, Star, Clock, Check, Eye, Award, ArrowUpRight } from 'lucide-react';
import { MediaItem } from '../types';
import { STATUS_META, getPlatformStyle, getFallbackPosterSvg } from '../utils/format';

interface EditorialViewProps {
  items: MediaItem[];
  onOpenDetail: (item: MediaItem, autoplayTrailer?: boolean) => void;
  onCycleStatus: (id: string) => void;
}

export const EditorialView: React.FC<EditorialViewProps> = ({
  items,
  onOpenDetail,
  onCycleStatus,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {items.map((item, idx) => {
        const statusInfo = STATUS_META[item.status];
        return (
          <motion.article
            key={item.id}
            layout
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.38, delay: Math.min(idx * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
            className="group relative rounded-3xl overflow-hidden bg-[#121622]/70 backdrop-blur-xl border border-white/[0.11] hover:border-[#e5b454]/35 transition-all duration-500 flex flex-col sm:flex-row shadow-xl shadow-black/25"
          >
            {/* Soft ambient tint behind card */}
            <img
              src={item.backdropUrl || item.posterUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-[0.07] blur-3xl scale-125 pointer-events-none"
            />

            {/* Poster side */}
            <button
              onClick={() => onOpenDetail(item, false)}
              className="relative sm:w-[205px] md:w-[225px] shrink-0 aspect-[2/3] sm:aspect-auto overflow-hidden cursor-pointer"
            >
              <img
                src={item.posterUrl}
                alt={item.titlePt}
                loading="lazy"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
                }}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#101116]/60" />

              {item.rank && (
                <span className="absolute top-3.5 left-3.5 font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-[#e5b454] border border-[#e5b454]/30 tabular-nums">
                  {String(item.rank).padStart(2, '0')}
                </span>
              )}
            </button>

            {/* Editorial Copy Side */}
            <div className="relative z-10 flex-1 p-6 md:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                {/* Top meta row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${getPlatformStyle(
                        item.platform
                      )}`}
                    >
                      {item.platform}
                    </span>
                    <span className="font-mono text-[11px] text-[#8d8d99] tabular-nums">
                      {item.year}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f5c518]/12 border border-[#f5c518]/25 font-mono text-xs font-semibold text-[#f5c518] tabular-nums">
                    <Star className="w-3 h-3 fill-[#f5c518]" />
                    {item.imdbRating.toFixed(1)}
                  </span>
                </div>

                {/* Title */}
                <div>
                  <h3
                    onClick={() => onOpenDetail(item, false)}
                    className="font-editorial text-3xl leading-[1.02] text-[#f5f2eb] group-hover:text-[#e5b454] transition-colors cursor-pointer"
                  >
                    {item.titlePt}
                  </h3>
                  <p className="font-editorial italic text-base text-[#9898a3] mt-0.5">
                    {item.titleOriginal}
                  </p>
                </div>

                {/* Director & Runtime */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#b5b3ac]">
                  <span>
                    <span className="text-[#72727d]">Dir.</span> {item.directorOrCreator}
                  </span>
                  <span className="text-[#4a4a54]">•</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3 h-3 text-[#e5b454]" />
                    {item.runtimeLabel}
                  </span>
                </div>

                {/* Synopsis */}
                <p className="text-[13px] text-[#c5c3bd] leading-relaxed line-clamp-4">
                  {item.synopsis}
                </p>

                {/* Highlight badge (awards/curiosity) */}
                {item.awards && (
                  <div className="flex items-start gap-2 text-[11px] text-[#e5c988] bg-[#e5b454]/8 border border-[#e5b454]/18 rounded-xl px-3 py-2">
                    <Award className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#e5b454]" />
                    <span className="line-clamp-2">{item.awards}</span>
                  </div>
                )}

                {/* Genres & cast preview */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {item.genres.slice(0, 3).map((g) => (
                    <span
                      key={g}
                      className="px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[10px] text-[#a6a49e]"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenDetail(item, true)}
                    className="h-9 px-4 rounded-full bg-[#f5f2eb] hover:bg-[#e5b454] text-[#08080a] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Trailer
                  </button>
                  <button
                    onClick={() => onOpenDetail(item, false)}
                    className="h-9 px-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-[#e5e2dc] text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    Ficha
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => onCycleStatus(item.id)}
                  className={`h-9 px-3 rounded-full border text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${statusInfo.badgeClass}`}
                >
                  {item.status === 'watched' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : item.status === 'watching' ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
                  )}
                  {statusInfo.shortLabel}
                </button>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
};
