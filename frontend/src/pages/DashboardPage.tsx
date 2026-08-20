import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Play,
  Radar,
  ShieldAlert,
  Dna,
  Bot,
  BookOpen,
  ArrowRight,
  Clock,
  Flame,
  Award,
  ChevronRight,
  TrendingUp,
  RefreshCw,
  Lightbulb,
  BookMarked,
  Layers
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useDemoTour } from '../context/DemoTourContext';
import { DashboardResponse } from '../types';
import { MetricsRow } from '../components/dashboard/MetricsRow';
import { MemoryHealthWidget } from '../components/dashboard/MemoryHealthWidget';
import { QuickPlanWidget } from '../components/dashboard/QuickPlanWidget';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { startTour, isTourActive } = useDemoTour();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard');
      setDashboard(res.data);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading || !dashboard) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          <div className="h-32 bg-slate-800/60 rounded-2xl" />
          <div className="h-32 bg-slate-800/60 rounded-2xl" />
          <div className="h-32 bg-slate-800/60 rounded-2xl" />
          <div className="h-32 bg-slate-800/60 rounded-2xl" />
        </div>
        <div className="h-48 bg-slate-800/60 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      
      {/* Top Banner & Welcome Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight">
              Good day, {dashboard.user.name}! 👋
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30 font-semibold">
              {dashboard.user.vocabulary_level}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Your personal AI vocabulary coach is tracking <strong className="text-white font-medium">{dashboard.words_learned} active synaptic links</strong>.
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboard}
            title="Refresh Telemetry"
            className="p-2.5 rounded-xl glass-card hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          
          <button
            onClick={startTour}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-xs shadow-lg shadow-primary-500/20 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            <span>{isTourActive ? 'Tour in Progress' : '3-Min Pitch Tour'}</span>
          </button>
        </div>
      </div>

      {/* 4 Core Metrics */}
      <MetricsRow
        wordsLearned={dashboard.words_learned}
        wordsMastered={dashboard.words_mastered}
        wordsDueToday={dashboard.words_due_today}
        highRiskCount={dashboard.high_risk_words_count}
        retentionScore={dashboard.retention_score}
        streak={dashboard.current_streak}
      />

      {/* Structured Today's Plan Starter */}
      <QuickPlanWidget plan={dashboard.todays_plan} />

      {/* Two Column Grid: Memory Health & Active Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Memory Health Today (7 cols) */}
        <div className="lg:col-span-7">
          <MemoryHealthWidget health={dashboard.memory_health} />
        </div>

        {/* Right: AI Strategic Recommendations (5 cols) */}
        <div className="lg:col-span-5 glass-card p-6 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary-500/20 text-primary-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold font-display text-white">AI Coach Insights</h3>
            </div>
            <Link to="/coach" className="text-xs text-primary-400 hover:text-primary-300 font-medium">
              Chat Tutor →
            </Link>
          </div>

          <div className="space-y-2.5">
            {dashboard.recommendations.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                onClick={() => navigate(rec.action_link)}
                className="p-3.5 rounded-xl bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 hover:border-primary-500/40 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-white group-hover:text-primary-300 transition-colors">
                    {rec.title}
                  </h4>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-primary-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {rec.description}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Signature Memory Lab Quick Tools */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold font-display text-white">Memory Lab Quick Access</h3>
            <p className="text-xs text-slate-400">Signature AI learning tools calibrated to your profile</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: AI Mnemonic Studio */}
          <Link
            to="/mnemonics"
            className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800/80 space-y-3 group"
          >
            <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-400 border border-primary-500/20 w-fit group-hover:scale-110 transition-transform">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-primary-300 transition-colors">
                AI Mnemonic Studio
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Generate 6 personalized memory styles based on your passions.
              </p>
            </div>
          </Link>

          {/* Card 2: Forgetting Radar */}
          <Link
            to="/radar"
            className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800/80 space-y-3 group"
          >
            <div className="p-2.5 rounded-xl bg-secondary-500/10 text-secondary-400 border border-secondary-500/20 w-fit group-hover:scale-110 transition-transform">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-secondary-300 transition-colors">
                Forgetting Radar
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Predictive Ebbinghaus decay tiers for early rescue.
              </p>
            </div>
          </Link>

          {/* Card 3: Memory DNA */}
          <Link
            to="/memory-dna"
            className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800/80 space-y-3 group"
          >
            <div className="p-2.5 rounded-xl bg-accent-500/10 text-accent-400 border border-accent-500/20 w-fit group-hover:scale-110 transition-transform">
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-accent-300 transition-colors">
                Adaptive Memory DNA
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect your visual, context, and association archetype scores.
              </p>
            </div>
          </Link>

          {/* Card 4: AI Memory Story */}
          <Link
            to="/memory-story"
            className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800/80 space-y-3 group"
          >
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 w-fit group-hover:scale-110 transition-transform">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                AI Memory Story
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Synthesize multiple difficult words into coherent narrative hooks.
              </p>
            </div>
          </Link>

        </div>
      </div>

    </div>
  );
};
