import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Lightbulb,
  Languages,
  BookMarked,
  ShieldAlert,
  Edit3,
  Save,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { api } from '../lib/api';
import { WordDetail } from '../types';
import { AudioButton } from '../components/common/AudioButton';
import { getStatusBadgeColor, getRiskBadgeColor } from '../lib/utils';
import { sound } from '../lib/sound';

export const WordDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const vocabId = parseInt(id || '1');
  const navigate = useNavigate();

  const [detail, setDetail] = useState<WordDetail | null>(null);
  const [personalNotes, setPersonalNotes] = useState<string>('');
  const [isSavingNotes, setIsSavingNotes] = useState<boolean>(false);
  const [notesSavedAlert, setNotesSavedAlert] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/vocabulary/${vocabId}`);
        setDetail(res.data);
        setPersonalNotes(res.data.user_vocab.personal_notes || '');
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [vocabId]);

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    try {
      await api.post(`/vocabulary/${vocabId}/note`, { notes: personalNotes });
      setNotesSavedAlert(true);
      sound.playCorrect();
      setTimeout(() => setNotesSavedAlert(false), 2500);
    } finally {
      setIsSavingNotes(false);
    }
  };

  if (loading || !detail) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-xl" />
        <div className="h-96 bg-slate-900 rounded-3xl" />
      </div>
    );
  }

  const uv = detail.user_vocab;
  const v = uv.vocabulary;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8 text-slate-100">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-black font-display text-white">{v.word}</h1>
            <AudioButton word={v.word} audioUrl={v.audio_url} size="md" />
            <span className="text-xs font-mono text-cyan-300 px-2.5 py-1 rounded-lg bg-[#0B0F19] border border-slate-800">
              {v.phonetic}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {v.part_of_speech} • {v.topic} • Difficulty: <strong className="text-white">{v.difficulty}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs px-3 py-1 rounded-full font-bold border ${getStatusBadgeColor(uv.status)}`}>
            Status: {uv.status.toUpperCase()}
          </span>
          <span className={`text-xs px-3 py-1 rounded-full font-bold border ${getRiskBadgeColor(uv.forgetting_risk >= 0.65 ? 'HIGH' : 'LOW')}`}>
            Decay Risk: {Math.round(uv.forgetting_risk * 100)}%
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols): Definitions, Active Mnemonic & Memory Journey */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Definitions Card */}
          <div className="bg-[#0F172A] p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
            <div className="bg-[#0B0F19] p-4 rounded-2xl border border-slate-800/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">Core Definition</span>
              <p className="text-base sm:text-lg text-white font-medium mt-1 leading-relaxed">
                {v.simple_meaning}
              </p>
            </div>

            <div className="bg-[#0B0F19] p-4 rounded-2xl border border-slate-800/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Detailed Meaning</span>
              <p className="text-xs sm:text-sm text-slate-200 font-normal mt-1 leading-relaxed">
                {v.detailed_meaning}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B0F19] border border-slate-800">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block mb-1">Example Usage</span>
              <p className="text-xs sm:text-sm text-slate-200 italic">"{v.example_sentence}"</p>
            </div>
          </div>

          {/* Active Mnemonic Card */}
          {detail.active_mnemonic && (
            <div className="bg-[#0F172A] p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-primary-300">
                  <Lightbulb className="h-4 w-4 text-accent-400" />
                  <span>{detail.active_mnemonic.title}</span>
                </div>
                <button
                  onClick={() => navigate(`/mnemonics?word_id=${v.id}`)}
                  className="text-[11px] text-primary-400 hover:text-primary-300 font-semibold"
                >
                  Change Anchor →
                </button>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium bg-[#0B0F19] p-4 rounded-2xl border border-slate-800/80">
                {detail.active_mnemonic.content}
              </p>
            </div>
          )}

          {/* Memory Journey Timeline */}
          <div className="bg-[#0F172A] p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold font-display text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary-400" />
              <span>Memory Journey Timeline</span>
            </h3>

            <div className="space-y-3 pl-2 border-l-2 border-primary-500/40">
              {(uv.memory_journey || [
                { event: 'Word Added', date: 'Initial', details: 'Added to learning catalog' }
              ]).map((item, idx) => (
                <div key={idx} className="relative pl-4">
                  <div className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary-500 ring-4 ring-[#080B16]" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{item.event}</span>
                    <span className="text-[10px] font-mono text-cyan-300">{item.date}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">{item.details}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (5 cols): Actions, Spaced Repetition Stats & Personal Notes */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Quick Action Hub */}
          <div className="bg-[#0F172A] p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Cognitive Actions</h3>
            
            <div className="space-y-2">
              <button
                onClick={() => navigate(`/review?word_id=${v.id}`)}
                className="w-full p-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 border border-primary-500/40 text-xs font-bold text-white flex items-center justify-between shadow-md transition-all"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent-400" />
                  <span>Practice Active Recall Now</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-white" />
              </button>

              <button
                onClick={() => navigate(`/mnemonics?word_id=${v.id}`)}
                className="w-full p-3 rounded-xl bg-[#0B0F19] hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-white flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-accent-400" />
                  <span>Generate Custom Mnemonics</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => navigate(`/context-switch?word_id=${v.id}`)}
                className="w-full p-3 rounded-xl bg-[#0B0F19] hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-white flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-cyan-400" />
                  <span>Explore 8 Context Domains</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => navigate(`/rescue/${v.id}`)}
                className="w-full p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-300 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  <span>Execute Memory Rescue</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-rose-400" />
              </button>
            </div>
          </div>

          {/* SM-2 Telemetry Card */}
          <div className="bg-[#0F172A] p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Spaced Repetition Telemetry</h3>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-[#0B0F19] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Stability Interval</span>
                <span className="text-sm font-bold font-mono text-white">{uv.interval_days} Days</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0F19] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Ease Factor (EF)</span>
                <span className="text-sm font-bold font-mono text-white">{uv.ease_factor}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0F19] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Successful Recalls</span>
                <span className="text-sm font-bold font-mono text-emerald-400">{uv.successful_recalls}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0F19] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Failed Lapses</span>
                <span className="text-sm font-bold font-mono text-rose-400">{uv.failed_recalls}</span>
              </div>
            </div>
          </div>

          {/* Personal Notes Card */}
          <div className="bg-[#0F172A] p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Edit3 className="h-3.5 w-3.5 text-primary-400" />
                <span>Personal Memory Notes</span>
              </h3>
              {notesSavedAlert && (
                <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Saved!
                </span>
              )}
            </div>

            <textarea
              value={personalNotes}
              onChange={(e) => setPersonalNotes(e.target.value)}
              placeholder="Add your own associations, real-life examples, or mnemonics..."
              rows={3}
              className="bg-[#0B0F19] text-[#F8FAFC] placeholder-slate-500 border border-slate-700 w-full p-3 rounded-xl text-xs resize-none focus:border-primary-500 focus:outline-none"
            />

            <button
              onClick={handleSaveNotes}
              disabled={isSavingNotes}
              className="w-full py-2 rounded-xl bg-[#0B0F19] border border-slate-700 hover:bg-slate-800 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isSavingNotes ? 'Saving...' : 'Save Notes'}</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
