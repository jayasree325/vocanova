import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Languages,
  Sparkles,
  Briefcase,
  GraduationCap,
  Plane,
  Users,
  Trophy,
  Film,
  Cpu,
  RefreshCw,
  MessageSquareQuote,
  Copy,
  Check,
  Search,
  Loader2
} from 'lucide-react';
import { api } from '../lib/api';
import { Vocabulary, ContextSwitchResponse } from '../types';
import { sound } from '../lib/sound';

export const ContextSwitchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const wordIdParam = searchParams.get('word_id');

  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
  const [selectedWordId, setSelectedWordId] = useState<number>(wordIdParam ? parseInt(wordIdParam) : 1);
  const [customWord, setCustomWord] = useState<Vocabulary | null>(null);
  const [searchWordInput, setSearchWordInput] = useState<string>('');
  const [isLookingUp, setIsLookingUp] = useState<boolean>(false);

  const [scenario, setScenario] = useState<string>('Technology');
  const [contextData, setContextData] = useState<ContextSwitchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const scenarios = [
    { name: 'Technology', icon: Cpu, desc: 'Architecture, dev & AI' },
    { name: 'Business', icon: Briefcase, desc: 'Executive leadership & strategy' },
    { name: 'Interview', icon: Users, desc: 'Behavioral & sharp answers' },
    { name: 'Academic', icon: GraduationCap, desc: 'Research & empirical prose' },
    { name: 'Sports', icon: Trophy, desc: 'Athletics, grit & match play' },
    { name: 'Travel', icon: Plane, desc: 'Exploration & global transit' },
    { name: 'Movies', icon: Film, desc: 'Cinematic arts & criticism' },
    { name: 'Daily Conversation', icon: MessageSquareQuote, desc: 'Casual natural dialogue' },
  ];

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await api.get('/vocabulary/catalog');
        setVocabularies(res.data);
        if (!wordIdParam && res.data.length > 0) {
          setSelectedWordId(res.data[0].id);
        }
      } catch {
        // Ignore
      }
    };
    fetchCatalog();
  }, []);

  const selectedWord = customWord || vocabularies.find(v => v.id === selectedWordId) || vocabularies[0];

  const handleLookupAnyWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchWordInput.trim()) return;
    setIsLookingUp(true);
    try {
      const res = await api.get(`/vocabulary/lookup/${encodeURIComponent(searchWordInput.trim())}`);
      if (res.data && res.data.user_vocab && res.data.user_vocab.vocabulary) {
        const wordObj = res.data.user_vocab.vocabulary;
        setCustomWord(wordObj);
        setSelectedWordId(wordObj.id);
        handleGenerateContext(scenario, wordObj);
        sound.playCorrect();
      }
    } catch {
      // Fallback
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleGenerateContext = async (targetScenario?: string, wordOverride?: Vocabulary) => {
    const targetWord = wordOverride || selectedWord;
    if (!targetWord) return;
    setLoading(true);
    const chosenScenario = targetScenario || scenario;
    try {
      const res = await api.post('/context-switch', {
        vocabulary_id: targetWord.id,
        scenario: chosenScenario
      });
      setContextData(res.data);
      sound.playFlip();
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedWord && !customWord) {
      handleGenerateContext(scenario);
    }
  }, [selectedWordId]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    sound.playCorrect();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 text-slate-100">
      
      {/* Universal Search for ANY Word in Context Switch */}
      <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-secondary-300">
          <Languages className="h-4 w-4 text-accent-400" />
          <span>Switch Context for ANY Word in 8 Domains:</span>
        </div>
        <form onSubmit={handleLookupAnyWord} className="flex gap-1.5 w-full sm:w-auto">
          <input
            type="text"
            value={searchWordInput}
            onChange={(e) => setSearchWordInput(e.target.value)}
            placeholder="Type ANY word (e.g. zenith, serendipity)..."
            className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 px-3 py-2 rounded-xl text-xs flex-1 sm:w-64 focus:border-secondary-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLookingUp || !searchWordInput.trim()}
            className="px-4 py-2 rounded-xl bg-secondary-600 hover:bg-secondary-500 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"
          >
            {isLookingUp ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Explore</span>}
          </button>
        </form>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-400">AI Linguistic Lab</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary-500/20 text-secondary-300 font-bold">8 Domains</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            AI Context Switch
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Dynamically observe how the same vocabulary term functions across distinct professional domains.
          </p>
        </div>

        {/* Word Select */}
        <div className="w-full sm:w-64">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Word</label>
          <select
            value={selectedWordId}
            onChange={(e) => {
              setCustomWord(null);
              setSelectedWordId(parseInt(e.target.value));
            }}
            className="bg-[#0B0F19] text-[#F8FAFC] border border-slate-700 w-full px-3 py-2 rounded-xl text-xs font-bold focus:border-secondary-500 focus:outline-none"
          >
            {vocabularies.map(v => (
              <option key={v.id} value={v.id}>{v.word}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 8 Scenario Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {scenarios.map((s) => {
          const isSelected = scenario === s.name;
          const Icon = s.icon;
          return (
            <button
              key={s.name}
              onClick={() => {
                setScenario(s.name);
                handleGenerateContext(s.name);
              }}
              className={`p-3.5 rounded-2xl text-left border transition-all ${
                isSelected
                  ? 'bg-secondary-600/30 border-secondary-400 text-white shadow-lg shadow-secondary-500/20 ring-1 ring-secondary-400'
                  : 'bg-[#0F172A] border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-[#151E32] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 mb-2 text-secondary-400" />
              <span className="text-xs font-bold block">{s.name}</span>
              <span className="text-[10px] text-slate-400 block truncate">{s.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Generated Context Display Card */}
      <div className="bg-[#0F172A] p-6 sm:p-10 rounded-3xl border border-slate-800 shadow-2xl space-y-6 relative overflow-hidden">
        
        <div className="flex items-center justify-between border-b border-slate-800/90 pb-4">
          <div>
            <span className="text-xs font-bold text-secondary-400 uppercase tracking-wider">{scenario} Context Switch</span>
            <h3 className="text-2xl font-black font-display text-white mt-0.5">
              "{selectedWord?.word}" in {scenario}
            </h3>
          </div>

          <button
            onClick={() => handleGenerateContext(scenario)}
            disabled={loading}
            className="p-2 rounded-xl bg-[#0B0F19] border border-slate-800 hover:bg-slate-800 text-slate-300 transition-colors"
            title="Regenerate Context"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <RefreshCw className="h-8 w-8 text-secondary-400 animate-spin mx-auto" />
            <p className="text-xs text-slate-300">Generating authentic contextual immersion...</p>
          </div>
        ) : contextData ? (
          <div className="space-y-6">
            
            {/* Context Sentence */}
            <div className="p-5 rounded-2xl bg-[#0B0F19] border border-secondary-500/30 space-y-2 relative group">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-secondary-300 uppercase tracking-wider">
                  Domain Context Sentence
                </span>
                <button
                  onClick={() => handleCopy(contextData.context_sentence)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  title="Copy Sentence"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-sm sm:text-base text-slate-100 italic leading-relaxed">
                "{contextData.context_sentence}"
              </p>
            </div>

            {/* Collocations & Nuance Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Collocations */}
              <div className="p-4 rounded-2xl bg-[#0B0F19] border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Natural Collocations</span>
                <div className="flex flex-wrap gap-1.5">
                  {contextData.collocations?.map((col, idx) => (
                    <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-[#0F172A] text-slate-200 border border-slate-700 font-medium">
                      {col}
                    </span>
                  ))}
                </div>
              </div>

              {/* Nuance */}
              <div className="p-4 rounded-2xl bg-[#0B0F19] border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Register & Nuance</span>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  {contextData.nuance_explanation}
                </p>
              </div>

            </div>

            {/* Authentic Dialogue Snippet */}
            {contextData.dialogue_snippet && (
              <div className="p-4 rounded-2xl bg-[#0B0F19] border border-slate-800 space-y-1.5">
                <span className="text-[11px] font-bold text-accent-400 uppercase tracking-wider block">
                  Simulated Real Dialogue
                </span>
                <p className="text-xs sm:text-sm text-slate-200 font-mono">
                  {contextData.dialogue_snippet}
                </p>
              </div>
            )}

          </div>
        ) : null}

      </div>

    </div>
  );
};
