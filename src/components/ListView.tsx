import React from 'react';
import { motion } from 'framer-motion';
import { Play, Star, Check, Eye } from 'lucide-react';
import { MediaItem } from '../types';
import { STATUS_META, getPlatformStyle, getFallbackPosterSvg } from '../utils/format';

interface ListViewProps {
  items: MediaItem[];
  onOpenDetail: (item: MediaItem, autoplayTrailer?: boolean) => void;
  onCycleStatus: (id: string) => void;
}

export const ListView: React.FC<ListViewProps> = ({
  items,
  onOpenDetail,
  onCycleStatus,
}) => {
  return (
    <div className="rounded-3xl bg-[#121622]/68 backdrop-blur-xl border border-white/[0.11] overflow-hidden shadow-xl shadow-black/25">
      {/* Header Row (Desktop) */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3.5 border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-[0.18em] text-[#70707c]">
        <div className="col-span-1">#</div>
        <div className="col-span-4">Título</div>
        <div className="col-span-2">Direção / Onde Ver</div>
        <div className="col-span-1">Ano</div>
        <div className="col-span-1">IMDb</div>
        <div className="col-span-2">Status</div>
        <div className="col-span-1 text-right">Trailer</div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-white/[0.06]">
        {items.map((item, idx) => {
          const statusInfo = STATUS_META[item.status];
          const scorePercent = Math.min(100, Math.max(0, (item.imdbRating / 10) * 100));

          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.025, 0.22) }}
              onClick={() => onOpenDetail(item, false)}
              className="group grid grid-cols-1 md:grid-cols-12 gap-4 px-5 md:px-6 py-4 items-center hover:bg-white/[0.035] transition-colors cursor-pointer"
            >
              {/* Rank */}
              <div className="hidden md:block col-span-1 font-mono text-sm text-[#6e6e78] group-hover:text-[#e5b454] transition-colors tabular-nums">
                {item.rank ? String(item.rank).padStart(2, '0') : '—'}
              </div>

              {/* Poster + Title */}
              <div className="md:col-span-4 flex items-center gap-4 min-w-0">
                <div className="relative w-12 h-[70px] rounded-lg overflow-hidden shrink-0 bg-[#181a22] border border-white/[0.08]">
                  <img
                    src={item.posterUrl}
                    alt={item.titlePt}
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getFallbackPosterSvg(item.titlePt);
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-editorial text-xl md:text-[22px] text-[#f5f2eb] group-hover:text-[#e5b454] transition-colors truncate leading-tight">
                      {item.titlePt}
                    </h3>
                  </div>
                  <p className="text-xs text-[#8d8d99] truncate italic">{item.titleOriginal}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <span className="font-mono text-[10px] text-[#70707c]">
                      {item.runtimeLabel.split('·')[0].trim()}
                    </span>
                    <span className="text-[#3e3e48]">•</span>
                    <span className="text-[10px] text-[#8d8d99]">{item.genres[0]}</span>
                  </div>
                </div>
              </div>

              {/* Director & Platform */}
              <div className="md:col-span-2 flex flex-col items-start gap-1.5 min-w-0">
                <span className="text-xs text-[#ccc9c2] truncate max-w-full">
                  {item.directorOrCreator}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getPlatformStyle(
                    item.platform
                  )}`}
                >
                  {item.platform}
                </span>
              </div>

              {/* Year */}
              <div className="hidden md:block col-span-1 font-mono text-xs text-[#9898a3] tabular-nums">
                {item.year}
              </div>

              {/* IMDb Score + mini bar */}
              <div className="md:col-span-1 flex md:flex-col items-center md:items-start gap-2 md:gap-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-[#f5c518] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#f5c518]" />
                  {item.imdbRating.toFixed(1)}
                </span>
                <div className="w-16 md:w-full h-1 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#e5b454] to-[#f5c518]"
                    style={{ width: `${scorePercent}%` }}
                  />
                </div>
              </div>

              {/* Status */}
              <div className="md:col-span-2 flex items-center justify-between md:justify-start gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCycleStatus(item.id);
                  }}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${statusInfo.badgeClass}`}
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

                {/* Mobile Trailer Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDetail(item, true);
                  }}
                  className="md:hidden h-8 px-3 rounded-full bg-white/[0.08] text-xs text-[#f5f2eb] flex items-center gap-1.5"
                >
                  <Play className="w-3 h-3 fill-current" />
                  Trailer
                </button>
              </div>

              {/* Desktop Trailer Button */}
              <div className="hidden md:flex col-span-1 justify-end">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDetail(item, true);
                  }}
                  title="Assistir Trailer"
                  className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-[#e5b454] text-[#f5f2eb] hover:text-[#08080a] border border-white/[0.1] hover:border-[#e5b454] flex items-center justify-center transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
