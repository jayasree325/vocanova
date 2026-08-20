import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Radar,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  TrendingDown,
  Info,
  Clock,
  Sparkles
} from 'lucide-react';
import { api } from '../lib/api';
import { ForgettingRadarResponse, ForgettingRadarWord } from '../types';
import { getRiskBadgeColor } from '../lib/utils';

export const ForgettingRadarPage: React.FC = () => {
  const [radarData, setRadarData] = useState<ForgettingRadarResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRadar = async () => {
      try {
        setLoading(true);
        const res = await api.get('/forgetting-radar');
        setRadarData(res.data);
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchRadar();
  }, []);

  if (loading || !radarData) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-800 rounded-xl" />
        <div className="h-64 bg-slate-900 rounded-3xl" />
      </div>
    );
  }

  const allWords: ForgettingRadarWord[] = [
    ...radarData.critical_words,
    ...radarData.high_risk_words,
    ...radarData.medium_risk_words,
    ...radarData.low_risk_words
  ];

  const filteredWords = activeTab === 'ALL'
    ? allWords
    : allWords.filter(w => w.risk_level === activeTab);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-400">Signature Feature</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary-500/20 text-secondary-300 font-bold">Predictive AI</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            Forgetting Radar
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time memory decay tracking across all learned vocabulary terms.
          </p>
        </div>

        {/* Disclaimer Pill */}
        <div className="p-3 rounded-2xl bg-[#0F172A] border border-slate-800 flex items-center gap-2.5 text-xs text-slate-300 max-w-md shadow-md">
          <Info className="h-4 w-4 text-secondary-400 flex-shrink-0" />
          <span className="text-[11px] leading-relaxed">
            <strong>Learning Science Notice:</strong> Estimated memory risk calculated mathematically from your review latency, intervals, and recall accuracy.
          </span>
        </div>
      </div>

      {/* 4 Risk Tier Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Critical */}
        <button
          onClick={() => setActiveTab('CRITICAL')}
          className={`p-5 rounded-2xl text-left border transition-all ${
            activeTab === 'CRITICAL'
              ? 'bg-red-500/20 border-red-500 shadow-lg shadow-red-500/20 ring-1 ring-red-400'
              : 'bg-[#0F172A] hover:bg-[#151E32] border-red-500/30 shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Critical Risk</span>
            <ShieldAlert className="h-4 w-4 text-red-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-white">{radarData.critical_words.length}</span>
            <span className="text-xs text-slate-400">&gt; 85% decay</span>
          </div>
          <p className="text-[11px] text-red-300 mt-2">Total lapse imminent</p>
        </button>

        {/* High Risk */}
        <button
          onClick={() => setActiveTab('HIGH')}
          className={`p-5 rounded-2xl text-left border transition-all ${
            activeTab === 'HIGH'
              ? 'bg-amber-500/20 border-amber-500 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400'
              : 'bg-[#0F172A] hover:bg-[#151E32] border-amber-500/30 shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">High Risk</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-white">{radarData.high_risk_words.length}</span>
            <span className="text-xs text-slate-400">65% - 85%</span>
          </div>
          <p className="text-[11px] text-amber-300 mt-2">Memory Rescue ready</p>
        </button>

        {/* Medium Risk */}
        <button
          onClick={() => setActiveTab('MEDIUM')}
          className={`p-5 rounded-2xl text-left border transition-all ${
            activeTab === 'MEDIUM'
              ? 'bg-yellow-500/20 border-yellow-500 shadow-lg shadow-yellow-500/20 ring-1 ring-yellow-400'
              : 'bg-[#0F172A] hover:bg-[#151E32] border-slate-800 shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-yellow-300 uppercase tracking-wider">Medium Risk</span>
            <Clock className="h-4 w-4 text-yellow-300" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-white">{radarData.medium_risk_words.length}</span>
            <span className="text-xs text-slate-400">30% - 65%</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Scheduled check-in</p>
        </button>

        {/* Low Risk */}
        <button
          onClick={() => setActiveTab('LOW')}
          className={`p-5 rounded-2xl text-left border transition-all ${
            activeTab === 'LOW'
              ? 'bg-emerald-500/20 border-emerald-500 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400'
              : 'bg-[#0F172A] hover:bg-[#151E32] border-slate-800 shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Low Risk</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-white">{radarData.low_risk_words.length}</span>
            <span className="text-xs text-slate-400">&lt; 30% decay</span>
          </div>
          <p className="text-[11px] text-emerald-300 mt-2">Synaptically consolidated</p>
        </button>

      </div>

      {/* Table of Categorized Words */}
      <div className="bg-[#0F172A] rounded-3xl border border-slate-800 overflow-hidden shadow-2xl space-y-4 p-6">
        <div className="flex items-center justify-between border-b border-slate-800/90 pb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold font-display text-white">
              Vocabulary Decay Breakdown ({filteredWords.length} Words)
            </h3>
          </div>
          
          <div className="flex items-center gap-1.5">
            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as typeof activeTab)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                  activeTab === tab
                    ? 'bg-primary-600 text-white border-primary-500'
                    : 'bg-[#0B0F19] text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Word</th>
                <th className="py-3 px-4">Estimated Decay</th>
                <th className="py-3 px-4">Last Recall</th>
                <th className="py-3 px-4">SM-2 Stability</th>
                <th className="py-3 px-4">History</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredWords.map((word) => (
                <tr key={word.vocabulary_id} className="hover:bg-[#151E32] transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white font-display">
                    <div>
                      <span>{word.word}</span>
                      <span className="text-[10px] text-slate-400 block font-normal font-sans">{word.simple_meaning}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-bold border ${getRiskBadgeColor(word.risk_level)}`}>
                      {Math.round(word.forgetting_risk * 100)}% ({word.risk_level})
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-slate-300 font-mono">
                    {word.days_since_last_review}d ago
                  </td>

                  <td className="py-3.5 px-4 text-slate-300">
                    <span className="font-mono">{word.interval_days}d</span> (EF: {word.ease_factor})
                  </td>

                  <td className="py-3.5 px-4 text-slate-300">
                    <span className="text-emerald-400 font-semibold">{word.successful_recalls}✓</span> / <span className="text-rose-400 font-semibold">{word.failed_recalls}✗</span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    {word.risk_level === 'CRITICAL' || word.risk_level === 'HIGH' ? (
                      <button
                        onClick={() => navigate(`/rescue/${word.vocabulary_id}`)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs transition-all flex items-center gap-1.5 ml-auto"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        <span>Rescue</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate(`/vocabulary/${word.vocabulary_id}`)}
                        className="px-3 py-1.5 rounded-xl bg-[#0B0F19] hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-xs transition-all ml-auto"
                      >
                        Inspect
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
