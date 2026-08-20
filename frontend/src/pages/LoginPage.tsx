import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Brain,
  Sparkles,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Zap,
  BookOpen,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sound } from '../lib/sound';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoSubmitting, setIsDemoSubmitting] = useState(false);

  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      sound.playCorrect();
      navigate('/dashboard');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      setError(axiosErr.response?.data?.detail || 'Invalid email or password. Please check your credentials or try Demo Login.');
      sound.playIncorrect();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setIsDemoSubmitting(true);
    try {
      await demoLogin();
      sound.playCorrect();
      navigate('/dashboard');
    } catch {
      setError('Unable to load demo account. Please try again.');
      sound.playIncorrect();
    } finally {
      setIsDemoSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B16] text-[#F8FAFC] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-secondary-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-primary-600 via-indigo-600 to-secondary-500 flex items-center justify-center shadow-xl shadow-primary-500/30 group-hover:scale-105 transition-transform duration-300">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black font-display tracking-tight text-white">Recall</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30">AI</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Intelligent Vocabulary Engine</p>
            </div>
          </Link>
          <h2 className="text-xl sm:text-2xl font-black font-display text-white pt-2">Sign In to Your Account</h2>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Continue your daily active recall and strengthen neural memory retention.
          </p>
        </div>

        {/* 1-Click Fast Pass / Demo Login Banner */}
        <div className="bg-[#0F172A] p-5 rounded-3xl border border-primary-500/40 shadow-2xl space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-primary-300">
              <Sparkles className="h-4 w-4 text-accent-400" />
              <span>Instant Evaluator Fast-Pass</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-500/20 text-accent-300 font-bold border border-accent-500/30">
              Pre-Loaded
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Instant 1-click access with pre-configured vocabulary history, Ebbinghaus decay radar, and Memory DNA profile.
          </p>

          <button
            type="button"
            onClick={handleDemo}
            disabled={isDemoSubmitting || isSubmitting}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-bold text-xs shadow-lg shadow-primary-600/30 transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {isDemoSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Zap className="h-4 w-4 fill-white" />
            )}
            <span>1-Click Instant Demo Login (demo@leximind.ai)</span>
          </button>
        </div>

        {/* Standard Email / Password Form Card */}
        <div className="bg-[#0F172A] p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-5">
          
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Direct Credentials</span>
            <span className="text-[11px] text-slate-400">Secure OAuth2 JWT</span>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm focus:border-primary-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-300">Password</label>
                <span className="text-[11px] text-slate-400">Min 6 characters</span>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full pl-10 pr-10 py-2.5 rounded-xl text-xs sm:text-sm focus:border-primary-500 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || isDemoSubmitting}
              className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-primary-600/30 transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

          </form>

          {/* Footer Link to Signup */}
          <div className="text-center pt-2 border-t border-slate-800/80">
            <p className="text-xs text-slate-400">
              Don't have an account yet?{' '}
              <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-bold transition-colors">
                Create Free Account →
              </Link>
            </p>
          </div>

        </div>

        {/* Feature badges */}
        <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400">
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Spaced Repetition</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary-400" />
            <span>AI Mnemonics</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
            <span>Memory DNA</span>
          </div>
        </div>

      </div>

    </div>
  );
};
