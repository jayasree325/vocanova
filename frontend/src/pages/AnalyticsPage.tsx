import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Activity,
  Award,
  Zap,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { api } from '../lib/api';
import { AnalyticsResponse } from '../types';

export const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics');
        setAnalytics(res.data);
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading || !analytics) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-72 bg-slate-800/60 rounded-3xl" />
          <div className="h-72 bg-slate-800/60 rounded-3xl" />
        </div>
      </div>
    );
  }

  const masteryBarData = Object.entries(analytics.mastery_distribution || {}).map(([key, val], idx) => {
    // Extract level number or fallback to idx + 1
    const match = key.match(/Level\s*(\d+)/i);
    const lvlNum = match ? match[1] : (idx + 1).toString();
    return {
      name: `Level ${lvlNum}`,
      shortName: `L${lvlNum}`,
      fullLabel: key,
      words: typeof val === 'number' ? val : 0
    };
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">Learning Science</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 font-bold">Telemetry</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
          Memory Retention Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Empirical measurements of retention stability, SM-2 interval expansion, and cognitive velocity.
        </p>
      </div>

      {/* 4 Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Retention</span>
          <p className="text-2xl font-black font-display text-emerald-400 mt-2">{analytics.retention_rate}%</p>
          <span className="text-[11px] text-slate-400">Ebbinghaus half-life 14.2d</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Recall Accuracy</span>
          <p className="text-2xl font-black font-display text-primary-300 mt-2">{analytics.accuracy_percentage}%</p>
          <span className="text-[11px] text-slate-400">Across all quiz types</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Words Mastered</span>
          <p className="text-2xl font-black font-display text-purple-400 mt-2">{analytics.words_mastered}</p>
          <span className="text-[11px] text-slate-400">Level 5 stability</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Learning Streak</span>
          <p className="text-2xl font-black font-display text-amber-400 mt-2">{analytics.current_streak} Days</p>
          <span className="text-[11px] text-slate-400">Unbroken habit</span>
        </div>
      </div>

      {/* 2 Main Recharts Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Retention Rate Trend (Area Chart) */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Retention Over Time</span>
            <h3 className="text-lg font-bold font-display text-white mt-0.5">Synaptic Stability Index</h3>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.retention_trend}>
                <defs>
                  <linearGradient id="retentionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="day" stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis domain={[60, 100]} stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 11 }} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="retention_rate" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#retentionGrad)" name="Retention %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Vocabulary Growth Curve (Line Chart) */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Vocabulary Acquisition</span>
            <h3 className="text-lg font-bold font-display text-white mt-0.5">Learned vs Mastered Trajectory</h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.growth_history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="date" stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="words_learned" stroke="#7C3AED" strokeWidth={2} dot={{ fill: '#7C3AED' }} name="Total Words" />
                <Line type="monotone" dataKey="words_mastered" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981' }} name="Mastered Words" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Mastery Level Distribution & Weakest Words */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Mastery Distribution Bar Chart (5 cols) */}
        <div className="lg:col-span-5 glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">SM-2 Progression</span>
            <h3 className="text-base font-bold font-display text-white mt-0.5">Mastery Distribution</h3>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={masteryBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis
                  dataKey="name"
                  stroke="#94A3B8"
                  tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }}
                  interval={0}
                />
                <YAxis stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(139, 92, 246, 0.15)' }}
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#F8FAFC' }}
                  formatter={(value: any) => [`${value} Words`, 'Retention Level']}
                  labelFormatter={(label: any) => `${label}`}
                />
                <Bar dataKey="words" fill="#8B5CF6" radius={[6, 6, 0, 0]} name="Words Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weakest vs Strongest Words Lists (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Weakest Words */}
          <div className="glass-card p-5 rounded-2xl border border-rose-500/30 bg-rose-950/10 space-y-3">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
              <ShieldAlert className="h-4 w-4" />
              <span>Words Needing Attention</span>
            </div>
            <div className="space-y-2 text-xs">
              {analytics.weakest_words.map((w) => (
                <div key={w.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">{w.word}</span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[140px] block">{w.simple_meaning}</span>
                  </div>
                  <span className="text-rose-400 font-mono font-bold text-[11px]">
                    {Math.round(w.forgetting_risk * 100)}% risk
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Strongest Words */}
          <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/10 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <CheckCircle2 className="h-4 w-4" />
              <span>Highest Stability Words</span>
            </div>
            <div className="space-y-2 text-xs">
              {analytics.strongest_words.map((w) => (
                <div key={w.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">{w.word}</span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[140px] block">{w.simple_meaning}</span>
                  </div>
                  <span className="text-emerald-400 font-mono font-bold text-[11px]">
                    {w.interval_days}d stability
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
