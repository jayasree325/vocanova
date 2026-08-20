import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Brain,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Dna,
  Zap,
  Activity,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Volume2,
  Flame,
  ChevronRight,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDemoTour } from '../context/DemoTourContext';

export const LandingPage: React.FC = () => {
  const { demoLogin } = useAuth();
  const { startTour } = useDemoTour();
  const navigate = useNavigate();
  const [activeLoopStep, setActiveLoopStep] = useState<number>(0);

  const loopSteps = [
    {
      step: "01. LEARN",
      title: "Deep Semantic Encoding",
      desc: "Go beyond flat translations. Absorb nuance, phonetics, collocations, and contextual scenarios.",
      badge: "Discovery",
      color: "from-blue-500 to-cyan-400"
    },
    {
      step: "02. MEMORY ANCHOR",
      title: "AI Personalized Mnemonic",
      desc: "AI connects target words to your favorite passions (Cricket, Tech, Cinema) via custom imagery.",
      badge: "AI Mnemonic Studio",
      color: "from-primary-500 to-purple-400"
    },
    {
      step: "03. ACTIVE RECALL",
      title: "Multi-Modal Testing",
      desc: "Strengthen neural pathways through dynamic questions: typing, fill-in-the-blank, and scenario matches.",
      badge: "Cognitive Science",
      color: "from-secondary-500 to-teal-400"
    },
    {
      step: "04. PREDICT DECAY",
      title: "Forgetting Radar",
      desc: "Tracks Ebbinghaus retention decay in real-time, pinpointing memory risk before total lapse occurs.",
      badge: "Predictive Telemetry",
      color: "from-amber-500 to-orange-400"
    },
    {
      step: "05. SMART REVIEW",
      title: "SM-2 Spaced Repetition",
      desc: "Reviews appear at the exact mathematical sweet spot to convert short-term memory to permanent storage.",
      badge: "Optimal Spaced Repetition",
      color: "from-indigo-500 to-blue-400"
    },
    {
      step: "06. MASTER",
      title: "Unshakable Fluency",
      desc: "Reach Level 5 permanent stability with verified recall speed and zero cognitive strain.",
      badge: "Permanent Synapse",
      color: "from-emerald-500 to-teal-400"
    }
  ];

  const handleLaunchDemo = async () => {
    await demoLogin();
    navigate('/dashboard');
    startTour();
  };

  return (
    <div className="min-h-screen bg-[#080B16] text-slate-100 selection:bg-primary-500 selection:text-white overflow-hidden">
      
      {/* Top Floating Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-primary-600/20 via-secondary-500/10 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-40 -left-48 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-60 -right-48 w-96 h-96 bg-secondary-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Navigation */}
      <header className="relative z-20 max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold font-display tracking-tight text-white">Recall AI</span>
            <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/30">LexiMind</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
          <a href="#features" className="hover:text-white transition-colors">Memory Science</a>
          <a href="#comparison" className="hover:text-white transition-colors">Comparison</a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Log In
          </Link>
          <button
            onClick={handleLaunchDemo}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-xs shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Try Live Demo</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-12 pb-24 px-6 max-w-7xl mx-auto text-center">
        
        {/* Top Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-primary-500/30 text-xs font-semibold text-primary-300 shadow-xl backdrop-blur-md mb-8 animate-fade-in">
          <Sparkles className="h-3.5 w-3.5 text-accent-400" />
          <span>Next-Gen AI Vocabulary Platform Powered by Gemini & SM-2</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black font-display tracking-tight text-white max-w-5xl mx-auto leading-[1.1]">
          Don't Just Learn Words. <br />
          <span className="gradient-text">Make Them Stick.</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed font-light">
          LexiMind AI combines <strong className="text-white font-semibold">personalized generative mnemonics</strong>, <strong className="text-white font-semibold">SM-2 spaced repetition</strong>, <strong className="text-white font-semibold">Memory DNA profiling</strong>, and predictive forgetting analytics to permanently expand your vocabulary.
        </p>

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleLaunchDemo}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-sm shadow-2xl shadow-primary-600/40 hover:shadow-primary-600/60 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-3"
          >
            <Play className="h-4 w-4 fill-white" />
            <span>Start Learning Free</span>
          </button>
          
          <Link
            to="/signup"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-card hover:bg-slate-800/80 border border-slate-700 text-white font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2"
          >
            <span>Create Free Account</span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>
        </div>

        {/* Core Learning Loop Interactive Demonstration */}
        <div className="mt-20 glass-card p-6 sm:p-8 rounded-3xl border border-slate-800/80 shadow-2xl relative">
          
          <div className="text-left mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">The Scientific Learning Engine</span>
              <h3 className="text-lg sm:text-xl font-bold font-display text-white mt-0.5">The 6-Phase LexiMind Mastery Loop</h3>
            </div>
            <span className="text-xs text-slate-400">Click any stage to preview telemetry</span>
          </div>

          {/* Stepper Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {loopSteps.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveLoopStep(idx)}
                className={`p-3.5 rounded-2xl text-left transition-all duration-200 border ${
                  activeLoopStep === idx
                    ? 'bg-primary-600/20 border-primary-500 shadow-lg shadow-primary-500/20 ring-1 ring-primary-400'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <span className="text-[10px] font-bold font-mono text-slate-400 block mb-1">{item.step}</span>
                <span className="text-xs font-bold text-white block truncate">{item.title}</span>
              </button>
            ))}
          </div>

          {/* Active Step Preview Box */}
          <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-slate-900/90 to-[#080B16] border border-slate-700/80 text-left flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-block text-[11px] font-bold px-3 py-1 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30">
                {loopSteps[activeLoopStep].badge}
              </span>
              <h4 className="text-xl font-bold font-display text-white">
                {loopSteps[activeLoopStep].title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
                {loopSteps[activeLoopStep].desc}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 w-full md:w-72 flex-shrink-0">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Live Demonstration</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Target Word:</span>
                  <span className="font-bold text-white">Meticulous</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Memory Anchor:</span>
                  <span className="font-semibold text-accent-400">Cricket Seam Inspection</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>SM-2 Interval:</span>
                  <span className="font-semibold text-emerald-400">Expanded to 2.0d</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </section>

      {/* Problem vs Solution Comparison Section */}
      <section id="comparison" className="py-20 px-6 max-w-7xl mx-auto relative z-10">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary-400">A Radical Evolution in EdTech</span>
          <h2 className="text-3xl sm:text-4xl font-black font-display text-white mt-2">
            Why Traditional Flashcards Fail Learners
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Static memorization ignores how synaptic pathways form. Here is how LexiMind reimagines the cognitive journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Traditional Flashcards */}
          <div className="glass-card p-8 rounded-3xl border border-rose-500/20 bg-gradient-to-b from-rose-950/10 to-slate-900/40 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
                <XCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-display">Traditional Flashcard Apps</h3>
                <p className="text-xs text-rose-400 font-medium">Asks only: "Do you remember this word?"</p>
              </div>
            </div>

            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>Isolated abstract definitions without sensory or personal hooks.</span>
              </li>
              <li className="flex items-start gap-3">
                <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>Random review queues that repeat words too early or way too late.</span>
              </li>
              <li className="flex items-start gap-3">
                <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>When you fail a word, it simply resets to step 1 without diagnosing why you forgot it.</span>
              </li>
              <li className="flex items-start gap-3">
                <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>Zero adaptation to whether you learn best via stories, sounds, or visual imagery.</span>
              </li>
            </ul>
          </div>

          {/* Recall AI / LexiMind */}
          <div className="glass-card p-8 rounded-3xl border border-primary-500/40 bg-gradient-to-b from-primary-950/30 via-slate-900/60 to-[#080B16] space-y-5 shadow-xl shadow-primary-500/10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary-500/20 text-primary-300 border border-primary-500/30">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-display">Recall AI (LexiMind)</h3>
                <p className="text-xs text-secondary-400 font-medium">Asks: "How well do YOU remember it, and how do we make it stick?"</p>
              </div>
            </div>

            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-200">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>AI Mnemonic Studio:</strong> Generates hooks tailored to your specific passions.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>SM-2 & Forgetting Radar:</strong> Mathematical interval timing based on true Ebbinghaus decay.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Memory Rescue:</strong> 7-step guided recovery flow when words reach high decay.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Memory DNA:</strong> Discovers whether you are a visual, context, or association learner.</span>
              </li>
            </ul>
          </div>

        </div>

      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto relative z-10 border-t border-slate-800">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-400">Signature Intelligence</span>
          <h2 className="text-3xl sm:text-4xl font-black font-display text-white mt-2">
            Engineered for Synaptic Stickiness
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Every feature is grounded in empirical learning science and generative AI.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: AI Mnemonic Studio */}
          <div className="glass-card glass-card-hover p-6 rounded-3xl border border-slate-800/80 space-y-4">
            <div className="p-3 rounded-2xl bg-primary-500/10 text-primary-400 border border-primary-500/20 w-fit">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white">AI Mnemonic Studio</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              Craft unforgettable memory techniques across 6 modalities: Word Association, Story, Visual Blueprint, Sound Rhyme, Funny Hooks, and Personal Passions.
            </p>
          </div>

          {/* Card 2: Forgetting Radar */}
          <div className="glass-card glass-card-hover p-6 rounded-3xl border border-slate-800/80 space-y-4">
            <div className="p-3 rounded-2xl bg-secondary-500/10 text-secondary-400 border border-secondary-500/20 w-fit">
              <Activity className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white">Forgetting Radar</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              Real-time decay tracking categorizes vocabulary into Low, Medium, High Risk, and Critical, empowering pre-emptive rescue before lapses happen.
            </p>
          </div>

          {/* Card 3: Memory DNA */}
          <div className="glass-card glass-card-hover p-6 rounded-3xl border border-slate-800/80 space-y-4">
            <div className="p-3 rounded-2xl bg-accent-500/10 text-accent-400 border border-accent-500/20 w-fit">
              <Dna className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white">Adaptive Memory DNA</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              Telemetric behavioral profiling determines whether you are an Association, Visual, Context, or Practice-Heavy learner, adapting future cues dynamically.
            </p>
          </div>

        </div>

      </section>

      {/* Final Call to Action */}
      <section className="py-24 px-6 max-w-5xl mx-auto text-center relative z-10">
        <div className="glass-card p-10 sm:p-14 rounded-3xl border border-primary-500/40 bg-gradient-to-br from-primary-950/50 via-slate-900/80 to-[#080B16] shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-3xl sm:text-5xl font-black font-display text-white tracking-tight">
            Ready to Build a Permanent Vocabulary?
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-light">
            Join thousands of learners, professionals, and hackathon competitors mastering words that never fade.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleLaunchDemo}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white font-bold text-sm shadow-xl shadow-primary-600/30 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Sparkles className="h-4 w-4" />
              <span>Launch 3-Min Hackathon Demo</span>
            </button>
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-card hover:bg-slate-800 text-white font-bold text-sm transition-all"
            >
              Sign Up With Email
            </Link>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-6 text-center text-xs text-slate-500">
        <p>© 2026 Recall AI (LexiMind AI). Production-Quality Hackathon MVP.</p>
      </footer>

    </div>
  );
};
