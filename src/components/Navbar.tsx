import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Download,
  Upload,
  RotateCcw,
  MoreHorizontal,
  Film,
  Tv,
  LayoutGrid,
  X,
} from 'lucide-react';

export type NavTab = 'all' | 'movie' | 'series';

interface NavbarProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAddModal: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetDefaults: () => void;
  counts: { all: number; movie: number; series: number };
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onChangeTab,
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  onExportJson,
  onImportJson,
  onResetDefaults,
  counts,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const tabs: { key: NavTab; label: string; count: number; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'all', label: 'Todos', count: counts.all, icon: LayoutGrid },
    { key: 'movie', label: 'Filmes', count: counts.movie, icon: Film },
    { key: 'series', label: 'Séries', count: counts.series, icon: Tv },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-[#08080a]/85 backdrop-blur-xl border-b border-white/[0.07] py-3'
          : 'bg-gradient-to-b from-[#08080a]/90 via-[#08080a]/40 to-transparent py-5'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => {
            onChangeTab('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 group shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[#e5b454]/12 border border-[#e5b454]/30 flex items-center justify-center text-[#e5b454] group-hover:bg-[#e5b454]/20 transition-colors">
            <Film className="w-4 h-4" strokeWidth={1.7} />
          </span>
          <div className="flex flex-col items-start leading-none">
            <span className="font-editorial text-2xl text-[#f5f2eb] tracking-tight">
              Cine<span className="italic text-[#e5b454]">Vault</span>
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#9898a3] hidden sm:block">
              Acervo Pessoal
            </span>
          </div>
        </button>

        {/* Center Tabs: Todos / Filmes / Séries */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  onChangeTab(tab.key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active ? 'text-[#08080a]' : 'text-[#c9c7c2] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-full ${
                      tab.key === 'series' ? 'bg-[#e5b454]' : 'bg-[#f5f2eb]'
                    }`}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                      active ? 'bg-[#08080a]/12 text-[#08080a]' : 'bg-white/10 text-[#9898a3]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Search Input */}
          <div
            className={`relative hidden sm:flex items-center transition-all duration-300 ${
              searchFocused || searchQuery ? 'w-56 lg:w-72' : 'w-40 lg:w-52'
            }`}
          >
            <Search className="w-3.5 h-3.5 text-[#9898a3] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Buscar título, diretor..."
              className="w-full h-9 pl-9 pr-8 rounded-full bg-white/[0.05] hover:bg-white/[0.08] focus:bg-[#14161d] border border-white/[0.09] focus:border-[#e5b454]/50 text-xs text-[#f5f2eb] placeholder-[#7d7d88] outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 text-[#9898a3] hover:text-white cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Add Button */}
          <button
            onClick={onOpenAddModal}
            className="h-9 px-3.5 md:px-4 rounded-full bg-[#e5b454] hover:bg-[#efc36a] text-[#08080a] text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-lg shadow-[#e5b454]/15 shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Adicionar</span>
          </button>

          {/* Utility Menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] flex items-center justify-center text-[#c9c7c2] hover:text-white transition-colors cursor-pointer"
              aria-label="Mais opções"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#13151b]/95 backdrop-blur-xl border border-white/[0.1] shadow-2xl p-1.5 z-50"
                >
                  <button
                    onClick={() => {
                      onExportJson();
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs text-[#e5e2dc] hover:bg-white/[0.07] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[#e5b454]" />
                    Exportar lista (JSON)
                  </button>
                  <button
                    onClick={() => {
                      fileRef.current?.click();
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs text-[#e5e2dc] hover:bg-white/[0.07] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-sky-400" />
                    Importar lista (JSON)
                  </button>
                  <div className="my-1 border-t border-white/[0.07]" />
                  <button
                    onClick={() => {
                      onResetDefaults();
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs text-red-300 hover:bg-red-500/10 flex items-center gap-2.5 text-left cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restaurar acervo inicial
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportJson(file);
                e.target.value = '';
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="md:hidden px-5 mt-3 grid grid-cols-3 gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                onChangeTab(tab.key);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`py-2 rounded-full text-xs font-medium border transition-colors ${
                active
                  ? tab.key === 'series'
                    ? 'bg-[#e5b454] text-[#08080a] border-[#e5b454]'
                    : 'bg-[#f5f2eb] text-[#08080a] border-[#f5f2eb]'
                  : 'bg-white/[0.04] text-[#c9c7c2] border-white/[0.08]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>
    </header>
  );
};
