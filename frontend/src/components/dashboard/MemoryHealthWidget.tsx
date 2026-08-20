import React from 'react';
import { CheckCircle2, AlertTriangle, ShieldAlert, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MemoryHealthToday } from '../../types';

interface MemoryHealthWidgetProps {
  health: MemoryHealthToday;
}

export const MemoryHealthWidget: React.FC<MemoryHealthWidgetProps> = ({ health }) => {
  const total = health.strong_count + health.attention_count + health.at_risk_count;
  const strongPct = Math.round((health.strong_count / Math.max(1, total)) * 100);
  const attentionPct = Math.round((health.attention_count / Math.max(1, total)) * 100);
  const atRiskPct = 100 - strongPct - attentionPct;

  return (
    <div className="glass-card p-6 rounded-2xl border border-slate-800/80">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold font-display text-white">Your Memory Today</h3>
          <p className="text-xs text-slate-400">Cognitive decay and retention distribution</p>
        </div>
        <Link
          to="/radar"
          className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
        >
          <span>Open Radar</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Multi-segment Progress Bar */}
      <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden flex gap-1 p-0.5 mb-6">
        <div
          className="bg-emerald-500 h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.max(5, strongPct)}%` }}
          title={`Strong Memories: ${health.strong_count}`}
        />
        <div
          className="bg-amber-500 h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.max(5, attentionPct)}%` }}
          title={`Needs Attention: ${health.attention_count}`}
        />
        <div
          className="bg-rose-500 h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.max(5, atRiskPct)}%` }}
          title={`At Risk: ${health.at_risk_count}`}
        />
      </div>

      {/* 3 Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Strong */}
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
          <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white font-display">{health.strong_count}</span>
              <span className="text-[11px] text-emerald-400 font-semibold">Strong</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">High synaptic stability</p>
          </div>
        </div>

        {/* Needs Attention */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
          <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white font-display">{health.attention_count}</span>
              <span className="text-[11px] text-amber-400 font-semibold">Attention</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Optimal review window</p>
          </div>
        </div>

        {/* At Risk */}
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3">
          <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white font-display">{health.at_risk_count}</span>
              <span className="text-[11px] text-rose-400 font-semibold">At Risk</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Recovery required</p>
          </div>
        </div>

      </div>
    </div>
  );
};
