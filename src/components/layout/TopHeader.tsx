/**
 * COMPONENT: TopHeader (Unified Command HUD)
 * A premium glassmorphism header used across all pages for consistent navigation.
 */
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { usePlayerStore } from '../../store/playerStore';
import { 
  CoinIcon, GemIcon, SwordIcon, ScrollIcon, 
  LayersIcon, CartIcon, ClockIcon, VolumeIcon, VolumeMuteIcon
} from '../shared/Icons';
import { useSound } from '../../hooks/useSound';
import ProfileSettingsModal from '../modals/ProfileSettingsModal';

const TopHeader: React.FC = () => {
  const { user } = useAuthStore();
  const { level, coins, gems, isMuted, toggleMute } = usePlayerStore();
  const { playSound } = useSound();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navItems = [
    { name: 'Chiến Đấu', path: '/', icon: SwordIcon },
    { name: 'Nhiệm Vụ', path: '/quests', icon: ScrollIcon },
    { name: 'Lịch Sử', path: '/history', icon: ClockIcon },
    { name: 'Bộ Bài', path: '/decks', icon: LayersIcon },
    { name: 'Cửa Hàng', path: '/shop', icon: CartIcon },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-60 bg-white/40 backdrop-blur-3xl border-b-4 border-white h-24 px-10 flex items-center justify-between shadow-2xl">
        {/* LEFT: Identity & Profile (Expanded for Name visibility) */}
        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { playSound('click'); setIsProfileOpen(true); }}
          className="flex items-center gap-5 bg-white/60 p-2.5 pr-8 rounded-[32px] border-2 border-white shadow-xl hover:bg-white/80 transition-all group min-w-[220px]"
        >
          <div className="size-14 bg-primary/10 rounded-2xl border-4 border-white flex items-center justify-center text-3xl shadow-lg group-hover:rotate-6 transition-transform shrink-0">
            {user?.avatar || '👤'}
          </div>
          <div className="flex flex-col items-start leading-tight overflow-hidden">
            <div className="flex items-center gap-2 mb-1.5">
               <span className="bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">LV.{level}</span>
            </div>
            <span className="text-base font-black text-primary italic uppercase tracking-tighter truncate w-full text-left">
              {user?.name || 'CHỈ HUY'}
            </span>
          </div>
        </motion.button>

        {/* CENTER: Premium Navigation Hub */}
        <nav className="hidden xl:flex items-center gap-3 bg-white/40 p-2 rounded-[32px] border-2 border-white/50 shadow-inner">
           {navItems.map((item) => (
             <NavLink 
               key={item.name}
               to={item.path}
               onClick={() => playSound('click')}
               className={({ isActive }) => `
                 flex items-center gap-3 px-8 py-3.5 rounded-[24px] transition-all duration-400 font-black uppercase text-[12px] tracking-[0.15em]
                 ${isActive 
                   ? 'bg-primary text-white shadow-[0_10px_30px_rgba(139,80,0,0.3)] scale-105 border-b-4 border-black/20' 
                   : 'text-primary/30 hover:text-primary hover:bg-white/60'}
               `}
             >
                <item.icon size={18} />
                <span>{item.name}</span>
             </NavLink>
           ))}
        </nav>

        {/* RIGHT: Economy & System (Polished) */}
        <div className="flex items-center gap-5">
           {/* Gold */}
           <div className="flex items-center gap-4 bg-white/60 px-6 py-3 rounded-[24px] border-2 border-white shadow-md">
              <div className="size-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                 <CoinIcon size={20} />
              </div>
              <span className="text-lg font-black text-primary italic">{(coins || 0).toLocaleString()}</span>
           </div>

           {/* Diamonds */}
           <div className="flex items-center gap-4 bg-white/60 px-6 py-3 rounded-[24px] border-2 border-white shadow-md">
              <div className="size-10 bg-sky-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
                 <GemIcon size={20} />
              </div>
              <span className="text-lg font-black text-primary italic">{(gems || 0).toLocaleString()}</span>
           </div>

           {/* Mute Toggle (HUD Style) */}
           <motion.button 
             whileTap={{ scale: 0.9 }}
             onClick={() => { playSound('click'); toggleMute(); }}
             className={`size-14 rounded-2xl flex items-center justify-center border-4 border-white shadow-xl transition-all ${
               isMuted ? 'bg-red-500 text-white' : 'bg-white/80 text-primary/40 hover:text-primary'
             }`}
           >
              {isMuted ? <VolumeMuteIcon size={24} /> : <VolumeIcon size={24} />}
           </motion.button>
        </div>
      </header>

      {/* Profile Modal */}
      <ProfileSettingsModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
};

export default TopHeader;
