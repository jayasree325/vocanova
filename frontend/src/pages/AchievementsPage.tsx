import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Award,
  Flame,
  BookOpen,
  Sparkles,
  ShieldAlert,
  Globe,
  Crown,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { api } from '../lib/api';
import { Achievement } from '../types';

export const AchievementsPage: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setLoading(true);
        const res = await api.get('/achievements');
        setAchievements(res.data);
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  const iconMap: Record<string, React.ElementType> = {
    BookOpen,
    Flame,
    Crown,
    Award,
    Sparkles,
    ShieldAlert,
    Globe,
    Trophy
  };

  const unlockedCount = achievements.filter(a => a.is_unlocked).length;

  if (loading) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-44 bg-slate-800/60 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Milestone Honors</span>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            Achievements & Badges
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Earn experience points and unlock neurological mastery honors as you study.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
          <Trophy className="h-4 w-4" />
          <span>{unlockedCount} / {achievements.length} Badges Unlocked</span>
        </div>
      </div>

      {/* Grid of Badges */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((ach) => {
          const Icon = iconMap[ach.icon] || Trophy;
          const pct = Math.min(100, Math.round((ach.progress / Math.max(1, ach.target_count)) * 100));

          return (
            <div
              key={ach.id}
              className={`p-6 rounded-3xl border transition-all space-y-4 relative overflow-hidden ${
                ach.is_unlocked
                  ? 'glass-card border-amber-500/40 bg-gradient-to-br from-amber-950/20 via-slate-900 to-[#080B16] shadow-xl shadow-amber-500/10'
                  : 'bg-slate-900/60 border-slate-800/80 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-2xl ${
                  ach.is_unlocked
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-slate-800 text-slate-500'
                }`}>
                  <Icon className="h-6 w-6" />
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono font-bold text-accent-400">+{ach.xp_reward} XP</span>
                  {ach.is_unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-500" />
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold font-display text-white">{ach.name}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed font-light">
                  {ach.description}
                </p>
              </div>

              {/* Progress bar */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Progress</span>
                  <span className="font-mono text-white font-bold">{ach.progress} / {ach.target_count}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      ach.is_unlocked ? 'bg-gradient-to-r from-amber-500 to-yellow-300' : 'bg-primary-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {ach.unlocked_at && (
                <span className="text-[10px] text-slate-400 block pt-1 font-mono">
                  Unlocked on {new Date(ach.unlocked_at).toLocaleDateString()}
                </span>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
