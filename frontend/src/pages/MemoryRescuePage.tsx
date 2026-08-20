import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Languages,
  HelpCircle,
  Star,
  ArrowRight,
  RotateCcw,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../lib/api';
import { RescueStartResponse } from '../types';
import { sound } from '../lib/sound';
import { AudioButton } from '../components/common/AudioButton';

export const MemoryRescuePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const vocabId = parseInt(id || '1');
  const navigate = useNavigate();

  const [rescueData, setRescueData] = useState<RescueStartResponse | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [quizAnswerIdx, setQuizAnswerIdx] = useState<number | null>(null);
  const [quizPassed, setQuizPassed] = useState<boolean | null>(null);
  const [confidence, setConfidence] = useState<number>(4);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [completionResult, setCompletionResult] = useState<any>(null);

  useEffect(() => {
    const fetchRescue = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/memory-rescue/start/${vocabId}`);
        setRescueData(res.data);
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchRescue();
  }, [vocabId]);

  const handleQuizSelect = (idx: number) => {
    if (!rescueData) return;
    setQuizAnswerIdx(idx);
    const passed = idx === rescueData.mini_quiz.correct_index;
    setQuizPassed(passed);
    if (passed) {
      sound.playCorrect();
    } else {
      sound.playIncorrect();
    }
  };

  const handleCompleteRescue = async () => {
    setSaving(true);
    try {
      const res = await api.post('/memory-rescue/complete', {
        vocabulary_id: vocabId,
        confidence_rating: confidence,
        quiz_passed: quizPassed !== false
      });
      setCompletionResult(res.data);
      sound.playLevelUp();
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !rescueData) {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-800 rounded-xl" />
        <div className="h-96 bg-slate-800/60 rounded-3xl" />
      </div>
    );
  }

  // Final Completion Summary Card
  if (completionResult) {
    return (
      <div className="p-4 sm:p-8 max-w-xl mx-auto space-y-6 animate-in zoom-in-95 duration-300">
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-emerald-500/40 text-center space-y-6 shadow-2xl">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-xl shadow-emerald-500/30 animate-bounce">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Synaptic Link Restored</span>
            <h2 className="text-2xl sm:text-3xl font-black font-display text-white">Memory Rescued! 🛡️</h2>
            <p className="text-xs text-slate-300">
              {completionResult.message}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <span className="text-xl font-black font-display text-emerald-400">
                {Math.round((completionResult.forgetting_risk || 0.2) * 100)}%
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">New Risk Index</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <span className="text-xl font-black font-display text-primary-300">
                +{completionResult.xp_earned} XP
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Reward Earned</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-lg transition-all"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate('/radar')}
              className="px-6 py-3 rounded-xl glass-card hover:bg-slate-800 text-slate-200 font-bold text-xs transition-all"
            >
              Forgetting Radar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, label: "Core Stem Breakdown" },
    { num: 2, label: "Fresh AI Mnemonic" },
    { num: 3, label: "Real-World Context" },
    { num: 4, label: "Active Recall Prompt" },
    { num: 5, label: "Interactive Mini-Quiz" },
    { num: 6, label: "Confidence Rating" },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Signature Feature</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold">Protocol #7</span>
          </div>
          <h1 className="text-2xl font-black font-display text-white mt-0.5">
            Memory Rescue: {rescueData.word}
          </h1>
        </div>

        <span className="text-xs font-mono text-slate-400 font-semibold">
          Step {currentStep} of 6
        </span>
      </div>

      {/* 6 Step Progress Indicators */}
      <div className="grid grid-cols-6 gap-1.5">
        {stepsMeta.map((s) => (
          <div
            key={s.num}
            className={`h-2 rounded-full transition-all duration-300 ${
              currentStep >= s.num
                ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                : 'bg-slate-800'
            }`}
          />
        ))}
      </div>

      {/* Step Content Container */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-rose-500/30 shadow-2xl space-y-6 relative overflow-hidden">
        
        {/* Step 1: Stem and Meaning Breakdown */}
        {currentStep === 1 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">Step 1 / 6</span>
              <h3 className="text-lg font-bold font-display text-white">Deconstruct Root Concept</h3>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black font-display text-white">{rescueData.word}</span>
                <span className="text-xs font-mono text-slate-400">{rescueData.phonetic}</span>
                <AudioButton word={rescueData.word} size="sm" />
              </div>
              <p className="text-sm text-slate-200 font-medium">
                {rescueData.simple_explanation}
              </p>
              <div className="p-3 rounded-xl bg-slate-800/80 text-xs text-amber-300">
                {rescueData.root_breakdown}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Fresh Mnemonic Hook */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">Step 2 / 6</span>
              <h3 className="text-lg font-bold font-display text-white">Fresh Neural Anchor</h3>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-primary-950/50 to-slate-900 border border-primary-500/40 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-primary-300">
                <Lightbulb className="h-4 w-4 text-accent-400" />
                <span>{rescueData.fresh_mnemonic.title}</span>
              </div>
              <p className="text-sm text-slate-100 leading-relaxed font-medium">
                {rescueData.fresh_mnemonic.content}
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Real-World Context Example */}
        {currentStep === 3 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">Step 3 / 6</span>
              <h3 className="text-lg font-bold font-display text-white">Real-World Context</h3>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                {rescueData.context_example.scenario} Scenario
              </span>
              <p className="text-sm text-slate-200 italic leading-relaxed">
                "{rescueData.context_example.context_sentence}"
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {rescueData.context_example.collocations?.map(c => (
                  <span key={c} className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Active Recall Prompt */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">Step 4 / 6</span>
              <h3 className="text-lg font-bold font-display text-white">Self-Retrieval Trigger</h3>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <p className="text-sm text-white font-medium">
                {rescueData.active_recall_question.prompt}
              </p>
              <div className="p-3 rounded-xl bg-slate-800/80 text-xs text-slate-300">
                <span className="text-primary-300 font-bold">Hint:</span> {rescueData.active_recall_question.hint}
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Mini Quiz */}
        {currentStep === 5 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">Step 5 / 6</span>
              <h3 className="text-lg font-bold font-display text-white">Instant Verification Quiz</h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-300">
              {rescueData.mini_quiz.question}
            </p>

            <div className="space-y-2 pt-1">
              {rescueData.mini_quiz.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuizSelect(idx)}
                  className={`w-full p-3.5 rounded-2xl text-left border text-xs sm:text-sm transition-all ${
                    quizAnswerIdx === idx
                      ? quizPassed
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold'
                        : 'bg-rose-500/20 border-rose-500 text-rose-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: Confidence Rating & Reschedule */}
        {currentStep === 6 && (
          <div className="space-y-5 animate-in fade-in duration-200 text-center">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">Step 6 / 6</span>
              <h3 className="text-lg font-bold font-display text-white">Rate Your Synaptic Confidence</h3>
              <p className="text-xs text-slate-400">Determines the new SM-2 interval expansion</p>
            </div>

            {/* Stars */}
            <div className="flex items-center justify-center gap-2 py-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setConfidence(star)}
                  className="p-2 transition-transform hover:scale-125 active:scale-95"
                >
                  <Star
                    className={`h-8 w-8 ${
                      confidence >= star
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>

            <p className="text-xs text-amber-300 font-medium">
              {confidence >= 4 ? 'High Confidence (2.0-Day Stability Scheduled)' : 'Moderate (1.0-Day Rapid Followup)'}
            </p>
          </div>
        )}

        {/* Action Controls */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="px-4 py-2 rounded-xl text-xs font-semibold glass-card hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-all"
          >
            Previous
          </button>

          {currentStep < 6 ? (
            <button
              onClick={() => setCurrentStep(prev => prev + 1)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-1.5"
            >
              <span>Next Phase</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={handleCompleteRescue}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-1.5"
            >
              <span>{saving ? 'Consolidating...' : 'Complete Memory Rescue'}</span>
              <CheckCircle2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
