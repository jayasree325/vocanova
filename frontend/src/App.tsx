import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { DemoTourProvider } from './context/DemoTourContext';

import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LearnPage } from './pages/LearnPage';
import { SmartReviewPage } from './pages/SmartReviewPage';
import { MnemonicStudioPage } from './pages/MnemonicStudioPage';
import { ForgettingRadarPage } from './pages/ForgettingRadarPage';
import { MemoryRescuePage } from './pages/MemoryRescuePage';
import { MemoryDNAPage } from './pages/MemoryDNAPage';
import { VocabularyLibraryPage } from './pages/VocabularyLibraryPage';
import { WordDetailPage } from './pages/WordDetailPage';
import { ContextSwitchPage } from './pages/ContextSwitchPage';
import { MemoryStoryPage } from './pages/MemoryStoryPage';
import { AICoachPage } from './pages/AICoachPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';
import { DailyRecapPage } from './pages/DailyRecapPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <DemoTourProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />

              {/* Authenticated / App Layout Routes */}
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/learn" element={<LearnPage />} />
                <Route path="/daily-recap" element={<DailyRecapPage />} />
                <Route path="/review" element={<SmartReviewPage />} />
                <Route path="/mnemonics" element={<MnemonicStudioPage />} />
                <Route path="/vocabulary" element={<VocabularyLibraryPage />} />
                <Route path="/vocabulary/:id" element={<WordDetailPage />} />
                <Route path="/radar" element={<ForgettingRadarPage />} />
                <Route path="/rescue/:id" element={<MemoryRescuePage />} />
                <Route path="/context-switch" element={<ContextSwitchPage />} />
                <Route path="/memory-story" element={<MemoryStoryPage />} />
                <Route path="/memory-dna" element={<MemoryDNAPage />} />
                <Route path="/coach" element={<AICoachPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/achievements" element={<AchievementsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </DemoTourProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
