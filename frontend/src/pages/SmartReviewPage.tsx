import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Eye,
  RotateCcw,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  Flame,
  Award,
  Volume2,
  ChevronRight,
  Lightbulb,
  PartyPopper,
  Search,
  Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../lib/api';
import { ReviewTodayResponse, ReviewQueueItem, ReviewResult } from '../types';
import { sound } from '../lib/sound';
import { AudioButton } from '../components/common/AudioButton';
import { getRiskBadgeColor } from '../lib/utils';

export const SmartReviewPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const wordIdParam = searchParams.get('word_id');
  const wordParam = searchParams.get('word');

  const [queueData, setQueueData] = useState<ReviewTodayResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState<boolean | null>(null);
  const [sessionResults, setSessionResults] = useState<ReviewResult[]>([]);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [customSearchWord, setCustomSearchWord] = useState<string>('');
  const [isCustomSearching, setIsCustomSearching] = useState<boolean>(false);

  const navigate = useNavigate();

  const fetchQueue = async (targetWord?: string, targetWordId?: number) => {
    try {
      setLoading(true);
      const params: any = {};
      if (targetWordId) params.word_id = targetWordId;
      else if (targetWord) params.word = targetWord;
      else if (wordIdParam) params.word_id = parseInt(wordIdParam);
      else if (wordParam) params.word = wordParam;

      const res = await api.get('/review/today', { params });
      setQueueData(res.data);
      setCurrentIndex(0);
      setIsRevealed(false);
      setUserAnswer('');
      setSelectedOption(null);
      setIsCorrectFeedback(null);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [wordIdParam, wordParam]);

  const handleCustomWordSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSearchWord.trim()) return;
    setIsCustomSearching(true);
    await fetchQueue(customSearchWord.trim());
    setIsCustomSearching(false);
  };

  const currentCard: ReviewQueueItem | undefined = queueData?.queue[currentIndex];

  const handleOptionSelect = (option: string) => {
    if (isRevealed || !currentCard) return;
    setSelectedOption(option);
    const correct = option === currentCard.correct_answer;
    setIsCorrectFeedback(correct);
    if (correct) {
      sound.playCorrect();
    } else {
      sound.playIncorrect();
    }
    setIsRevealed(true);
  };

  const handleTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRevealed || !currentCard) return;
    const cleanUser = userAnswer.trim().toLowerCase();
    const cleanCorrect = (currentCard.correct_answer || '').trim().toLowerCase();
    const correct = cleanUser === cleanCorrect;
    setIsCorrectFeedback(correct);
    if (correct) {
      sound.playCorrect();
    } else {
      sound.playIncorrect();
    }
    setIsRevealed(true);
  };

  const handleRevealManual = () => {
    sound.playFlip();
    setIsRevealed(true);
  };

  const handleRateCard = async (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!currentCard || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const wasCorrect = isCorrectFeedback !== null ? isCorrectFeedback : rating !== 'again';
      const res = await api.post('/review/submit', {
        vocabulary_id: currentCard.vocabulary_id,
        rating,
        was_correct: wasCorrect,
        question_type: currentCard.question_type
      });

      const result: ReviewResult = res.data;
      setSessionResults(prev => [...prev, result]);

      if (rating === 'easy' || result.is_mastered) {
        sound.playLevelUp();
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
      } else {
        sound.playFlip();
      }

      if (queueData && currentIndex < queueData.queue.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setIsRevealed(false);
        setUserAnswer('');
        setSelectedOption(null);
        setIsCorrectFeedback(null);
      } else {
        setIsCompleted(true);
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
      }
    } catch {
      // Ignore
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-3xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-xl" />
        <div className="h-96 bg-slate-900 rounded-3xl" />
      </div>
    );
  }

  // Session Completed Summary Screen
  if (isCompleted || !currentCard) {
    const totalXP = sessionResults.reduce((acc, r) => acc + r.xp_earned, 0);
    const correctCount = sessionResults.filter(r => r.rating !== 'again').length;

    return (
      <div className="p-4 sm:p-8 max-w-xl mx-auto space-y-6 animate-in zoom-in-95 duration-300 text-slate-100">
        <div className="bg-[#0F172A] p-8 sm:p-10 rounded-3xl border border-primary-500/40 text-center space-y-6 shadow-2xl relative overflow-hidden">
          
          <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-tr from-accent-500 to-amber-300 flex items-center justify-center text-slate-950 shadow-xl shadow-accent-500/30 animate-bounce">
            <Award className="h-8 w-8" />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-400">SM-2 Session Complete</span>
            <h2 className="text-2xl sm:text-3xl font-black font-display text-white">Daily Memory Fortified! ⚡</h2>
            <p className="text-xs text-slate-300">
              Synaptic retention intervals have been recalculated according to the Ebbinghaus decay model.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#0B0F19] border border-slate-800">
              <span className="text-2xl font-black font-display text-white">{correctCount} / {sessionResults.length}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Recalls Retained</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#0B0F19] border border-slate-800">
              <span className="text-2xl font-black font-display text-primary-300">+{totalXP} XP</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Brain XP Acquired</span>
            </div>
          </div>

          {/* Quick practice another word or return to dashboard */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => {
                setIsCompleted(false);
                fetchQueue();
              }}
              className="px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-lg transition-all"
            >
              Practice More Words
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-xl bg-[#0B0F19] border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold text-xs transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((currentIndex + 1) / (queueData?.queue.length || 1)) * 100);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6 text-slate-100">
      
      {/* Top Search & Instant Practice for ANY Word */}
      <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-secondary-300">
          <Sparkles className="h-4 w-4 text-accent-400" />
          <span>Practice ANY Word in Smart Review:</span>
        </div>
        <form onSubmit={handleCustomWordSearch} className="flex gap-1.5 w-full sm:w-auto">
          <input
            type="text"
            value={customSearchWord}
            onChange={(e) => setCustomSearchWord(e.target.value)}
            placeholder="Type ANY word (e.g. zenith, epiphany)..."
            className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 px-3 py-2 rounded-xl text-xs flex-1 sm:w-64 focus:border-secondary-500 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={isCustomSearching || !customSearchWord.trim()}
            className="px-4 py-2 rounded-xl bg-secondary-600 hover:bg-secondary-500 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-md"
          >
            {isCustomSearching ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Practice</span>}
          </button>
        </form>
      </div>

      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-400">SM-2 Spaced Repetition</span>
          <h1 className="text-2xl font-black font-display text-white mt-0.5">Active Recall Room</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs font-mono font-bold text-white">
              {currentIndex + 1} of {queueData?.queue.length}
            </span>
            <span className="text-[10px] text-slate-400 block">Review Queue</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
        <div
          className="bg-gradient-to-r from-primary-500 to-secondary-400 h-full rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Flashcard / Active Recall Interactive Box */}
      <div className="bg-[#0F172A] p-6 sm:p-10 rounded-3xl border border-slate-800 shadow-2xl relative space-y-6">
        
        {/* Why Am I Seeing This Card Header */}
        <div className="flex items-center justify-between border-b border-slate-800/90 pb-4">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${getRiskBadgeColor(currentCard.risk_level)}`}>
              Decay: {Math.round(currentCard.forgetting_risk * 100)}% ({currentCard.risk_level})
            </span>
            <span className="text-xs text-slate-300 font-medium hidden sm:inline">
              • {currentCard.due_reason}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <AudioButton word={currentCard.word} audioUrl={currentCard.audio_url} size="sm" />
          </div>
        </div>

        {/* Prompt Section */}
        <div className="space-y-3">
          <h3 className="text-lg sm:text-xl font-bold font-display text-[#F8FAFC] leading-snug">
            {currentCard.quiz_prompt}
          </h3>
          <span className="text-xs font-mono text-cyan-300 block">
            Category: {currentCard.topic} ({currentCard.difficulty})
          </span>
        </div>

        {/* Question Type: Multiple Choice */}
        {currentCard.question_type === 'multiple_choice' && (
          <div className="space-y-2.5 pt-2">
            {(currentCard.quiz_options || [currentCard.simple_meaning]).map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt === currentCard.correct_answer;

              let btnStyle = "bg-[#0B0F19] border-slate-700 text-slate-100 hover:border-slate-500 hover:bg-slate-800/80";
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
                  className={`w-full p-4 rounded-2xl text-left border text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${btnStyle}`}
                >
                  <span className="text-[#F8FAFC]">{opt}</span>
                  {isRevealed && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />}
                  {isRevealed && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Question Type: Type The Word */}
        {(currentCard.question_type === 'type_word' || currentCard.question_type === 'fill_blank') && !isRevealed && (
          <form onSubmit={handleTypeSubmit} className="space-y-3 pt-2">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your answer here..."
              autoFocus
              className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full px-4 py-3 rounded-2xl text-sm focus:border-primary-500 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!userAnswer.trim()}
              className="w-full py-3 rounded-2xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-lg transition-colors"
            >
              Submit Answer
            </button>
          </form>
        )}

        {/* Reveal Answer Button (if not submitted via multiple choice) */}
        {!isRevealed && currentCard.question_type !== 'multiple_choice' && (
          <button
            onClick={handleRevealManual}
            className="w-full py-3 rounded-2xl bg-[#0B0F19] border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Eye className="h-4 w-4" />
            <span>Show Word & Memory Anchor</span>
          </button>
        )}

        {/* Revealed Content: Meaning & Mnemonic Anchor */}
        {isRevealed && (
          <div className="space-y-4 pt-4 border-t border-slate-800/90 animate-in fade-in duration-300">
            
            {/* Word & Core Meaning Banner */}
            <div className="p-5 rounded-2xl bg-[#0B0F19] border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold font-display text-white">{currentCard.word}</span>
                <span className="text-xs font-mono text-cyan-300">{currentCard.phonetic}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#F8FAFC] font-medium">{currentCard.simple_meaning}</p>
              <p className="text-xs text-slate-300 italic pt-1">"{currentCard.example_sentence}"</p>
            </div>

            {/* Attached AI Mnemonic */}
            {currentCard.active_mnemonic && (
              <div className="p-4 rounded-2xl bg-[#0B0F19] border border-primary-500/30 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-primary-300">
                  <Lightbulb className="h-3.5 w-3.5 text-accent-400" />
                  <span>Memory Hook: {currentCard.active_mnemonic.title}</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {currentCard.active_mnemonic.content}
                </p>
              </div>
            )}

            {/* SM-2 Quality Rating Bar */}
            <div className="pt-3 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block text-center">
                How easily did you recall this word?
              </span>

              <div className="grid grid-cols-4 gap-2">
                
                {/* Again (Lapse) */}
                <button
                  onClick={() => handleRateCard('again')}
                  disabled={isSubmitting}
                  className="p-3 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 transition-all text-center group"
                >
                  <span className="text-xs font-bold block">Again</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">&lt; 1 day</span>
                </button>

                {/* Hard */}
                <button
                  onClick={() => handleRateCard('hard')}
                  disabled={isSubmitting}
                  className="p-3 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 transition-all text-center group"
                >
                  <span className="text-xs font-bold block">Hard</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">1 - 2 days</span>
                </button>

                {/* Good */}
                <button
                  onClick={() => handleRateCard('good')}
                  disabled={isSubmitting}
                  className="p-3 rounded-2xl bg-primary-500/15 hover:bg-primary-500/25 border border-primary-500/40 text-primary-300 transition-all text-center group"
                >
                  <span className="text-xs font-bold block">Good</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">3 - 5 days</span>
                </button>

                {/* Easy */}
                <button
                  onClick={() => handleRateCard('easy')}
                  disabled={isSubmitting}
                  className="p-3 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 transition-all text-center group"
                >
                  <span className="text-xs font-bold block">Easy</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">7+ days</span>
                </button>

              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
