import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  Send,
  Sparkles,
  User,
  Volume2,
  HelpCircle,
  Play,
  RotateCcw,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { sound } from '../lib/sound';

interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  actions?: { label: string; action: string }[];
  suggestedWords?: { word: string; status: string }[];
}

export const AICoachPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'coach',
      text: `Hello ${user?.name || 'there'}! I am your **LexiMind AI Vocabulary Coach & Learning Scientist**. I'm actively monitoring your SM-2 retention curves and Memory DNA.\n\nHow can I sharpen your vocabulary retention today?`,
      actions: [
        { label: 'Which words should I practice today?', action: 'practice' },
        { label: 'Why do I keep forgetting words?', action: 'why' },
        { label: 'Quiz me on my active words', action: 'quiz' }
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isSending) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text
    };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsSending(true);

    try {
      const res = await api.post('/ai/coach', { message: text });
      const coachMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'coach',
        text: res.data.reply,
        actions: res.data.suggested_actions,
        suggestedWords: res.data.suggested_words_to_review
      };
      setMessages(prev => [...prev, coachMsg]);
      sound.playFlip();
    } catch {
      // Fallback
    } finally {
      setIsSending(false);
    }
  };

  const handleActionClick = (action: string, label: string) => {
    if (action.startsWith('/')) {
      navigate(action);
    } else {
      sendMessage(label);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto flex flex-col h-[calc(100vh-6rem)]">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/25">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display text-white">AI Personal Vocabulary Coach</h1>
            <p className="text-xs text-slate-400">Grounded with your live memory retention telemetry</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Online & Grounded</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-xs font-bold ${
              m.sender === 'user' ? 'bg-primary-600' : 'bg-gradient-to-tr from-primary-600 to-secondary-500 shadow-md'
            }`}>
              {m.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            <div className={`p-4 rounded-2xl max-w-xl text-xs sm:text-sm leading-relaxed ${
              m.sender === 'user'
                ? 'bg-primary-600 text-white rounded-tr-none'
                : 'glass-card border border-slate-800 text-slate-100 rounded-tl-none space-y-3'
            }`}>
              <div className="whitespace-pre-wrap font-light">
                {m.text}
              </div>

              {/* Action Buttons if coach */}
              {m.actions && m.actions.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {m.actions.map((act, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleActionClick(act.action, act.label)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-primary-600 text-xs font-semibold text-primary-300 hover:text-white border border-slate-700 hover:border-primary-500 transition-all flex items-center gap-1"
                    >
                      <span>{act.label}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isSending && (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-primary-600 flex items-center justify-center text-white">
              <Bot className="h-4 w-4 animate-spin" />
            </div>
            <div className="glass-card p-3 rounded-2xl text-xs text-slate-400">
              Analyzing memory telemetry and crafting guidance...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="py-2 flex items-center gap-2 overflow-x-auto text-xs pb-2">
        <span className="text-slate-500 font-bold whitespace-nowrap text-[11px]">Quick Prompts:</span>
        <button
          onClick={() => sendMessage("Which words should I practice today and why?")}
          className="px-3 py-1 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 whitespace-nowrap"
        >
          🎯 Which words to practice today?
        </button>
        <button
          onClick={() => sendMessage("Why do I keep forgetting words?")}
          className="px-3 py-1 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 whitespace-nowrap"
        >
          🧠 Why do I forget words?
        </button>
        <button
          onClick={() => sendMessage("Quiz me on an advanced word")}
          className="px-3 py-1 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 whitespace-nowrap"
        >
          ⚡ Quick active recall challenge
        </button>
      </div>

      {/* Input Bar */}
      <form onSubmit={(e) => { e.preventDefault(); sendMessage(inputMessage); }} className="flex items-center gap-2 pt-2">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Ask your AI Vocabulary Coach anything..."
          className="glass-input flex-1 px-4 py-3 rounded-2xl text-xs sm:text-sm"
        />
        <button
          type="submit"
          disabled={!inputMessage.trim() || isSending}
          className="p-3 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white shadow-lg disabled:opacity-40 transition-all"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

    </div>
  );
};
