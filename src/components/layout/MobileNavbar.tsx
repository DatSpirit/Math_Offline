import React from 'react';
import { NavLink } from 'react-router-dom';
import { SwordIcon, ScrollIcon, LayersIcon, CartIcon, ClockIcon, BookOpenIcon } from '../shared/Icons';
import { useSound } from '../../hooks/useSound';

const NAV_ITEMS = [
  { name: 'Nhiệm Vụ', path: '/quests', icon: ScrollIcon },
  { name: 'Bộ Bài', path: '/decks', icon: LayersIcon },
  { name: 'Đấu', path: '/', icon: SwordIcon },
  { name: 'Số Học', path: '/summon', icon: BookOpenIcon },
  { name: 'Lịch Sử', path: '/history', icon: ClockIcon },
  { name: 'Shop', path: '/shop', icon: CartIcon },
];


const MobileNavbar: React.FC = () => {
  const { playSound } = useSound();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 hud-glass px-2 pb-safe">
      <div className="flex items-center justify-around h-20">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={() => playSound('click')}
            className={({ isActive }) => `
              flex flex-col items-center justify-center gap-1 transition-all duration-300 relative px-4
              ${isActive ? 'text-primary scale-110' : 'text-gray-400 opacity-60'}
            `}
          >
            {({ isActive }) => (
              <>
                <div className={`p-2 rounded-2xl transition-all ${isActive ? 'bg-primary/10 shadow-lg shadow-primary/10' : ''}`}>
                  <item.icon size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest">{item.name}</span>
                {isActive && (
                    <div className="absolute -bottom-2 w-1 h-1 bg-primary rounded-full" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default MobileNavbar;
