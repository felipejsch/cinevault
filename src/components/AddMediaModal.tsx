import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Film,
  Tv,
  Search,
  Loader2,
  Sparkles,
  Check,
  Star,
} from 'lucide-react';
import { MediaItem, MediaType } from '../types';
import { extractYouTubeId, getFallbackPosterSvg } from '../utils/format';
import { LookupCandidate, lookupMediaByName } from '../utils/mediaLookup';

interface AddMediaModalProps {
  open: boolean;
  defaultType?: MediaType;
  onClose: () => void;
  onAdd: (item: MediaItem) => void;
}

export const AddMediaModal: React.FC<AddMediaModalProps> = ({
  open,
  defaultType = 'movie',
  onClose,
  onAdd,
}) => {
  const [type, setType] = useState<MediaType>(defaultType);
  const [quickQuery, setQuickQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [results, setResults] = useState<LookupCandidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);

  const [titlePt, setTitlePt] = useState('');
  const [titleOriginal, setTitleOriginal] = useState('');
  const [year, setYear] = useState('2026');
  const [imdbRating, setImdbRating] = useState('');
  const [imdbId, setImdbId] = useState('');
  const [runtimeMinutes, setRuntimeMinutes] = useState<number | undefined>(undefined);
  const [runtimeLabel, setRuntimeLabel] = useState('');
  const [platform, setPlatform] = useState('');
  const [director, setDirector] = useState('');
  const [genres, setGenres] = useState('');
  const [cast, setCast] = useState('');
  const [country, setCountry] = useState('');
  const [language, setLanguage] = useState('Inglês');
  const [synopsis, setSynopsis] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [userNote, setUserNote] = useState('');

  React.useEffect(() => {
    if (open) {
      setType(defaultType);
      setResults([]);
      setSearchError('');
      setSelectedCandidate(null);
    }
  }, [open, defaultType]);

  if (!open) return null;

  const handleLookup = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = quickQuery.trim() || titlePt.trim();
    if (q.length < 2) return;
    setSearching(true);
    setSearchError('');
    setResults([]);
    try {
      const found = await lookupMediaByName(q, type);
      if (found.length === 0) {
        setSearchError(
          type === 'series'
            ? 'Nenhuma série encontrada com esse nome. Tente em inglês ou preencha abaixo.'
            : 'Nenhum filme encontrado com esse nome. Tente outro termo ou preencha abaixo.'
        );
      } else {
        setResults(found);
      }
    } catch {
      setSearchError('Erro ao buscar agora. Você pode preencher manualmente abaixo.');
    } finally {
      setSearching(false);
    }
  };

  const applyCandidate = (c: LookupCandidate) => {
    setSelectedCandidate(c.id);
    setTitlePt(c.titlePt);
    setTitleOriginal(c.titleOriginal);
    setYear(String(c.year));
    setImdbRating(c.imdbRating > 0 ? String(c.imdbRating) : '');
    setImdbId(c.imdbId || '');
    setRuntimeMinutes(c.runtimeMinutes);
    setRuntimeLabel(c.runtimeLabel);
    setPlatform(c.platform);
    setDirector(c.directorOrCreator);
    setGenres(c.genres.join(', '));
    setCast(c.cast.join(', '));
    setCountry(c.country);
    setLanguage(c.language);
    setSynopsis(c.synopsis);
    setPosterUrl(c.posterUrl);
  };

  const resetForm = () => {
    setQuickQuery('');
    setResults([]);
    setSelectedCandidate(null);
    setSearchError('');
    setTitlePt('');
    setTitleOriginal('');
    setYear('2026');
    setImdbRating('');
    setImdbId('');
    setRuntimeMinutes(undefined);
    setRuntimeLabel('');
    setPlatform('');
    setDirector('');
    setGenres('');
    setCast('');
    setCountry('');
    setLanguage('Inglês');
    setSynopsis('');
    setPosterUrl('');
    setTrailerUrl('');
    setUserNote('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titlePt.trim()) return;

    const ytId = extractYouTubeId(trailerUrl);
    const parsedYear = parseInt(year, 10) || 2026;
    const parsedRating = Math.min(10, Math.max(0, parseFloat(imdbRating) || 0));
    const parsedGenres = genres
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedCast = cast
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: MediaItem = {
      id: `custom-${Date.now()}`,
      type,
      titlePt: titlePt.trim(),
      titleOriginal: titleOriginal.trim() || titlePt.trim(),
      year: parsedYear,
      runtimeMinutes,
      runtimeLabel: runtimeLabel.trim() || (type === 'series' ? 'Série' : '2h 00min'),
      imdbRating: parsedRating,
      imdbId: imdbId.trim() || undefined,
      genres: parsedGenres.length ? parsedGenres : [type === 'series' ? 'Série' : 'Drama'],
      directorOrCreator: director.trim() || 'A definir',
      cast: parsedCast,
      country: country.trim() || '—',
      language: language.trim() || 'Inglês',
      platform: platform.trim() || 'A confirmar',
      synopsis: synopsis.trim() || 'Sem sinopse cadastrada ainda.',
      userNote: userNote.trim() || undefined,
      posterUrl: posterUrl.trim(),
      trailerLegendadoId: ytId,
      trailerOriginalId: ytId,
      status: 'watchlist',
      addedAt: new Date().toISOString(),
    };

    onAdd(newItem);
    resetForm();
    onClose();
  };

  const inputClass =
    'w-full h-10 px-3.5 rounded-xl bg-[#15171e] border border-white/[0.09] focus:border-[#e5b454]/50 text-xs text-[#f5f2eb] placeholder-[#686874] outline-none transition-colors';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-[28px] bg-[#0e0f14] border border-white/[0.12] p-6 md:p-8 space-y-5 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="font-editorial text-3xl text-[#f5f2eb]">Adicionar ao Acervo</h2>
              <p className="text-xs text-[#8d8d99] mt-0.5">
                Busque pelo nome para preencher pôster e dados automaticamente — ou mande aqui no chat para eu adicionar com trailer e sinopse completa.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-[#cfccc6] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Type switch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#15171e] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setType('movie');
                setResults([]);
                setSearchError('');
              }}
              className={`h-9 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                type === 'movie'
                  ? 'bg-[#f5f2eb] text-[#08080a]'
                  : 'text-[#9898a3] hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              Filme
            </button>
            <button
              type="button"
              onClick={() => {
                setType('series');
                setResults([]);
                setSearchError('');
              }}
              className={`h-9 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                type === 'series'
                  ? 'bg-[#e5b454] text-[#08080a]'
                  : 'text-[#9898a3] hover:text-white'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              Série
            </button>
          </div>

          {/* Quick Auto-Lookup Box */}
          <div className="rounded-2xl bg-[#14161e] border border-[#e5b454]/25 p-4 space-y-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#e5b454]">
              <Sparkles className="w-3 h-3" />
              Busca automática por nome ({type === 'series' ? 'TVMaze' : 'iTunes BR'})
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#7d7d88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleLookup();
                    }
                  }}
                  placeholder={
                    type === 'series'
                      ? 'Ex: True Detective, Severance, Succession...'
                      : 'Ex: Duna, Oppenheimer, Parasita...'
                  }
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#0e0f14] border border-white/[0.1] focus:border-[#e5b454]/60 text-xs text-[#f5f2eb] placeholder-[#686874] outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => handleLookup()}
                disabled={searching}
                className="h-10 px-4 rounded-xl bg-[#e5b454] hover:bg-[#f0c66c] disabled:opacity-60 text-[#08080a] text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
              >
                {searching ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
                Buscar
              </button>
            </div>

            {searchError && <p className="text-[11px] text-amber-300/90">{searchError}</p>}

            {results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-60 overflow-y-auto no-scrollbar">
                {results.map((c) => {
                  const selected = selectedCandidate === c.id;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => applyCandidate(c)}
                      className={`flex items-center gap-3 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#e5b454]/15 border-[#e5b454]/50'
                          : 'bg-[#0e0f14] border-white/[0.08] hover:border-white/[0.2]'
                      }`}
                    >
                      <img
                        src={c.posterUrl || getFallbackPosterSvg(c.titlePt)}
                        alt=""
                        className="w-10 h-14 rounded-lg object-cover shrink-0 bg-[#1a1c24]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-[#f5f2eb] truncate">
                            {c.titlePt}
                          </span>
                          {selected && <Check className="w-3.5 h-3.5 text-[#e5b454] shrink-0" />}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-[#8d8d99] font-mono mt-0.5">
                          <span>{c.year}</span>
                          {c.imdbRating > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[#f5c518]">
                              <Star className="w-2.5 h-2.5 fill-[#f5c518]" />
                              {c.imdbRating.toFixed(1)}
                            </span>
                          )}
                          <span className="truncate">{c.genres[0]}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Preview + Title */}
          <div className="flex gap-4 items-start">
            {posterUrl && (
              <img
                src={posterUrl}
                alt="Preview"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="w-16 h-24 rounded-xl object-cover shrink-0 border border-white/[0.1]"
              />
            )}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                  Título em Português *
                </span>
                <input
                  required
                  value={titlePt}
                  onChange={(e) => setTitlePt(e.target.value)}
                  placeholder="Ex: Fargo"
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                  Título Original
                </span>
                <input
                  value={titleOriginal}
                  onChange={(e) => setTitleOriginal(e.target.value)}
                  placeholder="Ex: Fargo"
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Ano
              </span>
              <input
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className={inputClass}
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Nota IMDb
              </span>
              <input
                value={imdbRating}
                onChange={(e) => setImdbRating(e.target.value)}
                placeholder="8.5"
                className={inputClass}
              />
            </label>
            <label className="space-y-1.5 col-span-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Onde assistir
              </span>
              <input
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                placeholder="Netflix, Prime Video, Max..."
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                {type === 'series' ? 'Criador / Emissora' : 'Diretor'}
              </span>
              <input
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                placeholder="Ex: Noah Hawley"
                className={inputClass}
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Duração / Temporadas
              </span>
              <input
                value={runtimeLabel}
                onChange={(e) => setRuntimeLabel(e.target.value)}
                placeholder={type === 'series' ? '5 temp. · 51 eps' : '2h 15min'}
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Gêneros (vírgula)
              </span>
              <input
                value={genres}
                onChange={(e) => setGenres(e.target.value)}
                placeholder="Crime, Drama, Humor Ácido"
                className={inputClass}
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Elenco (vírgula)
              </span>
              <input
                value={cast}
                onChange={(e) => setCast(e.target.value)}
                placeholder="Billy Bob Thornton, Martin Freeman"
                className={inputClass}
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
              Sinopse
            </span>
            <textarea
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              rows={3}
              placeholder="Preenchido automaticamente pela busca ou escreva aqui..."
              className="w-full p-3.5 rounded-xl bg-[#15171e] border border-white/[0.09] focus:border-[#e5b454]/50 text-xs text-[#f5f2eb] placeholder-[#686874] outline-none resize-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                URL do Pôster
              </span>
              <input
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Link do Trailer YouTube (opcional)
              </span>
              <input
                value={trailerUrl}
                onChange={(e) => setTrailerUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className={inputClass}
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
              Anotação pessoal (opcional)
            </span>
            <input
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
              placeholder="Quem indicou, motivo, temporada..."
              className={inputClass}
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-full bg-white/[0.06] hover:bg-white/[0.1] text-xs font-medium text-[#d5d2cb] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-6 rounded-full bg-[#e5b454] hover:bg-[#efc36a] text-[#08080a] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Salvar na Lista
            </button>
          </div>
        </motion.form>
      </div>
    </AnimatePresence>
  );
};
