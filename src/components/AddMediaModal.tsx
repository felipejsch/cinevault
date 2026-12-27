import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Film, Tv } from 'lucide-react';
import { MediaItem, MediaType } from '../types';
import { extractYouTubeId } from '../utils/format';

interface AddMediaModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: MediaItem) => void;
}

export const AddMediaModal: React.FC<AddMediaModalProps> = ({ open, onClose, onAdd }) => {
  const [type, setType] = useState<MediaType>('movie');
  const [titlePt, setTitlePt] = useState('');
  const [titleOriginal, setTitleOriginal] = useState('');
  const [year, setYear] = useState('2026');
  const [imdbRating, setImdbRating] = useState('7.5');
  const [runtimeLabel, setRuntimeLabel] = useState('');
  const [platform, setPlatform] = useState('');
  const [director, setDirector] = useState('');
  const [genres, setGenres] = useState('');
  const [cast, setCast] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [userNote, setUserNote] = useState('');

  if (!open) return null;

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
      runtimeLabel: runtimeLabel.trim() || (type === 'series' ? '1 temporada' : '2h 00min'),
      imdbRating: parsedRating,
      genres: parsedGenres.length ? parsedGenres : [type === 'series' ? 'Série' : 'Drama'],
      directorOrCreator: director.trim() || 'A definir',
      cast: parsedCast,
      country: '—',
      language: 'Inglês',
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
    setTitlePt('');
    setTitleOriginal('');
    setRuntimeLabel('');
    setPlatform('');
    setDirector('');
    setGenres('');
    setCast('');
    setSynopsis('');
    setPosterUrl('');
    setTrailerUrl('');
    setUserNote('');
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
                Salvo automaticamente no navegador — ou mande aqui no chat para eu pesquisar tudo!
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-[#cfccc6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Type switch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#15171e] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setType('movie')}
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
              onClick={() => setType('series')}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                Título em Português *
              </span>
              <input
                required
                value={titlePt}
                onChange={(e) => setTitlePt(e.target.value)}
                placeholder="Ex: Duna: Parte Três"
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
                placeholder="Ex: Dune: Messiah"
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">Ano</span>
              <input
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className={inputClass}
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">IMDb</span>
              <input
                value={imdbRating}
                onChange={(e) => setImdbRating(e.target.value)}
                placeholder="8.0"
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
                {type === 'series' ? 'Criador' : 'Diretor'}
              </span>
              <input
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                placeholder="Ex: Denis Villeneuve"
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
                placeholder={type === 'series' ? '1 temporada · 8 eps' : '2h 15min'}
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
                placeholder="Ficção Científica, Drama"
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
                placeholder="Timothée Chalamet, Zendaya"
                className={inputClass}
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">Sinopse</span>
            <textarea
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              rows={3}
              placeholder="Escreva um resumo da história..."
              className="w-full p-3.5 rounded-xl bg-[#15171e] border border-white/[0.09] focus:border-[#e5b454]/50 text-xs text-[#f5f2eb] placeholder-[#686874] outline-none resize-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8d8d99]">
                URL do Pôster (opcional)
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
                Link do Trailer YouTube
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
              placeholder="Indicação do amigo, festival, motivo..."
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
