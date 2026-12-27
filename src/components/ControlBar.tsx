import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Newspaper,
  List,
  Sparkles,
  ArrowUpDown,
  ChevronDown,
  Search,
  X,
} from 'lucide-react';
import { ViewMode } from '../types';

export type FilterKey = 'all' | 'movie' | 'series' | 'watchlist' | 'watching' | 'watched';
export type SortKey = 'rank' | 'imdb' | 'year' | 'runtime' | 'title';

interface ControlBarProps {
  filter: FilterKey;
  onFilterChange: (f: FilterKey) => void;
  selectedGenre: string;
  onGenreChange: (g: string) => void;
  genres: string[];
  sort: SortKey;
  onSortChange: (s: SortKey) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  counts: Record<FilterKey, number>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  resultCount: number;
}

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'movie', label: 'Filmes' },
  { key: 'series', label: 'Séries' },
  { key: 'watchlist', label: 'Quero Ver' },
  { key: 'watching', label: 'Assistindo' },
  { key: 'watched', label: 'Já Vi' },
];

const VIEW_OPTIONS: { key: ViewMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'grid', label: 'Galeria', icon: LayoutGrid },
  { key: 'editorial', label: 'Editorial', icon: Newspaper },
  { key: 'list', label: 'Lista', icon: List },
  { key: 'showcase', label: 'Vitrine', icon: Sparkles },
];

export const ControlBar: React.FC<ControlBarProps> = ({
  filter,
  onFilterChange,
  selectedGenre,
  onGenreChange,
  genres,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
  counts,
  searchQuery,
  onSearchChange,
  resultCount,
}) => {
  return (
    <div className="space-y-4">
      {/* Mobile Search */}
      <div className="sm:hidden relative flex items-center">
        <Search className="w-3.5 h-3.5 text-[#9898a3] absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar título, diretor ou elenco..."
          className="w-full h-10 pl-10 pr-9 rounded-full bg-white/[0.05] border border-white/[0.09] text-sm text-[#f5f2eb] placeholder-[#7d7d88] outline-none focus:border-[#e5b454]/50"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 text-[#9898a3]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Top row: Filter tabs + View Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        {/* Filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.key;
            const count = counts[opt.key];
            if (opt.key !== 'all' && opt.key !== 'movie' && opt.key !== 'series' && count === 0 && !active) {
              return null;
            }
            return (
              <button
                key={opt.key}
                onClick={() => onFilterChange(opt.key)}
                className={`relative px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active ? 'text-[#08080a]' : 'text-[#a8a8b3] hover:text-[#f5f2eb]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="filter-active-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#f5f2eb]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {opt.label}
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-[#08080a]/65' : 'text-[#6e6e78]'
                    }`}
                  >
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Right controls: Sort + 4 View Modes */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Sort dropdown */}
          <div className="relative flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#9898a3] absolute left-3 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
              className="h-9 pl-8 pr-8 rounded-full bg-[#121318] hover:bg-[#171920] border border-white/[0.09] text-xs leading-normal text-[#e5e2dc] outline-none focus:border-[#e5b454]/50 appearance-none cursor-pointer transition-colors"
            >
              <option value="rank">Sua Ordem (#)</option>
              <option value="imdb">Maior Nota IMDb</option>
              <option value="year">Ano (Mais recente)</option>
              <option value="runtime">Duração</option>
              <option value="title">Ordem Alfabética</option>
            </select>
            <ChevronDown className="pointer-events-none w-3.5 h-3.5 text-[#7d7d88] absolute right-3" />
          </div>

          {/* View Mode Switcher */}
          <div
            className="flex items-center p-1 rounded-full bg-[#121318] border border-white/[0.09]"
            role="group"
            aria-label="Modo de visualização"
          >
            {VIEW_OPTIONS.map((v) => {
              const Icon = v.icon;
              const active = viewMode === v.key;
              return (
                <button
                  key={v.key}
                  onClick={() => onViewModeChange(v.key)}
                  title={`Visualização ${v.label}`}
                  className={`relative px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active ? 'text-[#08080a]' : 'text-[#9898a3] hover:text-[#f5f2eb]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="view-mode-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#e5b454]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="hidden sm:inline relative z-10">{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Second row: Genre chips + result count */}
      <div className="flex items-center justify-between gap-4">
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pr-8 min-w-0 flex-1"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, black 92%, transparent 100%)',
            maskImage: 'linear-gradient(to right, black 92%, transparent 100%)',
          }}
        >
          <button
            onClick={() => onGenreChange('all')}
            className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-all whitespace-nowrap cursor-pointer shrink-0 ${
              selectedGenre === 'all'
                ? 'bg-[#e5b454]/15 text-[#f0cb7a] border-[#e5b454]/35'
                : 'bg-white/[0.02] text-[#8d8d99] border-white/[0.07] hover:text-[#f5f2eb] hover:border-white/[0.18]'
            }`}
          >
            Todos os gêneros
          </button>
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => onGenreChange(selectedGenre === g ? 'all' : g)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                selectedGenre === g
                  ? 'bg-[#e5b454]/15 text-[#f0cb7a] border-[#e5b454]/35'
                  : 'bg-white/[0.02] text-[#8d8d99] border-white/[0.07] hover:text-[#f5f2eb] hover:border-white/[0.18]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <span className="hidden md:inline font-mono text-[11px] text-[#6e6e78] shrink-0 tabular-nums">
          {resultCount} {resultCount === 1 ? 'obra' : 'obras'}
        </span>
      </div>
    </div>
  );
};
