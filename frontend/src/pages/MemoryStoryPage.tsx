import React, { useState, useEffect } from 'react';
import {
  BookMarked,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Smile,
  Layers,
  Wand2,
  Copy,
  Check,
  Plus,
  Loader2
} from 'lucide-react';
import { api } from '../lib/api';
import { Vocabulary, MemoryStoryResponse } from '../types';
import { sound } from '../lib/sound';

export const MemoryStoryPage: React.FC = () => {
  const [catalog, setCatalog] = useState<Vocabulary[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3, 4]);
  const [theme, setTheme] = useState<string>('Sci-Fi & Adventure');
  const [storyData, setStoryData] = useState<MemoryStoryResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  
  const [customWordInput, setCustomWordInput] = useState<string>('');
  const [isAddingWord, setIsAddingWord] = useState<boolean>(false);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await api.get('/vocabulary/catalog');
        setCatalog(res.data);
        if (res.data.length >= 4) {
          setSelectedIds(res.data.slice(0, 4).map((v: Vocabulary) => v.id));
        }
      } catch {
        // Ignore
      }
    };
    fetchCatalog();
  }, []);

  const handleAddCustomWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customWordInput.trim()) return;
    setIsAddingWord(true);
    try {
      const res = await api.get(`/vocabulary/lookup/${encodeURIComponent(customWordInput.trim())}`);
      if (res.data && res.data.user_vocab && res.data.user_vocab.vocabulary) {
        const newV = res.data.user_vocab.vocabulary;
        if (!catalog.some(v => v.id === newV.id)) {
          setCatalog(prev => [newV, ...prev]);
        }
        if (!selectedIds.includes(newV.id)) {
          setSelectedIds(prev => [...prev.slice(0, 5), newV.id]);
        }
        setCustomWordInput('');
        sound.playCorrect();
      }
    } catch {
      // Ignore
    } finally {
      setIsAddingWord(false);
    }
  };

  const toggleWordSelection = (id: number) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 2) {
        setSelectedIds(selectedIds.filter(i => i !== id));
      }
    } else {
      if (selectedIds.length < 6) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const handleGenerateStory = async (modifier: string = 'default') => {
    if (selectedIds.length === 0) return;
    setLoading(true);
    try {
      const res = await api.post('/memory-story', {
        vocabulary_ids: selectedIds,
        theme,
        modifier
      });
      setStoryData(res.data);
      sound.playCorrect();
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedIds.length > 0) {
      handleGenerateStory('default');
    }
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Narrative Synthesis</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">Multi-Word Anchor</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            AI Memory Story
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Synthesize multiple difficult terms into an episodic narrative to boost retention by 3.2x.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Selected words:</span>
          <span className="text-xs font-bold font-mono px-2 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {selectedIds.length} / 6
          </span>
        </div>
      </div>

      {/* Word Selector Chips & Universal Lookup */}
      <div className="glass-card p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Select 2 to 6 Words (or Add ANY Custom Word)
          </label>

          {/* Add ANY custom word to story */}
          <form onSubmit={handleAddCustomWord} className="flex gap-1.5">
            <input
              type="text"
              value={customWordInput}
              onChange={(e) => setCustomWordInput(e.target.value)}
              placeholder="Type ANY word to add..."
              className="glass-input px-3 py-1 rounded-xl text-xs w-48"
            />
            <button
              type="submit"
              disabled={isAddingWord || !customWordInput.trim()}
              className="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center gap-1"
            >
              {isAddingWord ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              <span>Add</span>
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {catalog.map((v) => {
            const isSelected = selectedIds.includes(v.id);
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => toggleWordSelection(v.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-500/30'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {v.word}
              </button>
            );
          })}
        </div>
      </div>

      {/* Generated Story Display Card */}
      <div className="glass-card p-6 sm:p-10 rounded-3xl border border-indigo-500/30 shadow-2xl space-y-6 relative overflow-hidden">
        
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin mx-auto" />
            <p className="text-xs text-slate-300">Writing coherent narrative episodic memory...</p>
          </div>
        ) : storyData ? (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Episodic Chronicle</span>
                <h3 className="text-xl sm:text-2xl font-black font-display text-white mt-0.5">
                  {storyData.title}
                </h3>
              </div>

              <button
                onClick={() => handleCopy(storyData.story_text)}
                className="p-2 rounded-xl glass-card hover:bg-slate-800 text-slate-300 transition-colors"
                title="Copy Story"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>

            {/* Story Paragraph with Highlights */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/30 via-slate-900 to-[#080B16] border border-indigo-500/30 space-y-4 leading-relaxed">
              <p className="text-sm sm:text-base text-slate-100 font-medium">
                {storyData.story_text}
              </p>
              
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 flex items-start gap-2">
                <Sparkles className="h-4 w-4 flex-shrink-0 mt-0.5 text-accent-400" />
                <span>{storyData.moral_hook}</span>
              </div>
            </div>

            {/* Modifier Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleGenerateStory('default')}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Generate Again</span>
              </button>

              <button
                onClick={() => handleGenerateStory('shorter')}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                Shorter & Punchier
              </button>

              <button
                onClick={() => handleGenerateStory('funnier')}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1.5"
              >
                <Smile className="h-3.5 w-3.5 text-amber-400" />
                <span>Funnier</span>
              </button>
            </div>

          </div>
        ) : null}

      </div>

    </div>
  );
};
