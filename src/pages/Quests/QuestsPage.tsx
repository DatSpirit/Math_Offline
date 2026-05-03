import React from 'react';
import { useDevice } from '../../hooks/useDevice';
import DesktopQuestsPage from './desktop/QuestsPage.desktop';
import MobileQuestsPage from './mobile/QuestsPage.mobile';
import { usePlayerStore } from '../../store/playerStore';
import LoadingScreen from '../../components/shared/LoadingScreen.tsx';

const QuestsPage: React.FC = () => {
  const { isMobile } = useDevice();
  const hasHydrated = usePlayerStore(s => s.hasHydrated);

  if (!hasHydrated) return <LoadingScreen message="Đang nạp nhiệm vụ..." />;

  return isMobile ? <MobileQuestsPage /> : <DesktopQuestsPage />;
};

export default QuestsPage;
