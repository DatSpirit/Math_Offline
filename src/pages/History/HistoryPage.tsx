/**
 * PAGE: History (Responsive Entry Point)
 */
import React from 'react';
import { useDevice } from '../../hooks/useDevice';
import { usePlayerStore } from '../../store/playerStore';
import DesktopHistoryPage from './desktop/HistoryPage.desktop';
import MobileHistoryPage from './mobile/HistoryPage.mobile';
import LoadingScreen from '../../components/shared/LoadingScreen.tsx';

const HistoryPage: React.FC = () => {
  const { isMobile } = useDevice();
  const hasHydrated = usePlayerStore(s => s.hasHydrated);

  if (!hasHydrated) {
    return <LoadingScreen message="Đang nạp lịch sử đấu..." />;
  }

  return isMobile ? <MobileHistoryPage /> : <DesktopHistoryPage />;
};

export default HistoryPage;
