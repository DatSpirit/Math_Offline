import React from 'react';
import { motion } from 'framer-motion';
import Card from '../../../../components/shared/Card';
import type { LibraryCard } from '../../../../hooks/useDecksLogic';
import {  } from '../../../../components/shared/Icons';
import { usePlayerStore } from '../../../../store/playerStore';

interface CardGridTabProps {
  cards: [string, LibraryCard][];
  selectedCardKey: string | null;
  onCardClick: (key: string) => void;
  activeTab: 'library' | 'owned' | 'resonance' | 'achievements';

  isInspectorOpen?: boolean;
}

const CardGridTab: React.FC<CardGridTabProps> = ({ 
  cards, 
  selectedCardKey, 
  onCardClick, 
  activeTab,

  isInspectorOpen
}) => {
  const libraryRewardsClaimed = usePlayerStore(state => state.libraryRewardsClaimed);

  // Dynamic grid column configuration
  const gridCols = isInspectorOpen 
    ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6" 
    : "grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-9";

  return (
    <div className={`grid ${gridCols} gap-6 pt-24 pb-12 justify-items-center transition-all duration-500`}>
      {cards.map(([key, card]) => {
        const isClaimable = activeTab === 'library' && card.isOwned && !libraryRewardsClaimed.includes(key);
        const isSelected = selectedCardKey === key;
        const isNew = usePlayerStore.getState().newlyUnlockedCards.includes(key);
        
        return (
          <div key={key} className="relative group">
            {/* Newly Unlocked Badge */}
            {isNew && (
              <div className="absolute -top-2 -left-2 z-50">
                <div className="bg-red-600 text-white text-[9px] font-black px-2.5 py-1 rounded-sm shadow-xl animate-pulse uppercase tracking-widest border-2 border-white/40">
                  NEW
                </div>
              </div>
            )}

            {/* Structured Grid Slot Outline (12px spacing from card) */}
            <div className={`p-[12px] rounded-xl border-2 transition-all duration-500 ${isSelected ? 'border-black bg-primary/5 shadow-2xl scale-110 z-20' : 'border-black/20 hover:border-black/40 bg-white/80 shadow-sm'}`}>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onCardClick(key)}
                className={`
                  relative cursor-pointer transition-all duration-300
                  ${isSelected ? 'z-30' : 'z-10'}
                  ${card.isOwned ? 'opacity-100' : 'opacity-40 grayscale hover:grayscale-0'}
                `}
                style={{ width: '100px', height: '140px' }}
              >

                {/* Reward Dot (Red Dot for claimable) */}
                {isClaimable && (
                   <div className="absolute -top-1 -right-1 z-60">
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600 border-2 border-white shadow-sm"></span>
                   </div>
                )}

                {/* Locked Overlay */}
                {!card.isOwned && activeTab !== 'library' && (
                   <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-20 rounded-[10px] overflow-hidden">
                      <div className="bg-black/80 text-white px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-[0.2em] border border-white/20 shadow-2xl -rotate-12">BỊ KHÓA</div>
                   </div>
                )}

                {/* Card Content with Rarity Glow */}
                <div className={`w-full h-full rounded-[10px] ${card.rarity === 'ultra' ? 'glow-ur' : card.rarity === 'super' ? 'glow-super' : card.rarity === 'rare' ? 'glow-rare' : ''}`}>
                  <Card 
                    id={key} 
                    {...card} 
                    isDraggable={false} 
                    isSelected={isSelected}
                  />
                </div>
              </motion.div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CardGridTab;
