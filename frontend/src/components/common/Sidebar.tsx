import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  Lightbulb,
  Library,
  Radar,
  ShieldAlert,
  Dna,
  Bot,
  BarChart3,
  Trophy,
  Settings,
  CalendarDays,
  Languages,
  BookMarked,
  Layers
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const mainLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/learn', label: 'Learn Words', icon: BookOpen, badge: 'New' },
    { to: '/daily-recap', label: 'Daily Recap', icon: CalendarDays, badge: 'Recap', badgeColor: 'bg-indigo-500/20 text-indigo-300' },
    { to: '/review', label: 'Smart Review', icon: Sparkles, badgeColor: 'bg-secondary-500/20 text-secondary-300' },
    { to: '/mnemonics', label: 'AI Mnemonics', icon: Lightbulb },
    { to: '/vocabulary', label: 'Vocabulary Library', icon: Library },
  ];

  const memoryLabLinks = [
    { to: '/radar', label: 'Forgetting Radar', icon: Radar, badge: 'AI Risk', badgeColor: 'bg-amber-500/20 text-amber-300' },
    { to: '/rescue/1', label: 'Memory Rescue', icon: ShieldAlert, badge: 'Recovery' },
    { to: '/context-switch', label: 'Context Switch', icon: Languages },
    { to: '/memory-story', label: 'AI Memory Story', icon: BookMarked },
  ];

  const intelligenceLinks = [
    { to: '/memory-dna', label: 'Memory DNA', icon: Dna, badge: 'Adaptive', badgeColor: 'bg-primary-500/20 text-primary-300' },
    { to: '/coach', label: 'AI Coach', icon: Bot },
    { to: '/analytics', label: 'Memory Analytics', icon: BarChart3 },
    { to: '/achievements', label: 'Achievements', icon: Trophy },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 flex-shrink-0 border-r border-slate-800/80 bg-[#080B16]/90 backdrop-blur-xl flex flex-col justify-between p-4 min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        
        {/* Main Section */}
        <div>
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Core Learning Loop
          </p>
          <div className="space-y-1">
            {mainLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-600/15 text-primary-300 border border-primary-500/30 shadow-sm shadow-primary-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${item.badgeColor || 'bg-primary-500/20 text-primary-300'}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Memory Lab Signature Tools */}
        <div>
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Memory Lab</span>
            <span className="text-[10px] text-accent-400 font-bold">PRO</span>
          </p>
          <div className="space-y-1">
            {memoryLabLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-secondary-600/15 text-secondary-300 border border-secondary-500/30 shadow-sm shadow-secondary-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${item.badgeColor || 'bg-secondary-500/20 text-secondary-300'}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Adaptive Intelligence & Analytics */}
        <div>
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Intelligence & Profile
          </p>
          <div className="space-y-1">
            {intelligenceLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-600/15 text-primary-300 border border-primary-500/30 shadow-sm shadow-primary-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${item.badgeColor || 'bg-primary-500/20 text-primary-300'}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>

      </div>

      {/* Spaced Repetition Guarantee Card */}
      <div className="p-3 rounded-xl bg-gradient-to-br from-primary-950/40 to-slate-900/60 border border-primary-500/20 text-center">
        <p className="text-[11px] font-bold text-primary-300 mb-1">SM-2 Spaced Repetition</p>
        <p className="text-[10px] text-slate-400 leading-tight">
          Review words at the exact moment before you forget them.
        </p>
      </div>
    </aside>
  );
};
