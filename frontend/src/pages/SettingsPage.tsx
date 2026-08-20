import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings as SettingsIcon,
  User,
  Sparkles,
  Save,
  CheckCircle2,
  Cpu,
  Trophy,
  Tv,
  Gamepad2,
  Music,
  Plane,
  Atom,
  Briefcase,
  BookMarked,
  LogOut,
  Shield,
  RotateCcw,
  AlertTriangle,
  Flame,
  Target,
  Key,
  X,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { sound } from '../lib/sound';

export const SettingsPage: React.FC = () => {
  const { user, updateOnboarding, logout, demoLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [learningGoal, setLearningGoal] = useState(user?.learning_goal || '');
  const [vocabularyLevel, setVocabularyLevel] = useState(user?.vocabulary_level || 'Advanced (C1)');
  const [dailyWordGoal, setDailyWordGoal] = useState(user?.daily_word_goal || 5);
  const [interests, setInterests] = useState<string[]>(user?.interests || ['Technology', 'Cricket']);
  
  const [isSaving, setIsSaving] = useState(false);
  const [savedAlert, setSavedAlert] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isResettingDemo, setIsResettingDemo] = useState(false);

  const interestOptions = [
    { name: 'Technology', icon: Cpu },
    { name: 'Cricket', icon: Trophy },
    { name: 'Movies', icon: Tv },
    { name: 'Gaming', icon: Gamepad2 },
    { name: 'Music', icon: Music },
    { name: 'Travel', icon: Plane },
    { name: 'Science', icon: Atom },
    { name: 'Business', icon: Briefcase },
    { name: 'Stories', icon: BookMarked },
  ];

  const toggleInterest = (name: string) => {
    if (interests.includes(name)) {
      if (interests.length > 1) {
        setInterests(interests.filter(i => i !== name));
      }
    } else {
      setInterests([...interests, name]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateOnboarding({
        name,
        learning_goal: learningGoal,
        vocabulary_level: vocabularyLevel,
        daily_word_goal: dailyWordGoal,
        interests
      });
      setSavedAlert(true);
      sound.playCorrect();
      setTimeout(() => setSavedAlert(false), 2500);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmLogout = () => {
    setIsLoggingOut(true);
    sound.playFlip();
    setTimeout(() => {
      logout();
      navigate('/login');
    }, 400);
  };

  const handleSwitchDemoAccount = async () => {
    setIsResettingDemo(true);
    try {
      await demoLogin();
      sound.playCorrect();
      navigate('/dashboard');
    } finally {
      setIsResettingDemo(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">Preferences & Account</span>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
            Settings & Account Controls
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage your personal learning goals, AI mnemonic interests, and active session credentials.
          </p>
        </div>

        {/* Quick Logout Header Button */}
        <button
          type="button"
          onClick={() => setIsLogoutModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-xs transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* 1. Learner Identity Card */}
        <div className="bg-[#0F172A] p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <User className="h-4 w-4 text-primary-400" />
              <span>Learner Identity & Goal</span>
            </h3>
            <span className="text-xs font-mono text-cyan-300 font-bold">
              Level {user?.level || 3} ({user?.xp || 450} XP)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full px-3.5 py-2.5 rounded-xl text-xs focus:border-primary-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Vocabulary Level</label>
              <select
                value={vocabularyLevel}
                onChange={(e) => setVocabularyLevel(e.target.value)}
                className="bg-[#0B0F19] text-[#F8FAFC] border border-slate-700 w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold focus:border-primary-500 focus:outline-none"
              >
                <option value="Beginner (B1)">Beginner (B1)</option>
                <option value="Intermediate (B2)">Intermediate (B2)</option>
                <option value="Advanced (C1)">Advanced (C1)</option>
                <option value="Mastery (C2)">Mastery (C2)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Learning Goal</label>
              <input
                type="text"
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
                placeholder="e.g. Master High-Impact Words for Interviews"
                className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full px-3.5 py-2.5 rounded-xl text-xs focus:border-primary-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Daily Word Goal</label>
              <select
                value={dailyWordGoal}
                onChange={(e) => setDailyWordGoal(parseInt(e.target.value))}
                className="bg-[#0B0F19] text-[#F8FAFC] border border-slate-700 w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold focus:border-primary-500 focus:outline-none"
              >
                <option value={3}>3 Words / Day (Casual Pace)</option>
                <option value={5}>5 Words / Day (Recommended)</option>
                <option value={10}>10 Words / Day (Intensive)</option>
                <option value={15}>15 Words / Day (Hackathon Sprint)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2. Interests & Mnemonic Passions */}
        <div className="bg-[#0F172A] p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent-400" />
              <span>AI Mnemonic Passions & Interests</span>
            </h3>
            <span className="text-xs text-primary-300 font-semibold px-2.5 py-0.5 rounded-full bg-primary-500/20 border border-primary-500/30">
              {interests.length} Selected
            </span>
          </div>

          <p className="text-xs text-slate-400 font-normal">
            LexiMind connects abstract vocabulary words to these topics to forge vivid episodic memory hooks.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {interestOptions.map((item) => {
              const isSelected = interests.includes(item.name);
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => toggleInterest(item.name)}
                  className={`p-3 rounded-xl border text-xs font-bold transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-primary-600/30 border-primary-500 text-white shadow-md ring-1 ring-primary-400'
                      : 'bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <Icon className="h-4 w-4 text-primary-400" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Account Actions & Session Management (Prominent Logout Section!) */}
        <div className="bg-[#0F172A] p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-cyan-400" />
              <span>Account & Session Security</span>
            </h3>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-bold">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Session Active</span>
            </span>
          </div>

          {/* User credentials details */}
          <div className="p-4 rounded-2xl bg-[#0B0F19] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Signed in as</span>
              <p className="text-sm font-bold text-white">{user?.name} ({user?.email})</p>
              <p className="text-xs text-slate-400 font-mono">Streak: {user?.streak || 5} days • Target: {user?.daily_word_goal || 5} words/day</p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary-500/20 text-secondary-300 border border-secondary-500/30">
                Verified Profile
              </span>
            </div>
          </div>

          {/* Action buttons row inside Account */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            
            {/* Switch / Reset Demo Profile */}
            <button
              type="button"
              onClick={handleSwitchDemoAccount}
              disabled={isResettingDemo}
              className="p-4 rounded-2xl bg-[#0B0F19] hover:bg-slate-800/80 border border-slate-700/80 text-left transition-all group flex items-start justify-between"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 group-hover:text-white">
                  <RotateCcw className="h-3.5 w-3.5 text-primary-400" />
                  <span>Reload Benchmark Demo Data</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Re-populates 18 vocabulary words with pre-seeded SM-2 decay histories.
                </p>
              </div>
            </button>

            {/* Prominent Log Out Card Option */}
            <button
              type="button"
              onClick={() => setIsLogoutModalOpen(true)}
              className="p-4 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-left transition-all group flex items-start justify-between"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300 group-hover:text-rose-200">
                  <LogOut className="h-3.5 w-3.5 text-rose-400" />
                  <span>Sign Out of Recall AI</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Safely terminates current auth token and returns to login screen.
                </p>
              </div>
            </button>

          </div>
        </div>

        {/* 4. Save Button Bar */}
        <div className="flex items-center justify-between pt-2">
          {savedAlert ? (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-in fade-in">
              <CheckCircle2 className="h-4 w-4" />
              <span>Preferences saved successfully!</span>
            </span>
          ) : (
            <span className="text-xs text-slate-400">All changes apply dynamically across your active review deck.</span>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="px-7 py-3 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-primary-600/25 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{isSaving ? 'Saving Changes...' : 'Save Preferences'}</span>
          </button>
        </div>

      </form>

      {/* Logout Confirmation Modal */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0F172A] w-full max-w-md p-6 sm:p-8 rounded-3xl border border-rose-500/40 space-y-5 shadow-2xl relative">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-rose-400">
                <LogOut className="h-5 w-5" />
                <h3 className="text-base font-bold font-display text-white">Confirm Sign Out</h3>
              </div>
              <button
                onClick={() => setIsLogoutModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Are you sure you want to log out from <strong className="text-white">{user?.email}</strong>? Your active vocabulary progress and review intervals are securely synced.
            </p>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0B0F19] border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              
              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={isLoggingOut}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 flex items-center gap-2 transition-all active:scale-95"
              >
                {isLoggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                <span>Yes, Sign Out</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
