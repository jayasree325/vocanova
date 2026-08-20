import React from 'react';
import { BookOpen, Sparkles, ShieldAlert, Activity, ArrowUpRight, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MetricsRowProps {
  wordsLearned: number;
  wordsMastered: number;
  wordsDueToday: number;
  highRiskCount: number;
  retentionScore: number;
  streak: number;
}

export const MetricsRow: React.FC<MetricsRowProps> = ({
  wordsLearned,
  wordsMastered,
  wordsDueToday,
  highRiskCount,
  retentionScore,
  streak,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* 1. Words Learned & Mastered */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden border border-slate-800/80">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Vocabulary Bank</span>
          <div className="p-2 rounded-xl bg-primary-500/10 text-primary-400 border border-primary-500/20">
            <BookOpen className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-black font-display text-white">{wordsLearned}</span>
          <span className="text-xs text-slate-400">words learned</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-primary-300 font-medium">{wordsMastered} Mastered (Level 5)</span>
          <span className="text-slate-400 font-mono">{Math.round((wordsMastered / Math.max(1, wordsLearned)) * 100)}%</span>
        </div>
        <div className="mt-1.5 w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-primary-500 to-secondary-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.round((wordsMastered / Math.max(1, wordsLearned)) * 100))}%` }}
          />
        </div>
      </div>

      {/* 2. Words Due Today */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden border border-slate-800/80">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Due For Review</span>
          <div className="p-2 rounded-xl bg-secondary-500/10 text-secondary-400 border border-secondary-500/20">
            <Sparkles className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-black font-display text-secondary-300">{wordsDueToday}</span>
          <span className="text-xs text-slate-400">SM-2 optimal window</span>
        </div>
        <Link
          to="/review"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-secondary-400 hover:text-secondary-300 transition-colors"
        >
          <span>Start Review Queue</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 3. Retention Health Score */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden border border-slate-800/80">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Memory Retention</span>
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Activity className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-black font-display text-emerald-400">{retentionScore}%</span>
          <span className="text-xs text-slate-400">stability index</span>
        </div>
        <p className="mt-3 text-xs text-slate-400 line-clamp-1">
          Ebbinghaus half-life: <span className="text-emerald-300 font-semibold">14.2 days avg</span>
        </p>
      </div>

      {/* 4. High-Risk Words */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden border border-rose-500/30 bg-gradient-to-br from-rose-950/20 to-slate-900/60">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-rose-300 uppercase tracking-wider">At-Risk Memories</span>
          <div className="p-2 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-black font-display text-rose-400">{highRiskCount}</span>
          <span className="text-xs text-slate-400">words decaying</span>
        </div>
        <Link
          to="/radar"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-rose-300 hover:text-rose-200 transition-colors"
        >
          <span>Run Memory Rescue</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

    </div>
  );
};
