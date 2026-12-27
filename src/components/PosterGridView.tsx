import React from 'react';
import { motion } from 'framer-motion';
import { Play, Star, Check, Eye, Clock, Tv, Film } from 'lucide-react';
import { MediaItem } from '../types';
import { STATUS_META, getPlatformStyle, getFallbackPosterSvg } from '../utils/format';

interface PosterGridViewProps {
  items: MediaItem[];
  onOpenDetail: (item: MediaItem, autoplayTrailer?: boolean) => void;
  onCycleStatus: (id: string) => void;
}

export const PosterGridView: React.FC<PosterGridViewProps> = ({
  items,
  onOpenDetail,
  onCycleStatus,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-5 gap-y-9">
      {items.map((item, idx) => {
        const statusInfo = STATUS_META[item.status];
        return (
          <motion.article
            key={item.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.36, delay: Math.min(idx * 0.04, 0.32), ease: [0.22, 1, 0.36, 1] }}
            className="group flex flex-col"
          >
            {/* Poster Frame */}
            <div
              onClick={() => onOpenDetail(item, false)}
              className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-[#121318] poster-shadow cursor-pointer transition-transform duration-500 group-hover:-translate-y-1.5"
            >
              <img
                src={item.posterUrl}
                alt={item.titlePt}
                loading="lazy"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
                }}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />

              {/* Permanent subtle bottom gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/35 opacity-80 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Top row badges */}
              <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                {item.rank ? (
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-[#f5f2eb] border border-white/10 tabular-nums">
                    #{String(item.rank).padStart(2, '0')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-[#e5b454] border border-[#e5b454]/25 font-mono text-[10px] uppercase">
                    {item.type === 'series' ? <Tv className="w-2.5 h-2.5" /> : <Film className="w-2.5 h-2.5" />}
                    {item.type === 'series' ? 'Série' : 'Filme'}
                  </span>
                )}

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-[#f5c518]/30 font-mono text-[11px] font-semibold text-[#f5c518] tabular-nums">
                  <Star className="w-3 h-3 fill-[#f5c518]" />
                  {item.imdbRating.toFixed(1)}
                </span>
              </div>

              {/* Hover Play Overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDetail(item, true);
                  }}
                  className="pointer-events-auto w-14 h-14 rounded-full bg-[#f5f2eb]/95 hover:bg-[#e5b454] text-[#08080a] flex items-center justify-center shadow-2xl transform scale-90 group-hover:scale-100 transition-all duration-300 cursor-pointer"
                  aria-label={`Assistir trailer de ${item.titlePt}`}
                  title="Assistir Trailer"
                >
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </button>
              </div>

              {/* Bottom hover metadata & status toggle */}
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border backdrop-blur-md truncate max-w-[65%] ${getPlatformStyle(
                    item.platform
                  )}`}
                >
                  {item.platform}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCycleStatus(item.id);
                  }}
                  title={`Status: ${statusInfo.label} (clique para mudar)`}
                  className={`w-7 h-7 rounded-full border backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shrink-0 ${statusInfo.badgeClass}`}
                >
                  {item.status === 'watched' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : item.status === 'watching' ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <span className={`w-2 h-2 rounded-full ${statusInfo.dotClass}`} />
                  )}
                </button>
              </div>
            </div>

            {/* Text metadata below poster */}
            <div className="mt-3.5 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  onClick={() => onOpenDetail(item, false)}
                  className="font-editorial text-[22px] leading-tight text-[#f5f2eb] group-hover:text-[#e5b454] transition-colors cursor-pointer line-clamp-1"
                >
                  {item.titlePt}
                </h3>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#8d8d99]">
                <span className="font-mono tabular-nums">{item.year}</span>
                <span>•</span>
                <span className="truncate">{item.genres[0]}</span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] shrink-0">
                  <Clock className="w-2.5 h-2.5" />
                  {item.runtimeLabel.split('·')[0].trim()}
                </span>
              </div>
              <p className="text-xs text-[#797985] line-clamp-2 leading-relaxed pt-0.5">
                {item.synopsis}
              </p>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
};
