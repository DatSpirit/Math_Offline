import React from 'react';
import { useDevice } from '../../hooks/useDevice';
import DesktopShopPage from './desktop/ShopPage.desktop';
import MobileShopPage from './mobile/ShopPage.mobile';
import { usePlayerStore } from '../../store/playerStore';
import LoadingScreen from '../../components/shared/LoadingScreen.tsx';

const ShopPage: React.FC = () => {
  const { isMobile } = useDevice();
  const hasHydrated = usePlayerStore(s => s.hasHydrated);

  if (!hasHydrated) return <LoadingScreen message="Đang nạp cửa hàng..." />;

  return isMobile ? <MobileShopPage /> : <DesktopShopPage />;
};

export default ShopPage;
