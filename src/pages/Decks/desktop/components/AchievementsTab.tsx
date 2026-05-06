import React from 'react';
import { TargetIcon, CoinIcon, GemIcon } from '../../../../components/shared/Icons';
import Card from '../../../../components/shared/Card';
import { usePlayerStore } from '../../../../store/playerStore';
import { MASTERY_MILESTONES } from '../../../../data/achievementData';
import type { LibraryCard } from '../../../../hooks/useDecksLogic';

interface AchievementsTabProps {
  handleClaimMasteryReward: (key: string, lvl: number) => void;
}

const AchievementsTab: React.FC<AchievementsTabProps> = ({ handleClaimMasteryReward }) => {
  const collection = usePlayerStore(state => state.collection);
  const cardMastery = usePlayerStore(state => state.cardMastery);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2 ml-2">
        <h3 className="text-sm font-black text-primary/60 uppercase tracking-[0.4em]">Thông thạo thực thể</h3>
      </div>

      {Object.entries(collection)
        .filter(([, c]) => {
          const rarity = (c as LibraryCard).rarity;
          return rarity === 'rare' || rarity === 'super' || rarity === 'ultra';
        })
        .map(([key, card]) => {
          const typedCard = card as LibraryCard;
          const mastery = cardMastery[key] || { matchesPlayed: 0, completedLevels: [] };
          
          return (
            <div key={key} className="relative group bg-white/40 backdrop-blur-md rounded-[50px] border-2 border-black p-4 pr-10 flex gap-8 items-center hover:bg-white/80 transition-all shadow-sm mb-6">
              {/* Card Preview */}
              <div className="shrink-0 scale-[0.7] -ml-6">
                 <div className="p-1 rounded-[24px] bg-white border-2 border-black shadow-xl">
                    <Card id={key + "_mastery"} {...typedCard} value={typedCard.value} isDraggable={false} />
                 </div>
              </div>

              {/* Info & Milestones */}
              <div className="flex-1 py-2">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-4xl font-black text-primary uppercase italic tracking-tighter leading-none mb-1">
                      {['+', '-', '*', '/'].includes(typedCard.value) ? 'PHÉP' : 'SỐ'} {typedCard.value}
                    </h4>
                    <p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest flex items-center gap-2">
                      <TargetIcon size={12} className="text-primary/20" />
                      NHIỆM VỤ: SỬ DỤNG THỰC THỂ NÀY TRONG CÁC TRẬN ĐẤU ĐỂ THĂNG TIẾN THÔNG THẠO
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="text-[8px] font-black text-primary/20 uppercase tracking-widest">TỔNG TRẬN ĐẤU</span>
                    <span className="text-3xl font-display font-black text-primary leading-none">{mastery.matchesPlayed}</span>
                  </div>
                </div>

                {/* Milestone Grid */}
                <div className="grid grid-cols-5 gap-3">
                  {MASTERY_MILESTONES.map(m => {
                    const isDone = mastery.completedLevels.includes(m.level);
                    const req = m.requirement;
                    const canClaim = mastery.matchesPlayed >= req && !isDone;
                    
                    const coins = m.rewards.coins;
                    const gems = m.rewards.gems;

                    return (
                      <div 
                        key={m.level}
                        className={`relative p-3 rounded-[30px] border-2 flex flex-col items-center gap-1 transition-all ${
                          isDone 
                            ? 'bg-green-500/5 border-green-500/20 opacity-60' 
                            : canClaim 
                              ? 'bg-white border-amber-500 shadow-[0_8px_20px_rgba(245,158,11,0.2)]' 
                              : 'bg-black/2 border-black/5'
                        }`}
                      >
                        <span className={`text-[9px] font-black italic tracking-tighter ${isDone ? 'text-green-600' : 'text-primary/40'}`}>
                          MỐC {m.level}
                        </span>
                        
                        <div className={`text-[10px] font-black ${isDone ? 'text-green-500' : 'text-primary/30'}`}>
                          {isDone ? 'COMPLETED' : `${mastery.matchesPlayed}/${req}`}
                        </div>

                        <div className="mt-1 flex flex-col items-center gap-0.5">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-black text-primary">{coins.toLocaleString()}</span>
                            <CoinIcon size={12} className="text-amber-600" />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-black text-primary">{gems}</span>
                            <GemIcon size={12} className="text-sky-500" />
                          </div>
                        </div>

                        {canClaim && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleClaimMasteryReward(key, m.level); }}
                            className="absolute inset-0 z-10 w-full h-full bg-amber-500/90 rounded-[30px] flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer group/btn"
                          >
                             <span className="text-white font-black text-[10px] uppercase tracking-widest group-hover/btn:scale-110 transition-transform">NHẬN THƯỞNG</span>
                          </button>
                        )}
                        
                        {canClaim && (
                          <div className="absolute -top-1 -right-1 size-3 bg-red-600 rounded-full border-2 border-white animate-bounce" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default AchievementsTab;
