import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '../../store/playerStore';
import { useGameStore } from '../../store/gameStore';
import { useDevice } from '../../hooks/useDevice';
import HomePageDesktop from './desktop/HomePage.desktop';
import HomePageMobile from './mobile/HomePage.mobile';
import RulesModal from '../../components/modals/RulesModal';
import './Home.css';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isMobile } = useDevice();
  const { hasCompletedTutorial } = usePlayerStore();
  const { phase, surrenderGame } = useGameStore();
  const [isRulesOpen, setIsRulesOpen] = React.useState(false);

  // Reset match status if we are on Home page but game is technically "in progress"
  React.useEffect(() => {
    if (phase !== 'start_screen' && phase !== 'game_over') {
      surrenderGame();
    }
  }, [phase, surrenderGame]);

  const handleStartAIBattle = (difficulty: 'easy' | 'medium' | 'hard') => {
    navigate('/battle/arena', { state: { mode: 'vs_ai', difficulty } });
  };

  const handleStartPassPlay = () => {
    navigate('/battle/arena', { state: { mode: 'pass_play' } });
  };

  const handleStartTutorial = () => {
    navigate('/battle/arena', { state: { mode: 'vs_ai', difficulty: 'easy', isTutorial: true } });
  };

  const commonProps = {
    onStartAIBattle: handleStartAIBattle,
    onStartPassPlay: handleStartPassPlay,
    onStartTutorial: handleStartTutorial,
    onOpenRules: () => setIsRulesOpen(true),
    hasCompletedTutorial
  };

  return (
    <>
      {isMobile ? (
        <HomePageMobile {...commonProps} />
      ) : (
        <HomePageDesktop {...commonProps} />
      )}
      
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </>
  );
};

export default HomePage;
