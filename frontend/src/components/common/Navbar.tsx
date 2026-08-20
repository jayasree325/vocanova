import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Flame,
  PlayCircle,
  Brain,
  LogOut,
  Search,
  BookOpen,
  ArrowRight,
  Loader2,
  CalendarDays
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDemoTour } from '../../context/DemoTourContext';
import { api } from '../../lib/api';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { startTour, isTourActive } = useDemoTour();
  const navigate = useNavigate();

  const [searchWord, setSearchWord] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleGlobalSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchWord.trim();
    if (!query) return;

    setIsSearching(true);
    try {
      // Lookup ANY word dynamically via backend
      const res = await api.get(`/vocabulary/lookup/${encodeURIComponent(query)}`);
      if (res.data && res.data.user_vocab) {
        navigate(`/vocabulary/${res.data.user_vocab.vocabulary_id}`);
        setSearchWord('');
      }
    } catch {
      // Fallback navigate to learn page with query
      navigate(`/learn?q=${encodeURIComponent(query)}`);
      setSearchWord('');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#080B16] text-slate-100 shadow-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
        
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6 flex-shrink-0">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-500 shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40 transition-all duration-300">
              <Brain className="h-5 w-5 text-white animate-pulse" />
              <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-accent-400 border-2 border-[#080B16]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold font-display tracking-tight text-white">Recall</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/30">AI</span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase font-medium">LexiMind Engine</p>
            </div>
          </Link>

          {/* Quick Nav Links */}
          <nav className="hidden xl:flex items-center gap-1">
            <Link
              to="/dashboard"
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/learn"
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Learn
            </Link>
            <Link
              to="/daily-recap"
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
            >
              <CalendarDays className="h-3.5 w-3.5 text-indigo-400" />
              Daily Recap
            </Link>
            <Link
              to="/review"
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-secondary-400" />
              Smart Review
            </Link>
            <Link
              to="/radar"
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Radar
            </Link>
          </nav>
        </div>

        {/* Middle: Universal Search Bar for ANY Word */}
        <div className="flex-1 max-w-md hidden md:block">
          <form onSubmit={handleGlobalSearch} className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchWord}
              onChange={(e) => setSearchWord(e.target.value)}
              placeholder="Search ANY word in the world (e.g. epiphany, altruism)..."
              className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full pl-10 pr-24 py-2 rounded-xl text-xs focus:border-primary-500 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={isSearching || !searchWord.trim()}
              className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 transition-all shadow-sm"
            >
              {isSearching ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Lookup</span>}
            </button>
          </form>
        </div>

        {/* Right: Gamification Badges, Hackathon Demo CTA, Profile */}
        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
          
          {/* Hackathon 3-Min WOW Demo Tour CTA */}
          <button
            onClick={startTour}
            className={`hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-lg transition-all duration-300 ${
              isTourActive
                ? 'bg-accent-500 text-slate-950 ring-2 ring-accent-400 animate-pulse'
                : 'bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white shadow-primary-500/25 hover:shadow-primary-500/40 hover:scale-105'
            }`}
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>{isTourActive ? 'Tour Active' : '✨ 3-Min Pitch Tour'}</span>
          </button>

          {/* Gamification Stats */}
          {user && (
            <div className="flex items-center gap-2">
              {/* Streak */}
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold" title="Current Learning Streak">
                <Flame className="h-3.5 w-3.5 text-amber-400 fill-amber-400 animate-bounce" />
                <span>{user.streak || 5}d</span>
              </div>

              {/* XP */}
              <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-500/10 border border-primary-500/25 text-primary-300 text-xs font-semibold" title="Experience Points">
                <Sparkles className="h-3.5 w-3.5 text-primary-400" />
                <span>{user.xp} XP</span>
              </div>

              {/* Level */}
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-500/10 border border-secondary-500/25 text-secondary-300 text-xs font-semibold" title="Learning Level">
                <span className="text-[10px] uppercase font-bold text-secondary-400">LVL</span>
                <span>{user.level || 3}</span>
              </div>
            </div>
          )}

          {/* User Profile / Logout */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <Link to="/settings" className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-800 transition-colors">
                <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-primary-600 to-accent-500 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                  {user.name.charAt(0)}
                </div>
                <span className="hidden xl:inline text-xs font-medium text-slate-300 max-w-[100px] truncate">{user.name}</span>
              </Link>
              <button
                onClick={logout}
                title="Log Out"
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="px-3 py-1.5 text-xs font-medium bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}

        </div>
      </div>
    </header>
  );
};
