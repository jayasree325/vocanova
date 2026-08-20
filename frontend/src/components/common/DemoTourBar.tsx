import React from 'react';
import { ChevronLeft, ChevronRight, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { useDemoTour, TOUR_STEPS } from '../../context/DemoTourContext';

export const DemoTourBar: React.FC = () => {
  const { isTourActive, currentStepIndex, currentStep, nextStep, prevStep, stopTour, goToStep } = useDemoTour();

  if (!isTourActive) return null;

  const progressPercent = Math.round(((currentStepIndex + 1) / TOUR_STEPS.length) * 100);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-primary-500/40 shadow-2xl shadow-primary-500/20 p-4 transition-all duration-300 animate-in fade-in slide-in-from-bottom-5">
      
      {/* Progress Bar */}
      <div className="w-full bg-slate-800 h-1 rounded-full mb-3 overflow-hidden">
        <div
          className="bg-gradient-to-r from-primary-500 via-secondary-400 to-accent-400 h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        
        {/* Left info */}
        <div className="flex items-start gap-3 flex-1">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-500 flex items-center justify-center flex-shrink-0 text-white shadow-md">
            <Sparkles className="h-5 w-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30 font-bold uppercase tracking-wider">
                {currentStep.badge}
              </span>
              <h4 className="text-sm font-bold text-white tracking-tight">
                {currentStep.title}
              </h4>
              <span className="text-xs text-slate-400 font-mono">
                ({currentStepIndex + 1}/{TOUR_STEPS.length})
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed max-w-2xl">
              {currentStep.description}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={prevStep}
            disabled={currentStepIndex === 0}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition-colors flex items-center gap-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          <button
            onClick={nextStep}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-primary-600 to-secondary-500 hover:from-primary-500 hover:to-secondary-400 text-white shadow-md shadow-primary-500/20 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <span>{currentStepIndex === TOUR_STEPS.length - 1 ? 'Finish Tour' : 'Next Step'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={stopTour}
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Exit Demo Tour"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
