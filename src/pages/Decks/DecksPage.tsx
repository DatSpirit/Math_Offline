import React from 'react';
import { useDevice } from '../../hooks/useDevice';
import DesktopDecksPage from './desktop/DecksPage.desktop';
import MobileDecksPage from './mobile/DecksPage.mobile';

import { usePlayerStore } from '../../store/playerStore';
import LoadingScreen from '../../components/shared/LoadingScreen.tsx';

const DecksPage: React.FC = () => {
  const { isMobile } = useDevice();
  const hasHydrated = usePlayerStore(s => s.hasHydrated);

  if (!hasHydrated) return <LoadingScreen message="Đang nạp kho lưu trữ..." />;

  return isMobile ? <MobileDecksPage /> : <DesktopDecksPage />;
};

export default DecksPage;
