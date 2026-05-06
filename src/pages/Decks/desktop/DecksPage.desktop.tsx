import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useDecksLogic } from '../../../hooks/useDecksLogic';
import Card from '../../../components/shared/Card';
import EvolutionModal from '../../../components/modals/EvolutionModal';
import RewardClaimModal from '../../../components/modals/RewardClaimModal';
import { usePlayerStore } from '../../../store/playerStore';
import { StarIcon } from '../../../components/shared/Icons';

// Modular Components
import DeckTabs from './components/DeckTabs';
import CardGridTab from './components/CardGridTab';
import ResonanceTab from './components/ResonanceTab';
import AchievementsTab from './components/AchievementsTab';
import CardInspector from './components/CardInspector';

import '../Decks.css';

const DecksPageDesktop: React.FC = () => {
  const d = useDecksLogic();
  const player = usePlayerStore();

  // Auto-close Inspector when switching to tabs that don't support it
  React.useEffect(() => {
    if (d.activeTab !== 'library' && d.activeTab !== 'owned') {
      d.setSelectedCardKey(null);
    }
  }, [d.activeTab, d]);

  return (
    <div className="min-h-screen deck-cream-bg text-primary font-display overflow-hidden flex flex-col relative">
      {/* Background Decorations */}
      <div className="math-particle-decks text-8xl top-20 left-1/4 select-none opacity-10">∫</div>
      <div className="math-particle-decks text-6xl top-60 right-1/4 select-none opacity-10">δx</div>
      <div className="math-particle-decks text-9xl bottom-40 left-20 select-none opacity-10">∂</div>
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>

      {/* Confetti Effect */}
      {d.showConfetti && <Confetti recycle={false} numberOfPieces={500} gravity={0.15} />}

      {/* Evolution Ritual Overlay */}
      <AnimatePresence>
        {(d.isEvolving || d.isEvolutionSuccess) && d.selectedCard && (
           <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-1000 bg-black/95 backdrop-blur-3xl flex flex-col items-center justify-center p-20 cursor-pointer"
            onClick={() => {
              if (d.isEvolutionSuccess) {
                d.setIsEvolving(false);
                d.setIsEvolutionSuccess(false);
                d.setShowConfetti(false);
              }
            }}
          >
             <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
                <div className={`w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] animate-pulse ${d.isEvolutionSuccess ? 'bg-amber-500/30' : ''}`}></div>
             </div>

             <motion.div 
              animate={d.isEvolutionSuccess ? {
                rotateY: [0, 360],
                scale: [1, 1.1, 1],
                filter: ["drop-shadow(0 0 50px rgba(245,158,11,0.6))", "drop-shadow(0 0 100px rgba(245,158,11,0.9))", "drop-shadow(0 0 50px rgba(245,158,11,0.6))"]
              } : { 
                scale: [1, 1.1, 1],
                rotate: [0, 1, -1, 0],
                filter: ["drop-shadow(0 0 50px rgba(139,80,0,0.4))", "drop-shadow(0 0 100px rgba(139,80,0,0.8))", "drop-shadow(0 0 50px rgba(139,80,0,0.4))"]
              }}
              transition={d.isEvolutionSuccess ? {
                rotateY: { duration: 4, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity },
                filter: { duration: 2, repeat: Infinity }
              } : { duration: 3, repeat: Infinity }}
              className="scale-[3.5] mb-64"
            >
               <Card id="evolving-preview-desktop" {...d.selectedCard} value={d.selectedCard.value} isDraggable={false} stars={d.isEvolutionSuccess ? d.selectedCard.stars : d.selectedCard.stars - 1} />
            </motion.div>

            {!d.isEvolutionSuccess ? (
              <>
                <h3 className="text-5xl font-display font-black text-primary uppercase tracking-tighter mb-12 italic drop-shadow-[0_0_20px_rgba(139,80,0,0.5)] z-10">ĐANG CỘNG HƯỞNG NĂNG LƯỢNG...</h3>
                
                <div className="flex gap-8 mb-16 z-10">
                  {Array.from({ length: 5 }).map((_, i) => {
                    /**
                     * LOGIC THĂNG HOA TUẦN TỰ (Sequential Evolution Logic)
                     * Hỗ trợ cả Sao Vàng và Sao Đỏ.
                     */
                    const isRedMode = d.selectedCard!.stars === 5 && d.previousStars === 5;
                    const newStarsGained = isRedMode 
                      ? (d.selectedCard!.redStars || 0) - d.previousRedStars 
                      : d.selectedCard!.stars - d.previousStars;
                    
                    const isNewStar = isRedMode
                      ? (i >= d.previousRedStars && i < (d.selectedCard!.redStars || 0))
                      : (i >= d.previousStars && i < d.selectedCard!.stars);
                      
                    const isOldStar = isRedMode
                      ? (i < d.previousRedStars)
                      : (i < d.previousStars);
                    
                    // Chia đều 7 giây cho tổng số sao mới nhận được
                    const durationPerStar = newStarsGained > 0 ? 7 / newStarsGained : 7;
                    const delay = isNewStar ? (isRedMode ? i - d.previousRedStars : i - d.previousStars) * durationPerStar : 0;
                    
                    const activeColor = isRedMode ? "text-red-600" : "text-primary";
                    const glowColor = isRedMode ? "rgba(239,68,68,0.8)" : "rgba(245,158,11,0.8)";
                    
                    return (
                      <div key={i} className="relative w-24 h-24 flex items-center justify-center">
                        {/* Nền: Nếu là Sao Đỏ thì nền là Sao Vàng (Primary), nếu là Sao Vàng thì nền là rỗng */}
                        {isRedMode ? (
                          <StarIcon size={80} className="text-primary/20 absolute" fill="currentColor" />
                        ) : (
                          <StarIcon size={80} className="text-white/5 absolute" />
                        )}
                        
                        {/* Hoạt ảnh lấp đầy cho các ngôi sao mới */}
                        {isNewStar && (
                          <motion.div 
                            initial={{ clipPath: 'inset(100% 0 0 0)', filter: `brightness(1) drop-shadow(0 0 0px ${glowColor})` }}
                            animate={{ 
                                clipPath: 'inset(0% 0 0 0)',
                                filter: [`brightness(1) drop-shadow(0 0 0px ${glowColor})`, `brightness(2) drop-shadow(0 0 25px ${glowColor})`]
                            }}
                            transition={{ 
                              clipPath: { duration: durationPerStar, delay, ease: "linear" },
                              filter: { duration: durationPerStar, delay, ease: "linear" }
                            }}
                            className={`absolute ${activeColor}`}
                          >
                            <StarIcon size={80} fill="currentColor" />
                          </motion.div>
                        )}
                        
                        {/* Hiển thị các ngôi sao đã có từ trước (không chạy hoạt ảnh) */}
                        {isOldStar && (
                          <StarIcon size={80} className={`${activeColor} absolute`} fill="currentColor" />
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-white/40 font-black uppercase tracking-[0.6em] text-sm animate-pulse z-10">THE RITUAL OF ASCENSION IS IN PROGRESS</p>
              </>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center z-10"
              >
                <h3 className="text-6xl font-display font-black text-amber-500 uppercase tracking-tighter mb-4 italic drop-shadow-[0_0_30px_rgba(245,158,11,0.6)]">THĂNG HOA THÀNH CÔNG!</h3>
                <p className="text-white/60 font-black uppercase tracking-[0.4em] text-lg mb-12">THỰC THỂ ĐÃ ĐẠT ĐẾN TẦNG THỨ MỚI</p>
                <motion.p 
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-amber-500/80 font-black uppercase tracking-[0.8em] text-sm"
                >
                  CHẠM ĐỂ TIẾP TỤC
                </motion.p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <header className="px-12 pt-12 pb-6 shrink-0 z-20">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
               <h1 className="text-5xl font-black tracking-tighter text-primary italic uppercase leading-none">
                  {d.activeTab === 'library' ? 'Thư Viện' : 
                   d.activeTab === 'owned' ? 'Kho Lưu Trữ' : 
                   d.activeTab === 'resonance' ? 'Cộng Hưởng' : 'Thành Tựu'}
               </h1>
            </div>
            <p className="text-xs font-black text-primary/40 uppercase tracking-[0.6em] ml-1">
               Danh mục chính
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md px-6 py-3 rounded-full border-2 border-black shadow-sm group hover:scale-105 transition-all">
               <span className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Khám phá</span>
               <div className="flex items-center gap-2">
                  <span className="text-2xl font-black italic">{player.libraryRewardsClaimed.length} / 56</span>
                  <div className="p-1.5 bg-primary/5 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                     <span className="text-sm">📦</span>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex px-12 pb-12 gap-8 overflow-hidden z-20">
        
        {/* Left Side: Navigation & Grid (Flexible Reflow) */}
        <main 
          className={`flex-1 flex flex-col min-w-0 transition-all duration-500 ease-[0.22,1,0.36,1] ${d.selectedCard ? 'mr-[500px]' : 'mr-0'}`} 
          onClick={() => d.setSelectedCardKey(null)}
        >
          
          {/* Tab Navigation & Sorting Bar */}
          <div className="flex flex-col gap-6 mb-8" onClick={(e) => e.stopPropagation()}>
            <DeckTabs 
              activeTab={d.activeTab} 
              setActiveTab={d.setActiveTab} 
              notifications={d.notifications} 
            />

            {/* Sorting Bar (Only for Library/Owned) */}
            {(d.activeTab === 'library' || d.activeTab === 'owned') && (
              <div className="flex items-center gap-4 bg-white/40 backdrop-blur-md p-1.5 rounded-[22px] border-2 border-black shadow-sm w-fit">
                <span className="text-[9px] font-black text-primary/30 uppercase tracking-widest ml-3">Sắp xếp:</span>
                {(['rarity', 'stars', 'level', 'value'] as const).map((sort) => (
                  <button 
                    key={sort}
                    onClick={() => d.setSortBy(sort)}
                    className={`px-5 py-2 rounded-[16px] text-[9px] font-black uppercase tracking-widest transition-all border ${d.sortBy === sort ? 'bg-primary text-white border-black shadow-lg scale-105' : 'text-primary/40 border-transparent hover:text-primary hover:bg-primary/5'}`}
                  >
                    {sort === 'rarity' ? 'Độ hiếm' : sort === 'stars' ? 'Số sao' : sort === 'level' ? 'Cấp độ' : 'Giá trị'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Grid Container */}
          <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar" onClick={(e) => e.stopPropagation()}>
            <AnimatePresence mode="wait">
              <motion.div
                key={d.activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {d.activeTab === 'library' || d.activeTab === 'owned' ? (
                  <CardGridTab 
                    cards={d.collectionList}
                    selectedCardKey={d.selectedCardKey}
                    onCardClick={d.setSelectedCardKey}
                    activeTab={d.activeTab}
                    isInspectorOpen={!!d.selectedCard}
                  />
                ) : d.activeTab === 'resonance' ? (
                  <ResonanceTab 
                    handleClaimResonanceReward={d.handleClaimResonanceReward} 
                  />
                ) : (
                  <AchievementsTab 
                    handleClaimMasteryReward={d.handleClaimMasteryReward} 
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Right Side: Inspector Panel (Premium HUD) */}
        <AnimatePresence>
          {d.selectedCard && (
             <motion.aside 
               key="inspector-panel"
               initial={{ opacity: 0, x: 100, scale: 0.9 }}
               animate={{ opacity: 1, x: 0, scale: 1 }}
               exit={{ opacity: 0, x: 100, scale: 0.9 }}
               transition={{ type: "spring", damping: 25, stiffness: 200 }}
               className="fixed top-1/2 -translate-y-1/2 right-[2vw] w-[30vw] min-w-[420px] max-w-[550px] max-h-[94vh] bg-[#2a2a24] z-100 shadow-[0_30px_100px_rgba(0,0,0,0.6)] border-4 border-black rounded-3xl inspector-hud flex flex-col overflow-hidden transition-all duration-300"
             >
               {/* Close Button - Integrated with HUD style */}
               <div className="absolute top-6 right-6 z-110">
                  <button 
                    onClick={() => d.setSelectedCardKey(null)}
                    className="size-12 flex items-center justify-center bg-black text-white rounded-2xl hover:scale-110 hover:rotate-90 transition-all shadow-[4px_4px_0_rgba(0,0,0,0.2)] active:scale-95 group"
                  >
                    <span className="text-2xl font-black group-hover:text-amber-500 transition-colors">✕</span>
                  </button>
               </div>

              <CardInspector 
                card={d.selectedCard}
                cardKey={d.selectedCardKey!}
                activeTab={d.activeTab}
                onLevelUp={d.handleLevelUp}
                onEvolve={d.handleEvolve}
                onClaimLibraryReward={d.handleClaimLibraryReward}
                isLibraryRewardClaimed={player.libraryRewardsClaimed.includes(d.selectedCardKey!)}
              />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      {d.selectedCard && (
        <EvolutionModal 
          isOpen={d.isEvolutionModalOpen}
          onClose={() => d.setIsEvolutionModalOpen(false)}
          targetCard={d.selectedCard}
          targetKey={d.selectedCardKey!}
          onConfirm={d.executeInjection}
          currentBankPoints={d.getEvolutionProgress(d.selectedCard).points}
          cost={d.getEvolutionCost(d.selectedCard.stars)}
        />
      )}

      <AnimatePresence>
        {d.rewardModal?.isOpen && (
          <RewardClaimModal 
            rewards={{
              coins: d.rewardModal.rewards.coins,
              gems: d.rewardModal.rewards.gems,
              cards: []
            }}
            onComplete={() => d.setRewardModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DecksPageDesktop;
