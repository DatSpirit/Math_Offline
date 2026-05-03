import React from 'react';
import { useDevice } from '../../hooks/useDevice';
import DesktopGamePage from './desktop/GamePage.desktop.tsx';
import MobileGamePage from './mobile/GamePage.mobile.tsx';

const GamePage: React.FC = () => {
  const { isMobile } = useDevice();

  return isMobile ? <MobileGamePage /> : <DesktopGamePage />;
};

export default GamePage;
