import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Lightbulb,
  Languages,
  CheckCircle2,
  Bookmark,
  Search,
  Loader2,
  Volume2,
  Library,
  History
} from 'lucide-react';
import { api } from '../lib/api';
import { Vocabulary } from '../types';
import { AudioButton } from '../components/common/AudioButton';
import { sound } from '../lib/sound';

export const LearnPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialWordId = searchParams.get('word_id');

  const [catalog, setCatalog] = useState<Vocabulary[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [customWord, setCustomWord] = useState<Vocabulary | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [savedSuccessAlert, setSavedSuccessAlert] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const res = await api.get('/vocabulary/catalog');
        setCatalog(res.data);
        if (initialWordId) {
          const idx = res.data.findIndex((v: Vocabulary) => v.id === parseInt(initialWordId));
          if (idx !== -1) setCurrentIndex(idx);
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, [initialWordId]);

  useEffect(() => {
    if (initialQuery) {
      handleLookup(initialQuery);
    }
  }, [initialQuery]);

  const handleLookup = async (wordToLookup?: string) => {
    const query = (wordToLookup || searchQuery).trim();
    if (!query) return;

    setIsSearching(true);
    try {
      const res = await api.get(`/vocabulary/lookup/${encodeURIComponent(query)}`);
      if (res.data && res.data.user_vocab && res.data.user_vocab.vocabulary) {
        const foundWord = res.data.user_vocab.vocabulary;
        setCustomWord(foundWord);
        sound.playCorrect();
        setSavedSuccessAlert(`✨ "${foundWord.word}" was automatically saved to your Vocabulary Library & Search History!`);
        setTimeout(() => setSavedSuccessAlert(null), 4000);
      }
    } catch {
      // Fallback
    } finally {
      setIsSearching(false);
    }
  };

  const handleNext = () => {
    setCustomWord(null);
    if (currentIndex < catalog.length - 1) {
      setCurrentIndex(currentIndex + 1);
      sound.playFlip();
    }
  };

  const handlePrev = () => {
    setCustomWord(null);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      sound.playFlip();
    }
  };

  const currentWord = customWord || catalog[currentIndex];

  const handleBuildMemory = () => {
    if (!currentWord) return;
    navigate(`/mnemonics?word_id=${currentWord.id}`);
  };

  if (loading || (!currentWord && catalog.length === 0)) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-slate-800 rounded-xl" />
        <div className="h-96 bg-slate-900 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 text-slate-100">
      
      {/* Universal Search & Lookup Bar for ANY Word */}
      <div className="bg-[#0F172A] p-4 sm:p-5 rounded-3xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-primary-300">
            <Sparkles className="h-4 w-4 text-accent-400" />
            <span>Universal Word Engine (Look up ANY English word)</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Auto-Saves to Vocabulary Library</span>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleLookup(); }} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type ANY word to learn and auto-save (e.g. serendipity, epiphany, altruism)..."
              className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium focus:border-primary-500 focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !searchQuery.trim()}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 disabled:opacity-40 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-1.5 active:scale-95"
          >
            {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>Lookup & Save</span>
          </button>
        </form>
      </div>

      {/* Saved Notification Banner */}
      {savedSuccessAlert && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-bold flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            <span>{savedSuccessAlert}</span>
          </div>
          <button
            onClick={() => navigate('/vocabulary')}
            className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
          >
            Open Library →
          </button>
        </div>
      )}

      {/* Header with Catalog Pagination */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">
            {customWord ? 'Searched Word (Saved in Library)' : 'Word Discovery & Encoding'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            {currentWord?.word}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="p-2 rounded-xl bg-[#0F172A] border border-slate-800 hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-colors"
            title="Previous Word"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-mono text-slate-300 font-semibold px-2">
            {currentIndex + 1} / {catalog.length}
          </span>
          <button
            onClick={handleNext}
            disabled={currentIndex === catalog.length - 1}
            className="p-2 rounded-xl bg-[#0F172A] border border-slate-800 hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-colors"
            title="Next Word"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Vocabulary Showcase Card */}
      {currentWord && (
        <div className="bg-[#0F172A] p-6 sm:p-10 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden space-y-8 animate-in fade-in duration-200">
          
          {/* Top Badges & Word Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/90 pb-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-3xl sm:text-4xl font-black font-display text-white tracking-tight">
                  {currentWord.word}
                </h2>
                <AudioButton word={currentWord.word} audioUrl={currentWord.audio_url} size="md" />
                <span className="text-xs font-mono text-cyan-300 px-2.5 py-1 rounded-lg bg-[#0B0F19] border border-slate-800">
                  {currentWord.phonetic || `/${currentWord.word.toLowerCase()}/`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-primary-500/20 text-primary-300 border border-primary-500/30">
                  {currentWord.part_of_speech}
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs text-slate-300 font-medium">{currentWord.topic}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-secondary-500/15 text-secondary-300 border border-secondary-500/30">
                {currentWord.difficulty} Level
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>In Library</span>
              </span>
            </div>
          </div>

          {/* Meanings & Context */}
          <div className="space-y-6">
            
            {/* Simple Meaning */}
            <div className="bg-[#0B0F19] p-4 rounded-2xl border border-slate-800/80">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-primary-400 mb-1">Core Meaning</h4>
              <p className="text-base sm:text-lg text-[#F8FAFC] font-semibold leading-relaxed">
                {currentWord.simple_meaning}
              </p>
            </div>

            {/* Detailed Meaning */}
            <div className="bg-[#0B0F19] p-4 rounded-2xl border border-slate-800/80">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Semantic Nuance</h4>
              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed font-normal">
                {currentWord.detailed_meaning}
              </p>
            </div>

            {/* Example Sentence with highlighted word */}
            <div className="p-4 rounded-2xl bg-[#0B0F19] border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                <span>Authentic Context Sentence</span>
                <span className="text-slate-400 lowercase">{currentWord.context_scenario}</span>
              </div>
              <p className="text-sm text-slate-200 italic leading-relaxed">
                "{currentWord.example_sentence}"
              </p>
            </div>

            {/* Synonyms and Antonyms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Synonyms */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Synonyms</h4>
                <div className="flex flex-wrap gap-1.5">
                  {currentWord.synonyms && currentWord.synonyms.length > 0 ? (
                    currentWord.synonyms.map((syn) => (
                      <span key={syn} className="text-xs px-2.5 py-1 rounded-lg bg-[#0B0F19] text-emerald-300 border border-slate-800 font-medium">
                        {syn}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 italic">No synonyms available</span>
                  )}
                </div>
              </div>

              {/* Antonyms */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Antonyms</h4>
                <div className="flex flex-wrap gap-1.5">
                  {currentWord.antonyms && currentWord.antonyms.length > 0 ? (
                    currentWord.antonyms.map((ant) => (
                      <span key={ant} className="text-xs px-2.5 py-1 rounded-lg bg-rose-950/30 text-rose-300 border border-rose-900/50 font-medium">
                        {ant}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 italic">No direct antonyms</span>
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* Action Row */}
          <div className="pt-6 border-t border-slate-800/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(`/vocabulary`)}
                className="text-xs text-slate-300 hover:text-white font-semibold flex items-center gap-1.5 transition-colors p-2 rounded-xl bg-[#0B0F19] border border-slate-800 hover:bg-slate-800"
              >
                <Library className="h-4 w-4 text-primary-400" />
                <span>View in Vocabulary Library</span>
              </button>

              <button
                onClick={() => navigate(`/context-switch?word_id=${currentWord.id}`)}
                className="text-xs text-secondary-400 hover:text-secondary-300 font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Languages className="h-4 w-4" />
                <span>Context Switch (8 Domains)</span>
              </button>
            </div>

            <button
              onClick={handleBuildMemory}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-xs shadow-xl shadow-primary-600/30 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Lightbulb className="h-4 w-4" />
              <span>Build My Memory (AI Mnemonic)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
