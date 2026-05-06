import React from 'react';
import { useDevice } from '../../hooks/useDevice';
import SummonPageDesktop from './desktop/SummonPage.desktop';
import SummonPageMobile from './mobile/SummonPage.mobile';

/**
 * BRIDGE COMPONENT: THƯ VIỆN SỐ HỌC
 * Tự động chuyển đổi giữa phiên bản Desktop (3D Bookshelf) và Mobile (Compact List)
 * dựa trên thiết bị của người dùng.
 */
const SummonPage: React.FC = () => {
  const { isMobile } = useDevice();

  return isMobile ? <SummonPageMobile /> : <SummonPageDesktop />;
};

export default SummonPage;
