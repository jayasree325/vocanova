import React from 'react';
import { Sparkles, Play, Clock, BookOpen, ShieldAlert, BookMarked, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface QuickPlanWidgetProps {
  plan: {
    title: string;
    new_words: number;
    smart_reviews: number;
    rescue_words: number;
    ai_story_minutes: number;
    estimated_total_minutes: number;
    words_completed_today: number;
    target_words: number;
  };
}

export const QuickPlanWidget: React.FC<QuickPlanWidgetProps> = ({ plan }) => {
  const navigate = useNavigate();

  const handleStartPlan = () => {
    navigate('/review');
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-950/80 via-slate-900/90 to-[#080B16] border border-primary-500/30 p-6 shadow-2xl shadow-primary-950/50">
      
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 h-48 w-48 rounded-full bg-primary-500/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-8 h-32 w-32 rounded-full bg-secondary-500/15 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        
        {/* Left Info */}
        <div className="space-y-3 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-accent-400" />
              <span>AI Optimized Protocol</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-medium">
              <Clock className="h-3.5 w-3.5" />
              <span>~{plan.estimated_total_minutes} Mins</span>
            </span>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-black font-display text-white tracking-tight">
              Today's Personalized Learning Plan
            </h2>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Curated using your <span className="text-primary-300 font-semibold">Memory DNA</span> and today's optimal SM-2 spaced repetition decay curve.
            </p>
          </div>

          {/* Plan items pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-slate-200">
              <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
              <span>{plan.new_words} New Words</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-primary-400" />
              <span>{plan.smart_reviews} Smart Reviews</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-slate-200">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
              <span>{plan.rescue_words} Memory Rescue</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-slate-200">
              <BookMarked className="h-3.5 w-3.5 text-amber-400" />
              <span>1 AI Story</span>
            </div>
          </div>
        </div>

        {/* Right CTA */}
        <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3 w-full md:w-auto">
          <button
            onClick={handleStartPlan}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-sm shadow-xl shadow-primary-600/30 hover:shadow-primary-600/50 hover:scale-[1.02] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2.5"
          >
            <Play className="h-4 w-4 fill-white" />
            <span>START SMART REVIEW</span>
          </button>

          <button
            onClick={() => navigate('/daily-recap')}
            className="text-xs text-indigo-300 hover:text-white font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span>Revise Previous Days Recap →</span>
          </button>
          
          <p className="text-[11px] text-slate-400 text-center md:text-right">
            Daily goal: <span className="text-white font-semibold">{plan.words_completed_today}/{plan.target_words} words</span>
          </p>
        </div>

      </div>
    </div>
  );
};
