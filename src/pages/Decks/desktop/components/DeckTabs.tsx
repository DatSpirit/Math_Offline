import React from 'react';
import { BookOpenIcon, ShieldIcon, ZapIcon, AwardIcon } from '../../../../components/shared/Icons';

interface DeckTabsProps {
  activeTab: 'library' | 'owned' | 'resonance' | 'achievements';
  setActiveTab: (tab: 'library' | 'owned' | 'resonance' | 'achievements') => void;
  notifications: {
    library: boolean;
    resonance: boolean;
    achievements: boolean;
  };
}

const DeckTabs: React.FC<DeckTabsProps> = ({ activeTab, setActiveTab, notifications }) => {
  const tabs = [
    { id: 'library', label: 'Thư viện', icon: BookOpenIcon, notify: notifications.library },
    { id: 'owned', label: 'Sở hữu', icon: ShieldIcon, notify: false },
    { id: 'resonance', label: 'Cộng hưởng', icon: ZapIcon, notify: notifications.resonance },
    { id: 'achievements', label: 'Thành tựu', icon: AwardIcon, notify: notifications.achievements },
  ] as const;

  return (
    <div className="flex gap-2 p-1 bg-black/5 rounded-[24px] w-fit mb-8 border border-black/5">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`
            relative flex items-center gap-3 px-6 py-3 rounded-[20px] transition-all duration-500 group
            ${activeTab === tab.id 
              ? 'bg-white shadow-lg shadow-primary/10 text-primary translate-y-[-2px]' 
              : 'text-primary/40 hover:text-primary hover:bg-white/50'}
          `}
        >
          <tab.icon size={18} className={activeTab === tab.id ? 'text-primary' : 'text-primary/40 group-hover:text-primary'} />
          <span className="text-xs font-black uppercase tracking-widest">{tab.label}</span>
          
          {/* Notification Dot */}
          {tab.notify && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white"></span>
            </span>
          )}

          {/* Active Indicator Line */}
          {activeTab === tab.id && (
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-full" />
          )}
        </button>
      ))}
    </div>
  );
};

export default DeckTabs;
