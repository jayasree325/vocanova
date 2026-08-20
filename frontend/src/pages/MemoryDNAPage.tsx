import React, { useState, useEffect } from 'react';
import {
  Dna,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Activity,
  Zap,
  TrendingUp,
  Brain,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer
} from 'recharts';
import { api } from '../lib/api';
import { MemoryDNA } from '../types';

export const MemoryDNAPage: React.FC = () => {
  const [dna, setDna] = useState<MemoryDNA | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDNA = async () => {
      try {
        setLoading(true);
        const res = await api.get('/memory-dna');
        setDna(res.data);
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchDNA();
  }, []);

  if (loading || !dna) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-800 rounded-xl" />
        <div className="h-96 bg-slate-800/60 rounded-3xl" />
      </div>
    );
  }

  const chartData = [
    { subject: 'Visual Cues', score: dna.visual_score, fullMark: 100 },
    { subject: 'Contextual Links', score: dna.context_score, fullMark: 100 },
    { subject: 'Associations', score: dna.association_score, fullMark: 100 },
    { subject: 'Practice Density', score: dna.practice_score, fullMark: 100 },
    { subject: 'Equilibrium', score: dna.balanced_score, fullMark: 100 },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">Signature Feature</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 font-bold">Adaptive Profile</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            Your Memory DNA Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Computed from {dna.signals_analyzed} telemetry signals across recall speeds, mnemonic choices, and error types.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-primary-500/10 border border-primary-500/30 text-primary-300 text-xs font-semibold">
          <Activity className="h-4 w-4 text-accent-400" />
          <span>Real-Time Behavioral Adaptation Active</span>
        </div>
      </div>

      {/* Main Grid: Radar Chart + Archetype Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Recharts Radar Visualization (6 cols) */}
        <div className="lg:col-span-6 glass-card p-6 sm:p-8 rounded-3xl border border-slate-800/80 shadow-2xl flex flex-col items-center justify-center relative">
          
          <div className="text-center mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Neural Strength Map</span>
            <h3 className="text-lg font-bold font-display text-white mt-0.5">5-Factor Retention Geometry</h3>
          </div>

          <div className="w-full h-72 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94A3B8" tick={{ fill: '#CBD5E1', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar
                  name="Learner Score"
                  dataKey="score"
                  stroke="#7C3AED"
                  fill="#7C3AED"
                  fillOpacity={0.45}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[11px] text-slate-400 text-center font-light mt-2">
            Highest calibrated modality: <strong className="text-primary-300">{dna.primary_archetype}</strong> ({dna.association_score}% index)
          </p>
        </div>

        {/* Right: Archetype Breakdown & Strengths (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Archetype Primary Badge Card */}
          <div className="glass-card p-6 rounded-3xl border border-primary-500/40 bg-gradient-to-br from-primary-950/40 via-slate-900 to-[#080B16] space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-primary-300">Primary Cognitive Archetype</span>
              <span className="text-xs font-mono font-bold text-accent-400">94/100 FIT</span>
            </div>
            <h3 className="text-2xl font-black font-display text-white">
              {dna.primary_archetype}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              {dna.recommendation_notes}
            </p>
            <div className="pt-2 flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Secondary style:</span>
              <span className="text-[11px] font-bold text-secondary-300 px-2 py-0.5 rounded-md bg-secondary-500/20 border border-secondary-500/30">
                {dna.secondary_archetype}
              </span>
            </div>
          </div>

          {/* Strengths and Weaknesses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Strengths */}
            <div className="glass-card p-5 rounded-2xl border border-emerald-500/20 bg-emerald-950/10 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 className="h-4 w-4" />
                <span>Cognitive Strengths</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {dna.strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses / Opportunities */}
            <div className="glass-card p-5 rounded-2xl border border-amber-500/20 bg-amber-950/10 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <AlertCircle className="h-4 w-4" />
                <span>Attention Areas</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {dna.weaknesses.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
