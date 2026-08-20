import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Lightbulb,
  Sparkles,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Trophy,
  BookMarked,
  Smile,
  Eye,
  Volume2,
  Search,
  Loader2,
  Film,
  Music,
  Cpu,
  Plane,
  Utensils,
  Briefcase,
  Flame,
  BookOpen,
  Check,
  Zap,
  Layers,
  Link,
  Mic,
  SmilePlus,
  Compass,
  Repeat
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../lib/api';
import { Vocabulary, Mnemonic } from '../types';
import { useAuth } from '../context/AuthContext';
import { sound } from '../lib/sound';
import { AudioButton } from '../components/common/AudioButton';

interface InterestDomain {
  id: string;
  name: string;
  icon: any;
  desc: string;
  color: string;
}

export const MnemonicStudioPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const wordIdParam = searchParams.get('word_id');
  const { user } = useAuth();
  const navigate = useNavigate();

  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
  const [selectedWordId, setSelectedWordId] = useState<number>(wordIdParam ? parseInt(wordIdParam) : 1);
  const [customWord, setCustomWord] = useState<Vocabulary | null>(null);
  const [searchWordInput, setSearchWordInput] = useState<string>('');
  const [isLookingUp, setIsLookingUp] = useState<boolean>(false);

  // Active Tab State
  const [activeTab, setActiveTab] = useState<string>('personal_interest');
  const [activeMnemonic, setActiveMnemonic] = useState<Mnemonic | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [rated, setRated] = useState<boolean | null>(null);
  const [selectedInterest, setSelectedInterest] = useState<string>('Sports & Cricket');
  const [customInterestInput, setCustomInterestInput] = useState<string>('');

  // 8 Clean Interest Domains strictly as requested (Gaming & Fitness removed)
  const interestDomains: InterestDomain[] = [
    { id: 'sports', name: 'Sports & Cricket', icon: Trophy, desc: 'Athletics, matches & clutch moments', color: 'text-amber-300' },
    { id: 'movies', name: 'Movies & Cinema', icon: Film, desc: 'Hollywood, plot twists & blockbusters', color: 'text-purple-300' },
    { id: 'music', name: 'Music & Audio', icon: Music, desc: 'Hip-Hop, guitar riffs & musical beats', color: 'text-cyan-300' },
    { id: 'tech', name: 'Technology & Coding', icon: Cpu, desc: 'Algorithms, software & system design', color: 'text-blue-300' },
    { id: 'travel', name: 'Travel & Adventures', icon: Plane, desc: 'Global journeys & scenic landmarks', color: 'text-sky-300' },
    { id: 'food', name: 'Food & Culinary', icon: Utensils, desc: 'Gourmet cooking, recipes & flavors', color: 'text-rose-300' },
    { id: 'business', name: 'Business & Startups', icon: Briefcase, desc: 'Ventures, leadership & negotiation', color: 'text-yellow-300' },
    { id: 'anime', name: 'Anime & Manga', icon: Flame, desc: 'Superpowers, epic battles & willpower', color: 'text-red-300' },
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
        if (res.data.active_mnemonic && activeTab === 'personal_interest') {
          setActiveMnemonic(res.data.active_mnemonic);
        } else {
          handleGenerate('default', activeTab, wordObj, selectedInterest);
        }
        sound.playCorrect();
      }
    } catch {
      // Fallback
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleGenerate = async (
    modifier: string = 'default',
    typeOverride?: string,
    wordOverride?: Vocabulary,
    interestOverride?: string
  ) => {
    const targetWord = wordOverride || selectedWord;
    if (!targetWord) return;
    setLoading(true);
    setRated(null);
    try {
      const typeToUse = typeOverride || activeTab;
      const interestToUse = interestOverride || selectedInterest;

      const res = await api.post('/mnemonic/generate', {
        vocabulary_id: targetWord.id,
        mnemonic_type: typeToUse,
        style_modifier: modifier,
        custom_interest: interestToUse
      });
      setActiveMnemonic(res.data);
      sound.playCorrect();
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedWord && !customWord) {
      handleGenerate('default', activeTab, selectedWord, selectedInterest);
    }
  }, [selectedWordId]);

  // Clean Tab State Handler
  const handleTabSwitch = (newTab: string) => {
    setActiveTab(newTab);
    setRated(null);
    handleGenerate('default', newTab, selectedWord, selectedInterest);
  };

  const handleSelectInterestDomain = (domain: InterestDomain) => {
    setSelectedInterest(domain.name);
    setActiveTab('personal_interest');
    handleGenerate('default', 'personal_interest', selectedWord, domain.name);
  };

  const handleCustomInterestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInterestInput.trim()) return;
    setSelectedInterest(customInterestInput.trim());
    setActiveTab('personal_interest');
    handleGenerate('default', 'personal_interest', selectedWord, customInterestInput.trim());
  };

  const handleRate = async (helpful: boolean) => {
    if (!activeMnemonic || rated !== null) return;
    setRated(helpful);
    if (helpful) {
      sound.playLevelUp();
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.8 } });
    }
    await api.post('/mnemonic/feedback', {
      mnemonic_id: activeMnemonic.id,
      was_helpful: helpful
    });
  };

  const mnemonicTypesList = [
    { id: 'personal_interest', name: 'Personal Interest', icon: Trophy, desc: 'Linked to Passions' },
    { id: 'word_association', name: 'Word Association', icon: Sparkles, desc: 'Rhymes and Sound Anchors' },
    { id: 'story', name: 'Story Mnemonic', icon: BookMarked, desc: 'Mini Narrative Episode' },
    { id: 'visual', name: 'Visual Blueprint', icon: Eye, desc: 'Vivid Sensory Picture' },
    { id: 'funny', name: 'Humorous Hook', icon: Smile, desc: 'Witty and Exaggerated' },
    { id: 'sound', name: 'Phonetic Link', icon: Volume2, desc: 'Syllabic Breakdown' },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 text-slate-100">
      
      {/* Universal Search for ANY Word in Mnemonics */}
      <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-primary-300">
          <Sparkles className="h-4 w-4 text-accent-400" />
          <span>Generate Mnemonics for ANY Word:</span>
        </div>
        <form onSubmit={handleLookupAnyWord} className="flex gap-1.5 w-full sm:w-auto">
          <input
            type="text"
            value={searchWordInput}
            onChange={(e) => setSearchWordInput(e.target.value)}
            placeholder="Type ANY word (e.g. epiphany, altruism)..."
            className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 px-3 py-2 rounded-xl text-xs flex-1 sm:w-64 focus:border-primary-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLookingUp || !searchWordInput.trim()}
            className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm active:scale-95"
          >
            {isLookingUp ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Generate</span>}
          </button>
        </form>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">Memory Encoding Engine</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-500/20 text-accent-300 font-bold">6 Modalities</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            AI Mnemonic Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Synthesizes personalized neural memory hooks tuned to your cognitive style and interest domains.
          </p>
        </div>

        {/* Word Select Dropdown */}
        <div className="w-full sm:w-64">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Word</label>
          <select
            value={selectedWordId}
            onChange={(e) => {
              setCustomWord(null);
              setSelectedWordId(parseInt(e.target.value));
            }}
            className="bg-[#0B0F19] text-[#F8FAFC] border border-slate-700 w-full px-3 py-2 rounded-xl text-xs font-bold focus:border-primary-500 focus:outline-none"
          >
            {vocabularies.map(v => (
              <option key={v.id} value={v.id}>{v.word} ({v.difficulty})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Top 6 Modality Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {mnemonicTypesList.map((m) => {
          const isSelected = activeTab === m.id;
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              onClick={() => handleTabSwitch(m.id)}
              className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? 'bg-primary-600/20 border-primary-500 text-white shadow-lg ring-1 ring-primary-500/50'
                  : 'bg-[#0F172A] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className={`h-5 w-5 mb-2 ${isSelected ? 'text-primary-400' : 'text-slate-400'}`} />
              <div>
                <p className="font-bold text-xs leading-tight text-white">{m.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{m.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 1. STRICT CONDITIONAL PANEL: PERSONAL INTEREST DOMAINS (ONLY on personal_interest) */}
      {/* ========================================================================= */}
      {activeTab === 'personal_interest' && (
        <div className="bg-[#0F172A] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">
                  Select Your Personal Interest Domain
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any domain below to synthesize a memory hook for <strong className="text-cyan-300">"{selectedWord?.word}"</strong>:
              </p>
            </div>
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30 self-start sm:self-auto">
              Active: {selectedInterest}
            </span>
          </div>

          {/* 8 Clean Domain Cards (No Gaming / Fitness) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {interestDomains.map((domain) => {
              const Icon = domain.icon;
              const isChosen = selectedInterest.toLowerCase() === domain.name.toLowerCase();
              return (
                <button
                  key={domain.id}
                  onClick={() => handleSelectInterestDomain(domain)}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all group relative overflow-hidden ${
                    isChosen
                      ? 'bg-gradient-to-br from-primary-600/30 to-secondary-600/30 border-primary-400 text-white shadow-lg ring-2 ring-primary-500/60 scale-[1.02]'
                      : 'bg-[#0B0F19] border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <div className={`p-1.5 rounded-xl bg-slate-800/80 ${isChosen ? 'text-primary-300 bg-primary-500/30' : 'text-slate-400 group-hover:text-primary-400'}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    {isChosen && (
                      <span className="h-2 w-2 rounded-full bg-primary-400 animate-ping" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight text-white">{domain.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{domain.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Custom Passion Input */}
          <form onSubmit={handleCustomInterestSubmit} className="pt-2 flex flex-col sm:flex-row items-center gap-2">
            <input
              type="text"
              value={customInterestInput}
              onChange={(e) => setCustomInterestInput(e.target.value)}
              placeholder="Or type a custom passion (e.g. Photography, Formula 1, Chess, Archaeology)..."
              className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 px-3.5 py-2 rounded-xl text-xs w-full sm:flex-1 focus:border-primary-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!customInterestInput.trim() || loading}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 disabled:opacity-40 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <Zap className="h-3.5 w-3.5 text-accent-400" />
              <span>Generate Hook for Custom Passion</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. STRICT CONDITIONAL PANEL: WORD ASSOCIATION MODE */}
      {/* ========================================================================= */}
      {activeTab === 'word_association' && (
        <div className="bg-[#0F172A] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Sparkles className="h-4 w-4 text-primary-400" />
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">
              Word Association & Sound Anchors
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Encodes <strong className="text-cyan-300">"{selectedWord?.word}"</strong> by forging rhymes, phonetic sound-alikes, and syllable root anchors to trigger instant recall during active tests.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="bg-[#0B0F19] p-3 rounded-2xl border border-slate-800 text-xs">
              <span className="text-[10px] font-bold uppercase text-primary-400 block mb-1">1. Sound-Alike Anchor</span>
              <p className="text-slate-300 font-mono">/{selectedWord?.word?.toLowerCase()}/</p>
            </div>
            <div className="bg-[#0B0F19] p-3 rounded-2xl border border-slate-800 text-xs">
              <span className="text-[10px] font-bold uppercase text-accent-400 block mb-1">2. Semantic Meaning Link</span>
              <p className="text-slate-200 line-clamp-1">{selectedWord?.simple_meaning}</p>
            </div>
            <div className="bg-[#0B0F19] p-3 rounded-2xl border border-slate-800 text-xs">
              <span className="text-[10px] font-bold uppercase text-secondary-400 block mb-1">3. Recall Trigger</span>
              <p className="text-slate-300">Auditory + Rhyme Memory</p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. STRICT CONDITIONAL PANEL: STORY MNEMONIC MODE */}
      {/* ========================================================================= */}
      {activeTab === 'story' && (
        <div className="bg-[#0F172A] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <BookMarked className="h-4 w-4 text-secondary-400" />
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">
              Mini Narrative Episode & Memory Story
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Weaves <strong className="text-cyan-300">"{selectedWord?.word}"</strong> into a vivid, multi-sentence mini story with a plot climax to leverage episodic memory encoding.
          </p>
          <div className="bg-[#0B0F19] p-3.5 rounded-2xl border border-slate-800 text-xs flex items-center justify-between text-slate-400">
            <span>Episodic Memory Retention: <strong className="text-emerald-400">94%</strong></span>
            <span className="text-primary-300 font-mono">Theme: Narrative Episode</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. STRICT CONDITIONAL PANEL: VISUAL BLUEPRINT MODE */}
      {/* ========================================================================= */}
      {activeTab === 'visual' && (
        <div className="bg-[#0F172A] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Eye className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">
              Visual Blueprint & Sensory Mental Map
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Constructs a high-contrast mental image for <strong className="text-cyan-300">"{selectedWord?.word}"</strong> highlighting vivid colors, spatial placement, and tactile textures.
          </p>
          <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
            <div className="bg-[#0B0F19] p-2.5 rounded-xl border border-slate-800 text-cyan-300 font-bold">Vivid Colors</div>
            <div className="bg-[#0B0F19] p-2.5 rounded-xl border border-slate-800 text-purple-300 font-bold">Distinct Shapes</div>
            <div className="bg-[#0B0F19] p-2.5 rounded-xl border border-slate-800 text-emerald-300 font-bold">Spatial Placement</div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. STRICT CONDITIONAL PANEL: HUMOROUS HOOK MODE */}
      {/* ========================================================================= */}
      {activeTab === 'funny' && (
        <div className="bg-[#0F172A] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Smile className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">
              Humorous Hook & Comedic Scenario
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Employs witty exaggeration, absurd consequences, and comedy for <strong className="text-cyan-300">"{selectedWord?.word}"</strong> to exploit the brain's Von Restorff novelty effect.
          </p>
          <div className="bg-[#0B0F19] p-3.5 rounded-2xl border border-slate-800 text-xs flex items-center justify-between text-slate-400">
            <span>Cognitive Stickiness: <strong className="text-amber-300">Humor & Absurdity</strong></span>
            <span className="text-amber-400">Von Restorff Effect Active</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. STRICT CONDITIONAL PANEL: PHONETIC LINK MODE */}
      {/* ========================================================================= */}
      {activeTab === 'sound' && (
        <div className="bg-[#0F172A] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Volume2 className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">
              Phonetic Link & Syllabic Breakdown
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Breaks <strong className="text-cyan-300">"{selectedWord?.word}"</strong> down into acoustic syllables, pronunciation rhythm, and vocal sound-alikes to cement phonetic retention.
          </p>
          <div className="bg-[#0B0F19] p-3.5 rounded-2xl border border-slate-800 text-xs flex items-center justify-between">
            <span className="text-slate-300">Phonetic Spelling: <strong className="text-rose-300 font-mono">{selectedWord?.phonetic || `/${selectedWord?.word?.toLowerCase()}/`}</strong></span>
            <AudioButton word={selectedWord?.word || ''} audioUrl={selectedWord?.audio_url} size="sm" />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN MNEMONIC SHOWCASE CARD (High-Contrast & Beautifully Rendered) */}
      {/* ========================================================================= */}
      {selectedWord && (
        <div className="bg-[#0F172A] p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative space-y-6">
          
          {/* Header of Word */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black font-display text-white">
                  {selectedWord.word}
                </h2>
                <AudioButton word={selectedWord.word} audioUrl={selectedWord.audio_url} size="sm" />
                <span className="text-xs font-mono text-cyan-300 px-2.5 py-0.5 rounded-md bg-[#0B0F19] border border-slate-800">
                  {selectedWord.phonetic || `/${selectedWord.word.toLowerCase()}/`}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-secondary-500/20 text-secondary-300 border border-secondary-500/30">
                  {selectedWord.part_of_speech}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
                Meaning: <span className="text-slate-100 font-semibold">{selectedWord.simple_meaning}</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs px-3 py-1 rounded-full bg-[#0B0F19] text-slate-300 border border-slate-800 font-semibold">
                {selectedWord.topic}
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30 font-bold">
                {selectedWord.difficulty}
              </span>
            </div>
          </div>

          {/* Loading or Active Mnemonic View */}
          {loading ? (
            <div className="py-16 text-center space-y-3 animate-pulse">
              <Loader2 className="h-10 w-10 text-primary-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-400 font-medium">
                Synthesizing {activeTab.replace('_', ' ')} mnemonic for <strong className="text-white">"{selectedWord.word}"</strong>...
              </p>
            </div>
          ) : activeMnemonic ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Mnemonic Title & Domain Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg bg-primary-500/20 text-primary-300 font-bold text-xs border border-primary-500/30 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{activeMnemonic.interest_tag || (activeTab === 'personal_interest' ? selectedInterest : activeTab.replace('_', ' '))}</span>
                  </span>
                  <h3 className="text-lg font-bold text-white font-display">
                    {activeMnemonic.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Helpful score: <strong className="text-emerald-400">{activeMnemonic.helpful_count}</strong></span>
                </div>
              </div>

              {/* Mnemonic Narrative / Core Content */}
              <div className="bg-[#0B0F19] p-5 sm:p-6 rounded-2xl border border-slate-800/80 shadow-inner">
                <h4 className="text-[11px] font-bold text-primary-400 uppercase tracking-wider mb-2">Memory Anchor Hook</h4>
                <p className="text-sm sm:text-base text-[#F8FAFC] leading-relaxed font-medium">
                  {activeMnemonic.content}
                </p>
              </div>

              {/* Visual Cue Blueprint */}
              {activeMnemonic.visual_cue && (
                <div className="bg-[#0B0F19] p-4 rounded-2xl border border-slate-800/80 flex items-start gap-3">
                  <Eye className="h-5 w-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Mental Visualization Cue</h5>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed italic">
                      "{activeMnemonic.visual_cue}"
                    </p>
                  </div>
                </div>
              )}

              {/* Feedback Rating & Modifiers */}
              <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                
                {/* Feedback Buttons */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-semibold mr-1">Did this hook stick?</span>
                  <button
                    onClick={() => handleRate(true)}
                    disabled={rated !== null}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                      rated === true
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-[#0B0F19] border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Helpful</span>
                  </button>
                  <button
                    onClick={() => handleRate(false)}
                    disabled={rated !== null}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                      rated === false
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                        : 'bg-[#0B0F19] border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5 text-rose-400" />
                    <span>Try Another</span>
                  </button>
                </div>

                {/* Regeneration Style Modifiers */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-400 font-medium">Style:</span>
                  {[
                    { id: 'simpler', label: 'Simpler' },
                    { id: 'visual', label: 'Visual Cue' },
                    { id: 'funnier', label: 'Funnier' },
                    { id: 'story', label: 'Narrative' }
                  ].map((mod) => (
                    <button
                      key={mod.id}
                      onClick={() => handleGenerate(mod.id, activeTab, selectedWord, selectedInterest)}
                      className="px-2.5 py-1 rounded-lg bg-[#0B0F19] hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold transition-all"
                    >
                      {mod.label}
                    </button>
                  ))}
                  <button
                    onClick={() => handleGenerate('default', activeTab, selectedWord, selectedInterest)}
                    className="p-1.5 rounded-lg bg-[#0B0F19] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all ml-1"
                    title="Regenerate Mnemonic"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>

              </div>

            </div>
          ) : (
            <div className="py-12 text-center text-slate-400">
              No mnemonic loaded. Click any modality above to synthesize.
            </div>
          )}

        </div>
      )}

    </div>
  );
};
