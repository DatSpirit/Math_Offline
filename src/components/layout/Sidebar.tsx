/**
 * ORGANISM: Sidebar Navigation
 * SKILL_UI: State-Driven UI — hides when in arena (Layout handles this).
 * Converted from inline styles to Tailwind + CSS vars.
 * Added framer-motion micro-interactions.
 */
import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { usePlayerStore } from '../../store/playerStore';
import { useAuthStore } from '../../store/authStore';
import type { Quest, Achievement } from '../../types/player.types';
import {
  SwordIcon, ScrollIcon, LayersIcon, CartIcon,
  CoinIcon, ZapIcon, VolumeIcon, VolumeMuteIcon, ClockIcon,
} from '../shared/Icons';
import { useSound } from '../../hooks/useSound';
import ProfileSettingsModal from '../modals/ProfileSettingsModal';
import AchievementsModal from '../modals/AchievementsModal';


const NAV_ITEMS = [
  { name: 'Chiến Đấu', path: '/',        icon: SwordIcon  },
  { name: 'Nhiệm Vụ',  path: '/quests',  icon: ScrollIcon },
  { name: 'Lịch Sử',   path: '/history', icon: ClockIcon  },
  { name: 'Bộ Bài',    path: '/decks',   icon: LayersIcon },
  { name: 'Cửa Hàng',  path: '/shop',    icon: CartIcon   },
];


const Sidebar: React.FC = () => {
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = React.useState(false);
  const { phase } = useGameStore();
  const { level, coins = 0, activeQuests = [], performanceMode, isMuted, setPerformanceMode, toggleMute, achievements } = usePlayerStore();
  const { user } = useAuthStore();
  const { playSound } = useSound();

  const isMatchInProgress = phase !== 'start_screen' && phase !== 'game_over';
  const pendingQuests = activeQuests.filter((q: Quest) => q.completed && !q.claimed).length;

  return (
    <>
      <aside
        className="flex flex-col h-full z-40 shrink-0"
        style={{
          width: 224,
          minWidth: 224,
          background: 'var(--color-surface-dim)',
          borderRight: '2px solid var(--color-border)',
        }}
      >
        {/* ── Profile Button ── */}
        <div className="px-3 pt-5 pb-3" style={{ borderBottom: '2px solid var(--color-border)' }}>
          <motion.div
            whileHover={{ y: -2, boxShadow: 'var(--shadow-md)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { playSound('click'); setIsProfileOpen(true); }}
            className="w-full flex flex-col items-center text-center rounded-[20px] p-4 cursor-pointer border-none"
            style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-sm)' }}
            role="button"
            aria-label="Mở hồ sơ người chơi"
            tabIndex={0}
          >
            {/* Avatar */}
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-2"
              style={{
                background: '#ffdcbe',
                border: '2.5px solid var(--color-primary)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {user?.avatar || '👤'}
            </div>

            {/* Username */}
            <p
              className="font-black uppercase text-xs tracking-tight m-0"
              style={{ color: 'var(--color-primary)', letterSpacing: '-0.01em' }}
            >
              {user?.name || 'Chưa đăng nhập'}
            </p>


          {/* Level + Achievements badge row */}
          <div className="flex items-center gap-2 mt-1.5">
            <span
              className="text-white text-[9px] font-black px-3 py-0.5 rounded-full uppercase tracking-widest"
              style={{ background: 'var(--color-primary)' }}
            >
              LV{level}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); playSound('click'); setIsAchievementsOpen(true); }}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all hover:scale-105"
              style={{ background: 'rgba(245,158,11,0.12)', color: '#d97706' }}
              title="Huy Chương"
            >
              🏅 {achievements.filter((a: Achievement) => a.isUnlocked).length}
            </button>
          </div>
          </motion.div>
        </div>

        {/* ── In-Match Banner ── */}
        {isMatchInProgress && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mx-2.5 my-1.5 px-3 py-2 rounded-xl text-center text-[10px] font-black uppercase tracking-widest"
            style={{
              background: 'rgba(139, 80, 0, 0.10)',
              color: 'var(--color-primary)',
            }}
          >
            ⚔️ Đang trong trận
          </motion.div>
        )}

        {/* ── Navigation ── */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-0.5 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const disabled = isMatchInProgress && item.path !== '/';
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => !disabled && playSound('click')}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 14,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: 13,
                  textDecoration: 'none',
                  transition: 'all 0.15s',
                  color: isActive ? '#ffffff' : 'var(--color-text-muted)',
                  background: isActive ? 'var(--color-primary)' : 'transparent',
                  boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                  opacity: disabled ? 0.3 : 1,
                  pointerEvents: disabled ? 'none' : 'auto',
                })}
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      size={17}
                      style={{ color: isActive ? '#fff' : 'var(--color-primary)', flexShrink: 0 }}
                    />
                    <span style={{ flex: 1 }}>{item.name}</span>
                    {item.name === 'Nhiệm Vụ' && pendingQuests > 0 && (
                      <span
                        className="text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ background: 'var(--color-success)' }}
                      >
                        {pendingQuests}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* ── Footer ── */}
        <div className="px-2 pb-3 pt-2" style={{ borderTop: '2px solid var(--color-border)' }}>
          {/* Coin display */}
          <div
            className="flex items-center gap-2 px-3 py-2.5 rounded-2xl mb-2"
            style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-xs)' }}
          >
            <span style={{ color: '#f59e0b' }}><CoinIcon size={16} /></span>
            <span className="font-black text-sm" style={{ color: 'var(--color-text)' }}>
              {coins.toLocaleString()}
            </span>
          </div>

          {/* Controls row */}
          <div className="flex gap-1.5">
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => { 
                playSound('click'); 
                const nextMode = performanceMode === 'ECO' ? 'BALANCED' : performanceMode === 'BALANCED' ? 'ULTRA' : 'ECO';
                setPerformanceMode(nextMode);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border-none cursor-pointer transition-all"
              style={{
                background: performanceMode === 'ECO' ? '#d97706' : performanceMode === 'BALANCED' ? 'var(--color-primary)' : 'var(--color-primary-10)',
                color: performanceMode === 'ULTRA' ? 'var(--color-primary)' : '#fff',
              }}
              title="Thay đổi chất lượng đồ họa"
            >
              <ZapIcon size={11} />
              {performanceMode === 'ECO' ? 'ECO' : performanceMode === 'BALANCED' ? 'BALANCED' : 'ULTRA'}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => { playSound('click'); toggleMute(); }}
              className="w-9 flex items-center justify-center rounded-xl border-none cursor-pointer transition-all"
              style={{
                background: isMuted ? 'rgba(192, 57, 43, 0.10)' : 'var(--color-primary-10)',
                color: isMuted ? 'var(--color-danger)' : 'var(--color-primary)',
              }}
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {isMuted ? <VolumeMuteIcon size={14} /> : <VolumeIcon size={14} />}
            </motion.button>
          </div>

          <p
            className="text-center font-black uppercase mt-2.5"
            style={{ fontSize: 7, letterSpacing: '0.2em', opacity: 0.18, color: 'var(--color-text)' }}
          >
            Math Card Battle v2.0
          </p>
        </div>
      </aside>

      <ProfileSettingsModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
      <AchievementsModal
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
      />
    </>
  );
};

export default Sidebar;
