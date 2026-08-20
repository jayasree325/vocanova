import React, { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export interface TourStep {
  step: number;
  title: string;
  description: string;
  route: string;
  highlightSelector?: string;
  actionText?: string;
  badge: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    step: 1,
    title: "1. Personalized Executive Dashboard",
    description: "Welcome to Recall AI! The dashboard visualizes real-time retention, active streaks, daily learning plans, and cognitive memory health.",
    route: "/dashboard",
    badge: "Command Center"
  },
  {
    step: 2,
    title: "2. Immediate Memory Risk Detection",
    description: "Look at the 'Your Memory Today' widget: 3 critical words ('Meticulous', 'Ephemeral', 'Pernicious') are approaching high forgetting risk based on Ebbinghaus decay.",
    route: "/dashboard",
    badge: "Risk Telemetry"
  },
  {
    step: 3,
    title: "3. Inspect Difficult Vocabulary Card",
    description: "Opening word detail for 'Meticulous' to diagnose neural decay factors, past recall attempts, and current interval stability.",
    route: "/vocabulary/1",
    badge: "Diagnostic View"
  },
  {
    step: 4,
    title: "4. Memory Journey & Root Breakdown",
    description: "Notice the timeline: The user experienced a recall lapse 4 days ago. Abstract definition alone failed to stick.",
    route: "/vocabulary/1",
    badge: "Memory Journey"
  },
  {
    step: 5,
    title: "5. Launch AI Mnemonic Studio",
    description: "Transitioning to the AI Mnemonic Studio to craft cognitive memory anchors across 6 distinct modalities.",
    route: "/mnemonics",
    badge: "Generative AI"
  },
  {
    step: 6,
    title: "6. Personal Interest Mnemonic Generation",
    description: "Since the learner loves Cricket & Technology, AI generates a vivid Virat Kohli pitch inspection anchor to lock in 'Meticulous'.",
    route: "/mnemonics",
    badge: "Interest Alignment"
  },
  {
    step: 7,
    title: "7. Active Recall Spaced Review",
    description: "Entering the Smart Review Session with transparent 'Why am I seeing this word?' explainability.",
    route: "/review",
    badge: "Active Recall"
  },
  {
    step: 8,
    title: "8. Simulating a Recall Lapse",
    description: "When a student answers incorrectly or clicks 'Again', standard flashcards just restart. Recall AI triggers an intelligent intervention!",
    route: "/review",
    badge: "Learning Science"
  },
  {
    step: 9,
    title: "9. Signature Feature: Memory Rescue",
    description: "Memory Rescue steps in with a 7-step guided recovery flow to rebuild the decaying neural pathway.",
    route: "/rescue/1",
    badge: "Memory Rescue"
  },
  {
    step: 10,
    title: "10. Multi-Modal Sensory Re-anchoring",
    description: "AI delivers a simplified stem breakdown, fresh sound hook, and real-world engineering context.",
    route: "/rescue/1",
    badge: "Cognitive Recovery"
  },
  {
    step: 11,
    title: "11. Guided Mini-Quiz & Confidence Rating",
    description: "Learner tests their fresh understanding with an interactive scenario quiz and sets a 1-5 confidence rating.",
    route: "/rescue/1",
    badge: "Verification"
  },
  {
    step: 12,
    title: "12. Updated Memory Status & Decay Drop",
    description: "The forgetting risk immediately plummets from 78% down to 20% (Stable).",
    route: "/vocabulary/1",
    badge: "Risk Reversal"
  },
  {
    step: 13,
    title: "13. SM-2 Spaced Repetition Scheduling",
    description: "The engine calculates the next optimal review interval (2.0 days) to prevent future forgetting before it occurs.",
    route: "/vocabulary/1",
    badge: "Spaced Repetition"
  },
  {
    step: 14,
    title: "14. Signature Feature: Forgetting Radar",
    description: "Open the 360° Forgetting Radar: An interactive radar and danger-tier breakdown of all vocabulary words.",
    route: "/radar",
    badge: "Forgetting Radar"
  },
  {
    step: 15,
    title: "15. Pre-Emptive Rescue Queue",
    description: "The Radar enables learners to rescue words BEFORE they lapse, turning passive forgetting into active mastery.",
    route: "/radar",
    badge: "Predictive AI"
  },
  {
    step: 16,
    title: "16. Signature Feature: Memory DNA",
    description: "Open Memory DNA: The system analyzes response speeds, mnemonic preferences, and error patterns to compute a behavioral profile.",
    route: "/memory-dna",
    badge: "Memory DNA"
  },
  {
    step: 17,
    title: "17. Adaptive Personalization Engine",
    description: "Profile identified: 'Association Learner' (94% association score). The system automatically tailors future mnemonics and reviews to match.",
    route: "/memory-dna",
    badge: "Adaptive AI"
  },
  {
    step: 18,
    title: "18. Deep Memory Analytics",
    description: "Inspect the scientific analytics: Retention trends, vocabulary growth curves, weekly consistency, and mastery distribution.",
    route: "/analytics",
    badge: "Data Science"
  },
  {
    step: 19,
    title: "19. Measurable Long-Term Improvement",
    description: "87% average retention rate with 8 mastered words, proving that spaced repetition plus mnemonic anchoring prevents memory decay.",
    route: "/analytics",
    badge: "Mastery Proof"
  },
  {
    step: 20,
    title: "20. AI Personal Vocabulary Coach",
    description: "Launch the AI Vocabulary Coach: A conversational tutor with direct awareness of the learner's database telemetry.",
    route: "/coach",
    badge: "AI Tutor"
  },
  {
    step: 21,
    title: "21. Real-Time Grounded Querying",
    description: "Ask: 'Which words should I practice today and why?' Notice how the AI references real at-risk words ('Meticulous', 'Ephemeral')!",
    route: "/coach",
    badge: "Context Aware"
  },
  {
    step: 22,
    title: "22. The Future of Vocabulary Learning",
    description: "Traditional flashcards ask 'Do you remember this word?'. Recall AI asks 'How well do YOU remember this word, why are you forgetting it, and what is the best way to make it stick?'",
    route: "/dashboard",
    badge: "Full Learning Loop"
  }
];

interface DemoTourContextType {
  isTourActive: boolean;
  currentStepIndex: number;
  currentStep: TourStep;
  startTour: () => void;
  stopTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
}

const DemoTourContext = createContext<DemoTourContextType | undefined>(undefined);

export const DemoTourProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isTourActive, setIsTourActive] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const navigate = useNavigate();

  const startTour = () => {
    setIsTourActive(true);
    setCurrentStepIndex(0);
    navigate(TOUR_STEPS[0].route);
  };

  const stopTour = () => {
    setIsTourActive(false);
  };

  const nextStep = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      navigate(TOUR_STEPS[nextIdx].route);
    } else {
      setIsTourActive(false);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      navigate(TOUR_STEPS[prevIdx].route);
    }
  };

  const goToStep = (index: number) => {
    if (index >= 0 && index < TOUR_STEPS.length) {
      setCurrentStepIndex(index);
      navigate(TOUR_STEPS[index].route);
    }
  };

  return (
    <DemoTourContext.Provider
      value={{
        isTourActive,
        currentStepIndex,
        currentStep: TOUR_STEPS[currentStepIndex],
        startTour,
        stopTour,
        nextStep,
        prevStep,
        goToStep,
      }}
    >
      {children}
    </DemoTourContext.Provider>
  );
};

export const useDemoTour = () => {
  const context = useContext(DemoTourContext);
  if (!context) {
    throw new Error('useDemoTour must be used within a DemoTourProvider');
  }
  return context;
};
