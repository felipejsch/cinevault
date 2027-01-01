import React, { useState, useMemo, useEffect } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import { Film, Search, CheckCircle2, Tv, Plus, Undo2 } from 'lucide-react';
import { MediaItem, ViewMode, WatchStatus } from './types';
import { INITIAL_ITEMS, INITIAL_MOVIES, INITIAL_SERIES } from './data/mediaData';
import { Navbar, NavTab } from './components/Navbar';
import { HeroSpotlight } from './components/HeroSpotlight';
import { ControlBar, FilterKey, SortKey } from './components/ControlBar';
import { PosterGridView } from './components/PosterGridView';
import { EditorialView } from './components/EditorialView';
import { ListView } from './components/ListView';
import { ShowcaseView } from './components/ShowcaseView';
import { DetailModal } from './components/DetailModal';
import { AddMediaModal } from './components/AddMediaModal';
import { cycleStatus } from './utils/format';

const STORAGE_KEY = 'cinevault_watchlist_v2';
const VIEW_KEY = 'cinevault_view_mode_v1';

interface ToastState {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

function saveToStorage(nextItems: MediaItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
  } catch {
    // ignore storage quota issues
  }
}

export function App() {
  const [items, setItems] = useState<MediaItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MediaItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed.map((it) => {
            const initialMatch = INITIAL_ITEMS.find((init) => init.id === it.id);
            return {
              ...it,
              posterUrl: it.posterUrl?.startsWith('/images/')
                ? it.posterUrl.slice(1)
                : it.posterUrl,
              // Refresh enriched synopsis for existing default items while preserving all user state!
              synopsis: initialMatch ? initialMatch.synopsis : it.synopsis,
            };
          });
          // Merge any newly added movies/series from INITIAL_ITEMS without losing user statuses!
          const savedIds = new Set(normalized.map((it) => it.id));
          const missingNew = INITIAL_ITEMS.filter((init) => !savedIds.has(init.id));
          return [...normalized, ...missingNew];
        }
      }
    } catch {
      // Fallback to initial curated list
    }
    return INITIAL_ITEMS;
  });

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const v = localStorage.getItem(VIEW_KEY) as ViewMode | null;
      if (v && ['grid', 'editorial', 'list', 'showcase'].includes(v)) return v;
    } catch {
      // ignore
    }
    return 'grid';
  });

  const [activeTab, setActiveTab] = useState<NavTab>('all');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('rank');
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredId, setFeaturedId] = useState<string>(INITIAL_MOVIES[0]?.id || '');

  const [detailState, setDetailState] = useState<{ item: MediaItem; autoplay: boolean } | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const updateItems = (updater: (prev: MediaItem[]) => MediaItem[]) => {
    setItems((prev) => {
      const next = updater(prev);
      saveToStorage(next);
      return next;
    });
  };

  useEffect(() => {
    saveToStorage(items);
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  const showToast = (message: string, undo?: { label: string; onClick: () => void }) => {
    const id = Date.now();
    setToast({ id, message, undoLabel: undo?.label, onUndo: undo?.onClick });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, undo ? 4800 : 3000);
  };

  const handleChangeTab = (tab: NavTab) => {
    setActiveTab(tab);
    setSelectedGenre('all');
    if (tab === 'movie') {
      setFilter('movie');
      const firstMovie = items.find((i) => i.type === 'movie');
      if (firstMovie) setFeaturedId(firstMovie.id);
    } else if (tab === 'series') {
      setFilter('series');
      const firstSeries = items.find((i) => i.type === 'series');
      if (firstSeries) setFeaturedId(firstSeries.id);
    } else {
      setFilter('all');
      const firstItem = items.find((i) => i.type === 'movie') || items[0];
      if (firstItem) setFeaturedId(firstItem.id);
    }
  };

  const handleFilterChange = (next: FilterKey) => {
    setFilter(next);
    if (next === 'movie') setActiveTab('movie');
    else if (next === 'series') setActiveTab('series');
    else if (next === 'all') setActiveTab('all');
  };

  const watchlistIds = useMemo(() => new Set(items.map((i) => i.id)), [items]);

  const availableGenres = useMemo(() => {
    const scope =
      activeTab === 'all' ? items : items.filter((i) => i.type === activeTab);
    const set = new Set<string>();
    scope.forEach((item) => item.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [items, activeTab]);

  const counts = useMemo<Record<FilterKey, number>>(() => {
    const active = items.filter((i) => i.status !== 'watched');
    return {
      all: active.length,
      movie: active.filter((i) => i.type === 'movie').length,
      series: active.filter((i) => i.type === 'series').length,
      watchlist: active.filter((i) => i.status === 'watchlist').length,
      watching: active.filter((i) => i.status === 'watching').length,
      watched: items.filter((i) => i.status === 'watched').length,
    };
  }, [items]);

  const totalStats = useMemo(() => {
    const active = items.filter((i) => i.status !== 'watched');
    const rated = active.filter((i) => i.imdbRating > 0);
    const avg = rated.length
      ? (rated.reduce((acc, i) => acc + i.imdbRating, 0) / rated.length).toFixed(1)
      : '—';
    return {
      movies: counts.movie,
      series: counts.series,
      watched: counts.watched,
      avgImdb: avg,
    };
  }, [items, counts]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      // Watched items leave the main list and appear ONLY in the "Já Vi" tab
      if (filter === 'watched') {
        if (item.status !== 'watched') return false;
      } else {
        if (item.status === 'watched') return false;
        if (filter === 'movie' && item.type !== 'movie') return false;
        if (filter === 'series' && item.type !== 'series') return false;
        if (filter === 'watchlist' && item.status !== 'watchlist') return false;
        if (filter === 'watching' && item.status !== 'watching') return false;
      }
      if (selectedGenre !== 'all' && !item.genres.includes(selectedGenre)) return false;
      if (q) {
        const hay = [
          item.titlePt,
          item.titleOriginal,
          item.directorOrCreator,
          item.platform,
          item.synopsis,
          ...item.cast,
          ...item.genres,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case 'rank': {
          const ra = a.rank ?? 999;
          const rb = b.rank ?? 999;
          if (ra !== rb) return ra - rb;
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
        }
        case 'imdb':
          return b.imdbRating - a.imdbRating;
        case 'year':
          return b.year - a.year;
        case 'runtime':
          return (b.runtimeMinutes || 0) - (a.runtimeMinutes || 0);
        case 'title':
          return a.titlePt.localeCompare(b.titlePt, 'pt-BR');
        default:
          return 0;
      }
    });
    return sorted;
  }, [items, filter, selectedGenre, searchQuery, sort]);

  const heroPool = useMemo(() => {
    const activeItems = items.filter((i) => i.status !== 'watched');
    const source = activeItems.length > 0 ? activeItems : items;
    if (activeTab === 'series') {
      const series = source.filter((i) => i.type === 'series');
      return series.length ? series : source;
    }
    if (activeTab === 'movie') {
      const movies = source.filter((i) => i.type === 'movie');
      return movies.length ? movies : source;
    }
    // In "Todos", mix movies & series so the 10s rotation cycles through BOTH!
    const movies = source.filter((i) => i.type === 'movie');
    const series = source.filter((i) => i.type === 'series');
    const mixed: MediaItem[] = [];
    const maxLen = Math.max(movies.length, series.length);
    for (let i = 0; i < maxLen; i++) {
      if (movies[i]) mixed.push(movies[i]);
      if (series[i]) mixed.push(series[i]);
    }
    return mixed.length ? mixed : INITIAL_ITEMS;
  }, [items, activeTab]);

  const featuredItem = useMemo(() => {
    return heroPool.find((i) => i.id === featuredId) || heroPool[0] || INITIAL_ITEMS[0];
  }, [heroPool, featuredId]);

  const activeModalItem = useMemo(() => {
    if (!detailState) return null;
    return items.find((i) => i.id === detailState.item.id) || detailState.item;
  }, [detailState, items]);

  const handleCycleStatus = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const prevStatus = target.status;
    const next = cycleStatus(prevStatus);
    updateItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: next } : item))
    );
    if (next === 'watched') {
      showToast(`"${target.titlePt}" saiu da lista e foi salvo em Já Vi.`, {
        label: 'Desfazer',
        onClick: () => {
          updateItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, status: prevStatus } : it))
          );
          setToast(null);
        },
      });
    } else if (next === 'watching') {
      showToast(`"${target.titlePt}" salvo como Assistindo.`);
    } else {
      showToast(`"${target.titlePt}" voltou para Quero Ver.`);
    }
  };

  const handleUpdateStatus = (id: string, status: WatchStatus) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const prevStatus = target.status;
    updateItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    if (status === 'watched' && prevStatus !== 'watched') {
      showToast(`"${target.titlePt}" saiu da lista e foi salvo em Já Vi.`, {
        label: 'Desfazer',
        onClick: () => {
          updateItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, status: prevStatus } : it))
          );
          setToast(null);
        },
      });
    } else if (prevStatus === 'watched' && status !== 'watched') {
      showToast(`"${target.titlePt}" voltou para a lista.`);
    }
  };

  const handleUpdatePersonalRating = (id: string, rating: number) => {
    updateItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, personalRating: rating } : item))
    );
  };

  const handleUpdateUserNote = (id: string, note: string) => {
    updateItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, userNote: note } : item))
    );
  };

  const handleRemoveItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    updateItems((prev) => prev.filter((item) => item.id !== id));
    if (target) showToast(`"${target.titlePt}" removida da lista.`);
  };

  const handleAddCustom = (newItem: MediaItem) => {
    updateItems((prev) => [newItem, ...prev]);
    setFeaturedId(newItem.id);
    if (newItem.type === 'series') {
      setActiveTab('series');
      setFilter('series');
    } else {
      setActiveTab('movie');
      setFilter('movie');
    }
    setSelectedGenre('all');
    setSearchQuery('');
    showToast(`"${newItem.titlePt}" adicionada e salva no acervo!`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cinevault-acervo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado!');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].titlePt) {
          setItems(parsed);
          showToast(`Lista importada (${parsed.length} obras).`);
        } else {
          showToast('Arquivo JSON inválido.');
        }
      } catch {
        showToast('Erro ao ler o arquivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    setItems(INITIAL_ITEMS);
    setActiveTab('all');
    setFeaturedId(INITIAL_MOVIES[0].id);
    setFilter('all');
    setSelectedGenre('all');
    setSearchQuery('');
    showToast('Acervo inicial restaurado (10 filmes + Fargo).');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen text-[#f5f2eb] relative">
        {/* Atmospheric blurred gradient orbs going brighter toward bottom */}
        <div className="ambient-backdrop" aria-hidden="true">
          <div className="ambient-orb-1" />
          <div className="ambient-orb-2" />
          <div className="ambient-orb-3" />
        </div>

        {/* Film grain texture */}
        <div className="film-grain" aria-hidden="true" />

        {/* Sticky Navbar */}
        <Navbar
          activeTab={activeTab}
          onChangeTab={handleChangeTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAddModal={() => setAddModalOpen(true)}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onResetDefaults={handleResetDefaults}
          counts={{ all: counts.all, movie: counts.movie, series: counts.series }}
        />

        {/* Editorial Hero Spotlight */}
        {featuredItem && (
          <HeroSpotlight
            items={heroPool}
            featuredItem={featuredItem}
            onSelectFeatured={setFeaturedId}
            onOpenDetail={(item, autoplay = false) => setDetailState({ item, autoplay })}
            onCycleStatus={handleCycleStatus}
            paused={Boolean(detailState) || addModalOpen}
            totalStats={totalStats}
          />
        )}

        {/* Main Watchlist Section */}
        <main
          id="acervo-main"
          className="relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 pt-6 pb-24 space-y-8 scroll-mt-24"
        >
          {/* Compact Series Tab Banner when inside Séries */}
          {activeTab === 'series' && (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e5b454]">
                  <Tv className="w-3.5 h-3.5" />
                  Aba de Séries
                </div>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#f5f2eb] leading-none">
                  Minhas <span className="italic text-[#e5b454]">Séries</span>
                </h2>
                <p className="text-xs text-[#9898a3]">
                  Apenas as séries que você escolheu assistir. Clique em “+ Adicionar” para buscar qualquer série pelo nome.
                </p>
              </div>
              <button
                onClick={() => setAddModalOpen(true)}
                className="h-10 px-5 rounded-full bg-[#e5b454]/15 hover:bg-[#e5b454] border border-[#e5b454]/35 text-[#f0cb7a] hover:text-[#08080a] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Adicionar série por nome
              </button>
            </div>
          )}

          <ControlBar
            filter={filter}
            onFilterChange={handleFilterChange}
            selectedGenre={selectedGenre}
            onGenreChange={setSelectedGenre}
            genres={availableGenres}
            sort={sort}
            onSortChange={setSort}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            counts={counts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            resultCount={filteredItems.length}
          />

          {/* Active View Mode */}
          <AnimatePresence mode="wait">
            {filteredItems.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-24 text-center space-y-4 rounded-3xl bg-[#0e0f14] border border-white/[0.07]"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/[0.08] mx-auto flex items-center justify-center text-[#9898a3]">
                  <Search className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-editorial text-2xl text-[#f5f2eb]">
                    Nenhum título encontrado
                  </h3>
                  <p className="text-xs text-[#8d8d99]">
                    Tente limpar os filtros ou adicione um novo título pelo nome.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2.5">
                  <button
                    onClick={() => {
                      setActiveTab('all');
                      setFilter('all');
                      setSelectedGenre('all');
                      setSearchQuery('');
                    }}
                    className="px-5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#f5f2eb] cursor-pointer"
                  >
                    Limpar filtros
                  </button>
                  <button
                    onClick={() => setAddModalOpen(true)}
                    className="px-5 py-2 rounded-full bg-[#e5b454] hover:bg-[#f0c66c] text-xs font-semibold text-[#08080a] cursor-pointer"
                  >
                    + Adicionar
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={viewMode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {viewMode === 'grid' && (
                  <PosterGridView
                    items={filteredItems}
                    onOpenDetail={(item, autoplay = false) =>
                      setDetailState({ item, autoplay })
                    }
                    onCycleStatus={handleCycleStatus}
                  />
                )}
                {viewMode === 'editorial' && (
                  <EditorialView
                    items={filteredItems}
                    onOpenDetail={(item, autoplay = false) =>
                      setDetailState({ item, autoplay })
                    }
                    onCycleStatus={handleCycleStatus}
                  />
                )}
                {viewMode === 'list' && (
                  <ListView
                    items={filteredItems}
                    onOpenDetail={(item, autoplay = false) =>
                      setDetailState({ item, autoplay })
                    }
                    onCycleStatus={handleCycleStatus}
                  />
                )}
                {viewMode === 'showcase' && (
                  <ShowcaseView
                    items={filteredItems}
                    onOpenDetail={(item, autoplay = false) =>
                      setDetailState({ item, autoplay })
                    }
                    onCycleStatus={handleCycleStatus}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Minimal Footer */}
        <footer className="relative z-10 border-t border-white/[0.12] py-10 px-5 md:px-10">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#c2c7d4]">
            <div className="flex items-center gap-2.5">
              <Film className="w-4 h-4 text-[#e5b454]" />
              <span className="font-editorial text-lg text-[#f5f2eb]">
                Cine<span className="italic text-[#e5b454]">Vault</span>
              </span>
              <span>· Apenas os filmes & séries que você escolheu</span>
            </div>
            <span className="font-mono text-[11px] text-[#aeb4c4]">
              Status salvo automaticamente no navegador · TVMaze & iTunes BR
            </span>
          </div>
        </footer>

        {/* Detail & Trailer Modal */}
        <DetailModal
          item={activeModalItem}
          autoplayTrailer={detailState?.autoplay}
          onClose={() => setDetailState(null)}
          onUpdateStatus={handleUpdateStatus}
          onUpdatePersonalRating={handleUpdatePersonalRating}
          onUpdateUserNote={handleUpdateUserNote}
          onRemoveItem={handleRemoveItem}
          isInWatchlist={activeModalItem ? watchlistIds.has(activeModalItem.id) : false}
        />

        {/* Add Custom Media Modal with Auto-Lookup */}
        <AddMediaModal
          open={addModalOpen}
          defaultType={activeTab === 'series' ? 'series' : 'movie'}
          onClose={() => setAddModalOpen(false)}
          onAdd={handleAddCustom}
        />

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] pl-4 pr-3 py-2.5 rounded-full bg-[#181d2c]/95 border border-[#e5b454]/40 backdrop-blur-xl shadow-2xl flex items-center gap-3 text-xs font-medium text-[#f5f2eb] max-w-[92vw]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#e5b454] shrink-0" />
              <span className="truncate">{toast.message}</span>
              {toast.undoLabel && toast.onUndo && (
                <button
                  onClick={toast.onUndo}
                  className="px-3 py-1 rounded-full bg-white/[0.12] hover:bg-[#e5b454] text-[#f5f2eb] hover:text-[#08080a] text-[11px] font-semibold shrink-0 cursor-pointer transition-colors flex items-center gap-1"
                >
                  <Undo2 className="w-3 h-3" />
                  {toast.undoLabel}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
