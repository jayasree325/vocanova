import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Sparkles,
  RotateCcw,
  BookOpen,
  Volume2,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ArrowRight,
  Flame,
  Award,
  Layers,
  ChevronRight,
  Lightbulb,
  BookMarked,
  Copy,
  Check,
  Play,
  Search,
  Loader2,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../lib/api';
import { DailyRecapResponse, DayRecapGroup, WordRecapItem, RecapQuizItem, RecapStoryResponse } from '../types';
import { AudioButton } from '../components/common/AudioButton';
import { sound } from '../lib/sound';
import { getRiskBadgeColor, getStatusBadgeColor } from '../lib/utils';

export const DailyRecapPage: React.FC = () => {
  const [recapData, setRecapData] = useState<DailyRecapResponse | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Quick Revision Modal State
  const [isRevisionOpen, setIsRevisionOpen] = useState<boolean>(false);
  const [quizItems, setQuizItems] = useState<RecapQuizItem[]>([]);
  const [currentQuizIdx, setCurrentQuizIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [loadingQuiz, setLoadingQuiz] = useState<boolean>(false);

  // AI Story State
  const [storyData, setStoryData] = useState<RecapStoryResponse | null>(null);
  const [loadingStory, setLoadingStory] = useState<boolean>(false);
  const [copiedStory, setCopiedStory] = useState<boolean>(false);

  const navigate = useNavigate();

  const fetchRecap = async () => {
    try {
      setLoading(true);
      const res = await api.get('/daily-recap');
      setRecapData(res.data);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecap();
  }, []);

  const selectedDay: DayRecapGroup | undefined = recapData?.days[selectedDayIndex];

  // Start Quick Revision Quiz for selected day
  const handleStartRevision = async () => {
    setLoadingQuiz(true);
    setIsRevisionOpen(true);
    setQuizCompleted(false);
    setCurrentQuizIdx(0);
    setQuizScore(0);
    setSelectedOption(null);
    setIsRevealed(false);

    try {
      const res = await api.get(`/daily-recap/quiz/${selectedDayIndex}`);
      setQuizItems(res.data);
      sound.playFlip();
    } catch {
      // Fallback
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (isRevealed || !quizItems[currentQuizIdx]) return;
    setSelectedOption(option);
    const isCorrect = option === quizItems[currentQuizIdx].correct_answer;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      sound.playCorrect();
    } else {
      sound.playIncorrect();
    }
    setIsRevealed(true);
  };

  const handleNextQuestion = () => {
    if (currentQuizIdx < quizItems.length - 1) {
      setCurrentQuizIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsRevealed(false);
      sound.playFlip();
    } else {
      setQuizCompleted(true);
      sound.playLevelUp();
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  // Generate AI Episodic Recap Story
  const handleGenerateStory = async () => {
    setLoadingStory(true);
    try {
      const res = await api.post('/daily-recap/generate-story', {
        day_index: selectedDayIndex
      });
      setStoryData(res.data);
      sound.playCorrect();
    } catch {
      // Ignore
    } finally {
      setLoadingStory(false);
    }
  };

  const handleCopyStory = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStory(true);
    sound.playCorrect();
    setTimeout(() => setCopiedStory(false), 2000);
  };

  const filteredWords = (selectedDay?.words || []).filter(w => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return w.word.toLowerCase().includes(q) || w.simple_meaning.toLowerCase().includes(q) || w.topic.toLowerCase().includes(q);
  });

  if (loading || !recapData) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-slate-800 rounded-2xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-slate-900 rounded-2xl" />
          ))}
        </div>
        <div className="h-96 bg-slate-900 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">Memory Retention Ledger</span>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-primary-500/20 text-primary-300 font-bold border border-primary-500/30">
              Daily Consolidation
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            Daily Recap & Previous Days Revision
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Review, consolidate, and rapidly test the vocabulary words you learned on previous days.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleStartRevision}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-bold text-xs shadow-lg shadow-primary-600/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <Sparkles className="h-4 w-4 text-accent-400" />
            <span>⚡ Revise {selectedDay?.label.split(' ')[0]}'s Words</span>
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Words */}
        <div className="bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Learned</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-white">{recapData.summary.total_words_learned}</span>
            <span className="text-xs text-slate-400">words</span>
          </div>
          <span className="text-[10px] text-primary-300 block mt-1">Stored in Lexicon</span>
        </div>

        {/* Days Active */}
        <div className="bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Learning History</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-cyan-300">{recapData.summary.total_days_active}</span>
            <span className="text-xs text-slate-400">days active</span>
          </div>
          <span className="text-[10px] text-cyan-400 block mt-1">Multi-day retention</span>
        </div>

        {/* Current Streak */}
        <div className="bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Streak</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-amber-400">{recapData.summary.current_streak}</span>
            <span className="text-xs text-slate-400">days</span>
          </div>
          <span className="text-[10px] text-amber-300 block mt-1">Unbroken chain 🔥</span>
        </div>

        {/* Mastered Words */}
        <div className="bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Mastered</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-emerald-400">{recapData.summary.total_mastered}</span>
            <span className="text-xs text-slate-400">Level 5</span>
          </div>
          <span className="text-[10px] text-emerald-300 block mt-1">Permanent memory</span>
        </div>

      </div>

      {/* Day Timeline Selector Tabs */}
      <div className="bg-[#0F172A] p-4 rounded-3xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-primary-400" />
            <span>Select Learning Day to Revise</span>
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {recapData.days.length} Days Tracked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {recapData.days.map((day) => {
            const isSelected = selectedDayIndex === day.day_index;
            return (
              <button
                key={day.day_index}
                onClick={() => {
                  setSelectedDayIndex(day.day_index);
                  sound.playFlip();
                }}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  isSelected
                    ? 'bg-primary-600/30 border-primary-400 text-white shadow-lg shadow-primary-500/20 ring-1 ring-primary-400'
                    : 'bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 hover:bg-[#151E32]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold block truncate text-white">{day.label.split(' ')[0]}</span>
                  <span className="text-[10px] font-mono text-cyan-300">{day.words_count}w</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-0.5 truncate">{day.date}</span>
                <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-400">
                  <span>{day.retention_rate}% recall</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Header & Action Bar */}
      {selectedDay && (
        <div className="bg-[#0F172A] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/90 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-400">
                {selectedDay.formatted_date}
              </span>
              <h2 className="text-xl sm:text-2xl font-black font-display text-white mt-0.5">
                Words Learned on {selectedDay.label}
              </h2>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleGenerateStory}
                disabled={loadingStory}
                className="px-3.5 py-2 rounded-xl bg-[#0B0F19] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                {loadingStory ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookMarked className="h-3.5 w-3.5 text-amber-400" />}
                <span>AI Recap Story</span>
              </button>

              <button
                onClick={handleStartRevision}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md"
              >
                <Play className="h-3.5 w-3.5 fill-white" />
                <span>Revise All ({selectedDay.words.length} Words)</span>
              </button>
            </div>
          </div>

          {/* Search filter within day */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search within this day's vocabulary..."
                className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full pl-10 pr-4 py-2 rounded-xl text-xs focus:border-primary-500 focus:outline-none"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-2 rounded-xl bg-[#0B0F19] border border-slate-700 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* AI Generated Recap Story Box if generated */}
          {storyData && (
            <div className="p-5 rounded-2xl bg-[#0B0F19] border border-indigo-500/40 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <Sparkles className="h-4 w-4 text-accent-400" />
                  <span>{storyData.story_title}</span>
                </div>
                <button
                  onClick={() => handleCopyStory(storyData.story_text)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  title="Copy Story"
                >
                  {copiedStory ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed italic">
                "{storyData.story_text}"
              </p>

              <div className="text-[11px] text-indigo-300 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-accent-400" />
                <span>{storyData.moral_hook}</span>
              </div>
            </div>
          )}

          {/* List of Words */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {filteredWords.map((item) => (
              <div
                key={item.vocabulary_id}
                className="bg-[#0B0F19] p-5 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-bold font-display text-white">{item.word}</h3>
                        <AudioButton word={item.word} audioUrl={item.audio_url} size="sm" />
                        <span className="text-[11px] font-mono text-cyan-300">{item.phonetic}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/30">
                          {item.part_of_speech}
                        </span>
                        <span className="text-[10px] text-slate-400">{item.topic}</span>
                      </div>
                    </div>

                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${getStatusBadgeColor(item.status)}`}>
                      {item.status}
                    </span>
                  </div>

                  {/* Meaning */}
                  <p className="text-xs text-[#F8FAFC] font-medium leading-relaxed">
                    {item.simple_meaning}
                  </p>

                  {/* Example Sentence */}
                  <p className="text-xs text-slate-300 italic bg-[#0F172A] p-2.5 rounded-xl border border-slate-800">
                    "{item.example_sentence}"
                  </p>

                  {/* AI Mnemonic preview */}
                  {item.mnemonic_content && (
                    <div className="text-[11px] text-slate-300 flex items-start gap-1.5 p-2 rounded-xl bg-primary-950/20 border border-primary-500/20">
                      <Lightbulb className="h-3.5 w-3.5 text-accent-400 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2"><strong>Anchor:</strong> {item.mnemonic_content}</span>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${getRiskBadgeColor(item.forgetting_risk >= 0.65 ? 'HIGH' : 'LOW')}`}>
                    Decay Risk: {Math.round(item.forgetting_risk * 100)}%
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/review?word_id=${item.vocabulary_id}`)}
                      className="px-2.5 py-1 rounded-lg bg-primary-600/30 hover:bg-primary-600 text-white text-[11px] font-bold border border-primary-500/40 transition-colors"
                    >
                      Practice
                    </button>
                    <button
                      onClick={() => navigate(`/vocabulary/${item.vocabulary_id}`)}
                      className="px-2.5 py-1 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-slate-300 text-[11px] font-medium border border-slate-800 transition-colors"
                    >
                      Details →
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* Quick Revision Modal Screen */}
      {isRevisionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0F172A] w-full max-w-xl p-6 sm:p-8 rounded-3xl border border-primary-500/40 space-y-6 shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Daily Recap Revision: {selectedDay?.label}
                </span>
              </div>
              <button
                onClick={() => setIsRevisionOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingQuiz ? (
              <div className="py-16 text-center space-y-3">
                <Loader2 className="h-8 w-8 text-primary-400 animate-spin mx-auto" />
                <p className="text-xs text-slate-300">Assembling rapid recall challenges for this day...</p>
              </div>
            ) : quizCompleted ? (
              <div className="text-center py-6 space-y-5">
                <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-tr from-accent-500 to-amber-300 flex items-center justify-center text-slate-950 shadow-xl shadow-accent-500/30">
                  <Award className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black font-display text-white">Daily Recap Completed! ⚡</h3>
                  <p className="text-xs text-slate-300">
                    You scored <strong className="text-emerald-400 font-bold">{quizScore} / {quizItems.length}</strong> on words from {selectedDay?.label}.
                  </p>
                </div>
                <button
                  onClick={() => setIsRevisionOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-lg transition-all"
                >
                  Done
                </button>
              </div>
            ) : quizItems[currentQuizIdx] ? (
              <div className="space-y-5">
                
                {/* Progress bar */}
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>Question {currentQuizIdx + 1} of {quizItems.length}</span>
                  <span className="text-emerald-400 font-bold">Score: {quizScore}</span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-primary-500 to-secondary-400 h-full rounded-full transition-all"
                    style={{ width: `${((currentQuizIdx + 1) / quizItems.length) * 100}%` }}
                  />
                </div>

                {/* Question */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-2xl font-black font-display text-white">
                      {quizItems[currentQuizIdx].word}
                    </h3>
                    <AudioButton word={quizItems[currentQuizIdx].word} audioUrl={quizItems[currentQuizIdx].audio_url} size="sm" />
                  </div>
                  <p className="text-xs text-slate-300 font-medium">
                    {quizItems[currentQuizIdx].quiz_prompt}
                  </p>
                </div>

                {/* Options */}
                <div className="space-y-2 pt-1">
                  {quizItems[currentQuizIdx].quiz_options.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isCorrect = opt === quizItems[currentQuizIdx].correct_answer;

                    let btnStyle = "bg-[#0B0F19] border-slate-700 text-slate-100 hover:bg-slate-800";
                    if (isRevealed) {
                      if (isCorrect) {
                        btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold";
                      } else if (isSelected && !isCorrect) {
                        btnStyle = "bg-rose-500/20 border-rose-500 text-rose-300";
                      } else {
                        btnStyle = "opacity-40 border-slate-800 bg-slate-950";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleOptionSelect(opt)}
                        disabled={isRevealed}
                        className={`w-full p-3.5 rounded-2xl text-left border text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${btnStyle}`}
                      >
                        <span className="text-[#F8FAFC]">{opt}</span>
                        {isRevealed && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />}
                        {isRevealed && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Next button */}
                {isRevealed && (
                  <div className="pt-2 flex justify-end animate-in fade-in">
                    <button
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
                    >
                      <span>{currentQuizIdx === quizItems.length - 1 ? 'Finish Revision' : 'Next Word'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

              </div>
            ) : null}

          </div>
        </div>
      )}

    </div>
  );
};
