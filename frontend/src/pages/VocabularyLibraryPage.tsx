import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Library,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  BookOpen,
  Volume2,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  ChevronRight,
  Loader2,
  ArrowRight,
  X,
  History,
  Clock,
  Check
} from 'lucide-react';
import { api } from '../lib/api';
import { UserVocabulary } from '../types';
import { getStatusBadgeColor } from '../lib/utils';
import { sound } from '../lib/sound';
import { AudioButton } from '../components/common/AudioButton';

export const VocabularyLibraryPage: React.FC = () => {
  const [vocabularies, setVocabularies] = useState<UserVocabulary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [topicFilter, setTopicFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newWord, setNewWord] = useState({ word: '', simple_meaning: '', example_sentence: '', difficulty: 'Advanced' });
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchVocabs = async (searchTerm?: string) => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      const res = await api.get('/vocabulary', { params });
      setVocabularies(res.data);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVocabs();
  }, []);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      fetchVocabs();
      return;
    }

    // Check if word already exists locally
    const exists = vocabularies.some(uv => uv.vocabulary?.word.toLowerCase() === query.toLowerCase());
    if (exists) {
      return;
    }

    // Auto lookup online and add to library history
    await handleLookupAnyWord(query);
  };

  const handleLookupAnyWord = async (wordToLookup: string) => {
    const query = wordToLookup.trim();
    if (!query) return;

    setIsSearchingOnline(true);
    try {
      const res = await api.get(`/vocabulary/lookup/${encodeURIComponent(query)}`);
      if (res.data && res.data.user_vocab) {
        const newUv: UserVocabulary = res.data.user_vocab;
        
        // Add to state immediately at index 0 (Search History)
        setVocabularies(prev => {
          const filteredOut = prev.filter(item => item.vocabulary_id !== newUv.vocabulary_id);
          return [newUv, ...filteredOut];
        });

        sound.playCorrect();
        setSuccessToast(`✨ "${newUv.vocabulary.word}" saved to your Vocabulary Library & Search History!`);
        setTimeout(() => setSuccessToast(null), 3500);
      }
    } catch {
      // Fallback: re-fetch from backend
      await fetchVocabs(query);
    } finally {
      setIsSearchingOnline(false);
    }
  };

  const isWordSearched = (uv: UserVocabulary) => {
    if (!uv.memory_journey || uv.memory_journey.length === 0) return false;
    return uv.memory_journey.some(j => 
      j.event.toLowerCase().includes('search') || 
      j.event.toLowerCase().includes('discover')
    );
  };

  const filtered = vocabularies.filter(uv => {
    const v = uv.vocabulary;
    if (!v) return false;

    // Real-time search query filtering
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchWord = v.word.toLowerCase().includes(q);
      const matchMeaning = v.simple_meaning.toLowerCase().includes(q);
      const matchTopic = v.topic.toLowerCase().includes(q);
      if (!matchWord && !matchMeaning && !matchTopic) return false;
    }

    // Status / History Tabs
    if (statusFilter === 'SEARCH_HISTORY') {
      if (!isWordSearched(uv) && uv.status !== 'learning') return false;
    } else if (statusFilter !== 'ALL') {
      if (statusFilter === 'AT_RISK' && uv.forgetting_risk < 0.65) return false;
      else if (statusFilter !== 'AT_RISK' && uv.status !== statusFilter.toLowerCase()) return false;
    }

    if (topicFilter !== 'ALL' && !v.topic.toLowerCase().includes(topicFilter.toLowerCase())) {
      return false;
    }

    return true;
  });

  const handleCreateWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.word || !newWord.simple_meaning) return;
    try {
      await api.post('/vocabulary', {
        word: newWord.word,
        simple_meaning: newWord.simple_meaning,
        detailed_meaning: newWord.simple_meaning,
        example_sentence: newWord.example_sentence || `The team applied ${newWord.word} to solve the problem.`,
        difficulty: newWord.difficulty
      });
      setIsAddModalOpen(false);
      setNewWord({ word: '', simple_meaning: '', example_sentence: '', difficulty: 'Advanced' });
      sound.playCorrect();
      setSuccessToast(`✨ "${newWord.word}" added to your Vocabulary Library!`);
      setTimeout(() => setSuccessToast(null), 3500);
      fetchVocabs();
    } catch {
      // Ignore
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-slate-100">
      
      {/* Success Toast Notification */}
      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs sm:text-sm font-bold flex items-center justify-between shadow-xl animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="p-1 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">Personal Lexicon & Search History</span>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            Vocabulary Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Search, discover ANY English word, review past searches, and track long-term retention.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-lg shadow-primary-600/20 flex items-center gap-2 transition-all active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Add Custom Word</span>
          </button>
        </div>
      </div>

      {/* Filter and Universal Search Bar */}
      <div className="bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search library or type ANY word to add to history (e.g. serendipity, epiphany, altruism)..."
              className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full pl-10 pr-24 py-2.5 rounded-xl text-xs font-medium focus:border-primary-500 focus:outline-none transition-colors"
            />
            {searchQuery.trim() && (
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-slate-400 hover:text-white"
                  title="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <button
                  type="submit"
                  disabled={isSearchingOnline}
                  className="px-3 py-1 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-[11px] font-bold transition-colors shadow-sm"
                >
                  {isSearchingOnline ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Search</span>}
                </button>
              </div>
            )}
          </div>

          {/* Status & Search History Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'ALL', label: 'All Words' },
              { id: 'SEARCH_HISTORY', label: '🕒 Search History' },
              { id: 'LEARNING', label: 'Learning' },
              { id: 'DIFFICULT', label: 'Difficult' },
              { id: 'AT_RISK', label: 'At Risk' },
              { id: 'MASTERED', label: 'Mastered' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  statusFilter === tab.id
                    ? 'bg-primary-600 text-white border-primary-500 shadow-sm'
                    : 'bg-[#0B0F19] text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

        </form>

        {/* Dynamic Global Discovery Banner when searching */}
        {searchQuery.trim().length >= 2 && (
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs text-slate-300">
              Looking for <strong className="text-cyan-300">"{searchQuery.trim()}"</strong>? Auto-save full definition, audio & mnemonics:
            </span>
            <button
              onClick={() => handleLookupAnyWord(searchQuery.trim())}
              disabled={isSearchingOnline}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              {isSearchingOnline ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-accent-400" />}
              <span>Universal AI Lookup & Save "{searchQuery.trim()}"</span>
            </button>
          </div>
        )}
      </div>

      {/* Word Count Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Showing <strong className="text-white">{filtered.length}</strong> of {vocabularies.length} vocabulary words</span>
        {statusFilter !== 'ALL' && (
          <span className="text-primary-300">Filtered by: <strong>{statusFilter.replace('_', ' ')}</strong></span>
        )}
      </div>

      {/* Grid of Vocabulary Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-44 bg-[#0F172A] rounded-2xl border border-slate-800" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 space-y-4 bg-[#0F172A] rounded-3xl p-8 border border-slate-800 shadow-xl">
          <BookOpen className="h-12 w-12 text-primary-400 mx-auto animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white font-display">
              {searchQuery.trim() ? `Word "${searchQuery.trim()}" Not in Local Filter` : 'No Words Found'}
            </h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Our Universal Word Engine can instantly define, pronounce, and save any English word directly to your library history!
            </p>
          </div>
          {searchQuery.trim() && (
            <button
              onClick={() => handleLookupAnyWord(searchQuery.trim())}
              disabled={isSearchingOnline}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-bold text-xs shadow-xl transition-all inline-flex items-center gap-2"
            >
              {isSearchingOnline ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-accent-400" />}
              <span>Lookup & Save "{searchQuery.trim()}" to Library</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((uv) => {
            const v = uv.vocabulary;
            if (!v) return null;
            const wasSearched = isWordSearched(uv);

            return (
              <div
                key={uv.id}
                onClick={() => navigate(`/vocabulary/${v.id}`)}
                className="bg-[#0F172A] hover:bg-[#151E32] p-5 rounded-2xl border border-slate-800 hover:border-primary-500/50 cursor-pointer group space-y-3 flex flex-col justify-between shadow-lg transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-bold font-display text-white group-hover:text-primary-300 transition-colors">
                          {v.word}
                        </h4>
                        <AudioButton word={v.word} audioUrl={v.audio_url} size="sm" />
                      </div>
                      <span className="text-[11px] text-cyan-300 font-mono">{v.phonetic}</span>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      {wasSearched && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-primary-500/20 text-primary-300 border border-primary-500/30 flex items-center gap-1">
                          <History className="h-3 w-3" />
                          <span>Searched</span>
                        </span>
                      )}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${getStatusBadgeColor(uv.status)}`}>
                        {uv.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                    {v.simple_meaning}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">
                    Decay Risk: <strong className="text-slate-100">{Math.round(uv.forgetting_risk * 100)}%</strong>
                  </span>
                  <div className="flex items-center gap-1 text-primary-400 group-hover:translate-x-1 transition-transform">
                    <span className="text-[11px] font-bold">Details</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Custom Word Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0F172A] w-full max-w-md p-6 sm:p-8 rounded-3xl border border-slate-700 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold font-display text-white">Add Custom Word</h3>
            <form onSubmit={handleCreateWord} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Word</label>
                <input
                  type="text"
                  required
                  value={newWord.word}
                  onChange={(e) => setNewWord({ ...newWord, word: e.target.value })}
                  placeholder="e.g. Ubiquitous"
                  className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full px-3.5 py-2.5 rounded-xl text-xs focus:border-primary-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Core Meaning</label>
                <input
                  type="text"
                  required
                  value={newWord.simple_meaning}
                  onChange={(e) => setNewWord({ ...newWord, simple_meaning: e.target.value })}
                  placeholder="Definition..."
                  className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full px-3.5 py-2.5 rounded-xl text-xs focus:border-primary-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Example Sentence</label>
                <input
                  type="text"
                  value={newWord.example_sentence}
                  onChange={(e) => setNewWord({ ...newWord, example_sentence: e.target.value })}
                  placeholder="Sentence..."
                  className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full px-3.5 py-2.5 rounded-xl text-xs focus:border-primary-500 focus:outline-none"
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0B0F19] border border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-primary-600 hover:bg-primary-500 text-white shadow-md"
                >
                  Save Word
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
