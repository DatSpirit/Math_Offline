import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useEffect } from 'react';

import Layout from './components/layout/Layout';
import HomePage from './pages/Home/HomePage';
import GamePage from './pages/Game/GamePage';
import QuestsPage from './pages/Quests/QuestsPage';
import DecksPage from './pages/Decks/DecksPage';
import ShopPage from './pages/Shop/ShopPage';
import HistoryPage from './pages/History/HistoryPage';
import ErrorBoundary from './components/shared/ErrorBoundary';
import OnboardingPage from './pages/Onboarding/OnboardingPage';
import CampaignMapPage from './pages/Home/CampaignMapPage';
import { useAuthStore } from './store/authStore';
import { usePlayerStore } from './store/playerStore';
import { useSound } from './hooks/useSound';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/onboarding" />;
}

function App() {
  const { checkAndResetQuests } = usePlayerStore();
  const { isAuthenticated } = useAuthStore();
  const { playBGM } = useSound();
  const { isLiteMode } = usePlayerStore();

  useEffect(() => {
    if (isLiteMode) {
      document.body.classList.add('lite-mode');
    } else {
      document.body.classList.remove('lite-mode');
    }
  }, [isLiteMode]);


  useEffect(() => {
    checkAndResetQuests();
    
    const handleFirstInteraction = () => {
      if (isAuthenticated) {
        playBGM();
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    
    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [checkAndResetQuests, isAuthenticated, playBGM]);

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route 
            path="/onboarding" 
            element={isAuthenticated ? <Navigate to="/" /> : <OnboardingPage />} 
          />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<HomePage />} />
            <Route path="battle/arena" element={<GamePage />} />
            <Route path="quests" element={<QuestsPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="decks" element={<DecksPage />} />
            <Route path="shop" element={<ShopPage />} />
            <Route path="campaign" element={<CampaignMapPage />} />
          </Route>
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;

