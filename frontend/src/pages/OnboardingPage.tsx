import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Brain,
  Sparkles,
  Target,
  Flame,
  CheckCircle2,
  Tv,
  Gamepad2,
  Music,
  Plane,
  Atom,
  Briefcase,
  BookMarked,
  Cpu,
  Trophy,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const OnboardingPage: React.FC = () => {
  const { user, updateOnboarding } = useAuth();
  const navigate = useNavigate();

  const [learningGoal, setLearningGoal] = useState(user?.learning_goal || 'Master High-Impact Professional & Academic Vocabulary');
  const [dailyWordGoal, setDailyWordGoal] = useState<number>(user?.daily_word_goal || 5);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || ['Technology', 'Cricket', 'Movies', 'Science']);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const interestOptions = [
    { name: 'Technology', icon: Cpu, desc: 'AI, coding, startups' },
    { name: 'Cricket', icon: Trophy, desc: 'Strategy, matches, players' },
    { name: 'Movies', icon: Tv, desc: 'Cinema, directors, drama' },
    { name: 'Gaming', icon: Gamepad2, desc: 'Esports, RPGs, lore' },
    { name: 'Music', icon: Music, desc: 'Beats, artists, sound' },
    { name: 'Travel', icon: Plane, desc: 'Cultures, cities, journeys' },
    { name: 'Science', icon: Atom, desc: 'Physics, biology, space' },
    { name: 'Business', icon: Briefcase, desc: 'Markets, leadership, finance' },
    { name: 'Stories', icon: BookMarked, desc: 'Fiction, myths, narratives' },
  ];

  const toggleInterest = (name: string) => {
    if (selectedInterests.includes(name)) {
      if (selectedInterests.length > 1) {
        setSelectedInterests(selectedInterests.filter(i => i !== name));
      }
    } else {
      setSelectedInterests([...selectedInterests, name]);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      await updateOnboarding({
        learning_goal: learningGoal,
        daily_word_goal: dailyWordGoal,
        interests: selectedInterests
      });
      navigate('/dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B16] text-slate-100 p-6 flex items-center justify-center relative overflow-hidden">
      
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-600/15 blur-3xl pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10 space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/20 text-primary-300 text-xs font-bold border border-primary-500/30">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Calibration Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight">
            How Should LexiMind Personalize Your Memory?
          </h1>
          <p className="text-xs text-slate-300 max-w-lg mx-auto">
            Our AI generates custom mnemonics and sentence contexts based directly on your chosen interests.
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          
          {/* Section 1: Interests */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white uppercase tracking-wider">
                Select Your Passions & Interests (Multiple Allowed)
              </label>
              <span className="text-[11px] text-primary-300 font-semibold">{selectedInterests.length} selected</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {interestOptions.map((item) => {
                const isSelected = selectedInterests.includes(item.name);
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => toggleInterest(item.name)}
                    className={`p-3 rounded-2xl text-left border transition-all duration-200 flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-primary-600/20 border-primary-500/80 shadow-md shadow-primary-500/20 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className={`p-1.5 rounded-xl ${isSelected ? 'bg-primary-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="overflow-hidden">
                      <span className="text-xs font-bold block truncate">{item.name}</span>
                      <span className="text-[10px] text-slate-400 block truncate">{item.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Daily Word Goal */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <label className="text-xs font-bold text-white uppercase tracking-wider block">
              Daily Word Target
            </label>
            <div className="grid grid-cols-4 gap-3">
              {[3, 5, 10, 15].map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setDailyWordGoal(target)}
                  className={`py-3 rounded-xl text-center border font-display transition-all ${
                    dailyWordGoal === target
                      ? 'bg-secondary-600/20 border-secondary-400 text-secondary-300 shadow-md shadow-secondary-500/20 font-bold'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="text-lg font-black block">{target}</span>
                  <span className="text-[10px] text-slate-400">words / day</span>
                </button>
              ))}
            </div>
          </div>

          {/* Complete Button */}
          <button
            type="button"
            onClick={handleComplete}
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-sm shadow-xl shadow-primary-600/30 hover:scale-[1.01] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Calibrating AI Model...' : 'Launch LexiMind Dashboard'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

        </div>

      </div>
    </div>
  );
};
