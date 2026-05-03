import React, { useState, useEffect } from 'react';
import DesktopCampaign from './desktop/CampaignMapPage.desktop';
import MobileCampaign from './mobile/CampaignMapPage.mobile';

const CampaignMapPage: React.FC = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile ? <MobileCampaign /> : <DesktopCampaign />;
};

export default CampaignMapPage;
