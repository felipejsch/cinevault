import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import { Film, Sparkles, Search, CheckCircle2 } from 'lucide-react';
import { MediaItem, ViewMode, WatchStatus } from './types';
import { INITIAL_MOVIES, SERIES_SUGGESTIONS } from './data/mediaData';
import { Navbar } from './components/Navbar';
import { HeroSpotlight } from './components/HeroSpotlight';
import { ControlBar, FilterKey, SortKey } from './components/ControlBar';
import { PosterGridView } from './components/PosterGridView';
import { EditorialView } from './components/EditorialView';
import { ListView } from './components/ListView';
import { ShowcaseView } from './components/ShowcaseView';
import { DetailModal } from './components/DetailModal';
import { SeriesSuggestions } from './components/SeriesSuggestions';
import { AddMediaModal } from './components/AddMediaModal';
import { cycleStatus } from './utils/format';
import { DiscoveryCursor, fetchMoreSeriesBatch } from './utils/seriesDiscovery';

const STORAGE_KEY = 'cinevault_watchlist_v1';
const VIEW_KEY = 'cinevault_view_mode_v1';
const DISMISSED_KEY = 'cinevault_dismissed_v1';

interface ToastState {
  id: number;
  message: string;
}

export function App() {
  const [items, setItems] = useState<MediaItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MediaItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((it) => ({
            ...it,
            posterUrl: it.posterUrl?.startsWith('/images/')
              ? it.posterUrl.slice(1)
              : it.posterUrl,
          }));
        }
      }
    } catch {
      // Fallback to initial curated list
    }
    return INITIAL_MOVIES;
  });

  const [extraSeries, setExtraSeries] = useState<MediaItem[]>([]);
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [canLoadMoreLive, setCanLoadMoreLive] = useState(true);
  const discoveryCursorRef = useRef<DiscoveryCursor>({
    page: 0,
    buffer: [],
    minRating: 8.1,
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

  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(DISMISSED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch {
      // ignore
    }
    return new Set();
  });

  const [activeSection, setActiveSection] = useState<'watchlist' | 'suggestions'>('watchlist');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('rank');
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredId, setFeaturedId] = useState<string>(INITIAL_MOVIES[0]?.id || '');

  const [detailState, setDetailState] = useState<{ item: MediaItem; autoplay: boolean } | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota issues
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(Array.from(dismissedIds)));
    } catch {
      // ignore
    }
  }, [dismissedIds]);

  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 2800);
  };

  const watchlistIds = useMemo(() => new Set(items.map((i) => i.id)), [items]);

  const watchlistStatusById = useMemo(() => {
    const map = new Map<string, WatchStatus>();
    items.forEach((i) => map.set(i.id, i.status));
    return map;
  }, [items]);

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => item.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [items]);

  const counts = useMemo<Record<FilterKey, number>>(() => {
    return {
      all: items.length,
      movie: items.filter((i) => i.type === 'movie').length,
      series: items.filter((i) => i.type === 'series').length,
      watchlist: items.filter((i) => i.status === 'watchlist').length,
      watching: items.filter((i) => i.status === 'watching').length,
      watched: items.filter((i) => i.status === 'watched').length,
    };
  }, [items]);

  const totalStats = useMemo(() => {
    const rated = items.filter((i) => i.imdbRating > 0);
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
      if (filter === 'movie' && item.type !== 'movie') return false;
      if (filter === 'series' && item.type !== 'series') return false;
      if (filter === 'watchlist' && item.status !== 'watchlist') return false;
      if (filter === 'watching' && item.status !== 'watching') return false;
      if (filter === 'watched' && item.status !== 'watched') return false;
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
          return b.imdbRating - a.imdbRating;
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

  const featuredItem = useMemo(() => {
    return items.find((i) => i.id === featuredId) || items[0] || INITIAL_MOVIES[0];
  }, [items, featuredId]);

  const allSuggestions = useMemo(
    () => [...SERIES_SUGGESTIONS, ...extraSeries],
    [extraSeries]
  );

  const suggestionsAvailableCount = useMemo(
    () => allSuggestions.filter((s) => !watchlistIds.has(s.id) && !dismissedIds.has(s.id)).length,
    [allSuggestions, watchlistIds, dismissedIds]
  );

  const handleLoadMoreLive = async (): Promise<number> => {
    if (isLoadingLive || !canLoadMoreLive) return 0;
    setIsLoadingLive(true);
    try {
      const existingIds = new Set<string>([
        ...items.map((i) => i.id),
        ...allSuggestions.map((s) => s.id),
      ]);
      const existingImdbIds = new Set<string>(
        [...items, ...allSuggestions].map((i) => i.imdbId).filter((x): x is string => Boolean(x))
      );
      const existingTitles = new Set<string>(
        [...items, ...allSuggestions].map((i) => i.titleOriginal.trim().toLowerCase())
      );

      const { items: fetched, nextCursor, exhausted } = await fetchMoreSeriesBatch(
        discoveryCursorRef.current,
        existingTitles,
        existingImdbIds,
        existingIds,
        8
      );
      discoveryCursorRef.current = nextCursor;
      if (exhausted) setCanLoadMoreLive(false);

      if (fetched.length > 0) {
        setExtraSeries((prev) => [...prev, ...fetched]);
        showToast(`+${fetched.length} novas séries carregadas!`);
      } else {
        showToast('Nenhuma série nova encontrada nesta página. Tente novamente!');
      }
      return fetched.length;
    } catch {
      showToast('Erro ao buscar mais séries. Verifique a conexão.');
      return 0;
    } finally {
      setIsLoadingLive(false);
    }
  };

  // Live sync detail modal item when items update
  const activeModalItem = useMemo(() => {
    if (!detailState) return null;
    return items.find((i) => i.id === detailState.item.id) || detailState.item;
  }, [detailState, items]);

  const handleCycleStatus = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = cycleStatus(item.status);
        const msg =
          next === 'watched'
            ? `"${item.titlePt}" marcado como Já Assisti`
            : next === 'watching'
            ? `"${item.titlePt}" marcado como Assistindo`
            : `"${item.titlePt}" voltou para Quero Ver`;
        showToast(msg);
        return { ...item, status: next };
      })
    );
  };

  const handleUpdateStatus = (id: string, status: WatchStatus) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const handleUpdatePersonalRating = (id: string, rating: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, personalRating: rating } : item))
    );
  };

  const handleUpdateUserNote = (id: string, note: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, userNote: note } : item)));
  };

  const handleAddSuggestion = (suggestion: MediaItem, status: WatchStatus = 'watchlist') => {
    setDismissedIds((prev) => {
      if (!prev.has(suggestion.id)) return prev;
      const next = new Set(prev);
      next.delete(suggestion.id);
      return next;
    });
    if (watchlistIds.has(suggestion.id)) {
      setItems((prev) => prev.map((it) => (it.id === suggestion.id ? { ...it, status } : it)));
    } else {
      const toAdd: MediaItem = {
        ...suggestion,
        status,
        addedAt: new Date().toISOString(),
      };
      setItems((prev) => [...prev, toAdd]);
    }
    showToast(
      status === 'watched'
        ? `"${suggestion.titlePt}" marcada como Já assisti!`
        : `"${suggestion.titlePt}" adicionada à sua lista!`
    );
  };

  const handleDismissSuggestion = (id: string) => {
    const target = allSuggestions.find((s) => s.id === id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    if (target) showToast(`"${target.titlePt}" dispensada (você pode restaurar depois).`);
  };

  const handleRestoreSuggestion = (id: string) => {
    const target = allSuggestions.find((s) => s.id === id);
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (target) showToast(`"${target.titlePt}" restaurada às sugestões.`);
  };

  const handleRemoveItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (target) showToast(`"${target.titlePt}" removida da lista.`);
  };

  const handleAddCustom = (newItem: MediaItem) => {
    setItems((prev) => [newItem, ...prev]);
    setFeaturedId(newItem.id);
    setActiveSection('watchlist');
    showToast(`"${newItem.titlePt}" adicionada ao acervo!`);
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
    setItems(INITIAL_MOVIES);
    setDismissedIds(new Set());
    setFeaturedId(INITIAL_MOVIES[0].id);
    setFilter('all');
    setSelectedGenre('all');
    setSearchQuery('');
    showToast('Acervo inicial restaurado.');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#08080a] text-[#f5f2eb] relative">
        {/* Film grain texture */}
        <div className="film-grain" aria-hidden="true" />

        {/* Sticky Navbar */}
        <Navbar
          activeSection={activeSection}
          onChangeSection={setActiveSection}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAddModal={() => setAddModalOpen(true)}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onResetDefaults={handleResetDefaults}
          watchlistCount={items.length}
          suggestionsAvailableCount={suggestionsAvailableCount}
        />

        {activeSection === 'watchlist' ? (
          <>
            {/* Editorial Hero Spotlight */}
            {featuredItem && (
              <HeroSpotlight
                items={items}
                featuredItem={featuredItem}
                onSelectFeatured={setFeaturedId}
                onOpenDetail={(item, autoplay = false) => setDetailState({ item, autoplay })}
                onCycleStatus={handleCycleStatus}
                totalStats={totalStats}
              />
            )}

            {/* Main Watchlist Section */}
            <main className="relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 pt-6 pb-20 space-y-16 scroll-mt-24">
              <div className="space-y-8">
                <ControlBar
                  filter={filter}
                  onFilterChange={setFilter}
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
                          Tente ajustar a busca ou limpar os filtros selecionados.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setFilter('all');
                          setSelectedGenre('all');
                          setSearchQuery('');
                        }}
                        className="px-5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#f5f2eb] cursor-pointer"
                      >
                        Limpar filtros
                      </button>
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
              </div>

              {/* Embedded Series Suggestions Teaser Section below the watchlist */}
              <div className="pt-8 border-t border-white/[0.08]">
                <SeriesSuggestions
                  suggestions={allSuggestions}
                  watchlistStatusById={watchlistStatusById}
                  dismissedIds={dismissedIds}
                  onAddSuggestion={handleAddSuggestion}
                  onRemoveSuggestion={handleRemoveItem}
                  onDismissSuggestion={handleDismissSuggestion}
                  onRestoreSuggestion={handleRestoreSuggestion}
                  onOpenDetail={(item, autoplay = false) => setDetailState({ item, autoplay })}
                  onLoadMoreLive={handleLoadMoreLive}
                  isLoadingLive={isLoadingLive}
                  canLoadMoreLive={canLoadMoreLive}
                />
              </div>
            </main>
          </>
        ) : (
          <main className="relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 pt-36 md:pt-32 pb-24">
            <SeriesSuggestions
              suggestions={allSuggestions}
              watchlistStatusById={watchlistStatusById}
              dismissedIds={dismissedIds}
              onAddSuggestion={handleAddSuggestion}
              onRemoveSuggestion={handleRemoveItem}
              onDismissSuggestion={handleDismissSuggestion}
              onRestoreSuggestion={handleRestoreSuggestion}
              onOpenDetail={(item, autoplay = false) => setDetailState({ item, autoplay })}
              onLoadMoreLive={handleLoadMoreLive}
              isLoadingLive={isLoadingLive}
              canLoadMoreLive={canLoadMoreLive}
            />
          </main>
        )}

        {/* Minimal Footer */}
        <footer className="border-t border-white/[0.07] py-10 px-5 md:px-10">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737380]">
            <div className="flex items-center gap-2.5">
              <Film className="w-4 h-4 text-[#e5b454]" />
              <span className="font-editorial text-lg text-[#e5e2dc]">
                Cine<span className="italic text-[#e5b454]">Vault</span>
              </span>
              <span>· Seu acervo pessoal de filmes & séries</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#e5b454]" />
              <span>Salvo automaticamente no navegador · Notas IMDb & Trailers legendados</span>
            </div>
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
          onAddSuggestion={handleAddSuggestion}
          onDismissSuggestion={handleDismissSuggestion}
          isInWatchlist={activeModalItem ? watchlistIds.has(activeModalItem.id) : false}
        />

        {/* Add Custom Media Modal */}
        <AddMediaModal
          open={addModalOpen}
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
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 rounded-full bg-[#181a22]/95 border border-[#e5b454]/35 backdrop-blur-xl shadow-2xl flex items-center gap-2.5 text-xs font-medium text-[#f5f2eb]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#e5b454]" />
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
