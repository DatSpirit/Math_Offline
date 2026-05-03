/**
 * PAGE: Card Decks & Evolution (Desktop Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useDecksLogic } from '../../../hooks/useDecksLogic';
import Card from '../../../components/shared/Card';
import EvolutionModal from '../../../components/modals/EvolutionModal';
import { 
  ZapIcon, StarIcon, PackageIcon,
  ShieldIcon, InfoIcon, BookOpenIcon, ZapIcon as BoltIcon, AwardIcon
} from '../../../components/shared/Icons';
import { usePlayerStore } from '../../../store/playerStore';
import { RESONANCE_COMBOS } from '../../../data/resonanceData';
import { REWARD_SETS } from '../../../data/rewardSets';
import type { LibraryCard } from '../../../hooks/useDecksLogic';
import type { CollectionCard } from '../../../types/player.types';
import '../Decks.css';

const DesktopDecks: React.FC = () => {
  const d = useDecksLogic();

  return (
    <div className="flex flex-col h-screen overflow-hidden px-10 pt-0 pb-6 relative font-body selection:bg-primary-container">
      {/* Background Decor */}
      <div className="math-particle-decks text-8xl top-20 left-1/4 select-none">∫</div>
      <div className="math-particle-decks text-6xl top-60 right-1/4 select-none">δx</div>
      <div className="math-particle-decks text-9xl bottom-40 left-20 select-none">∂</div>
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>

      {/* Deselect Overlay (Only active when inspector is open) */}
      {d.selectedCardKey && (
        <div 
          className="fixed inset-0 z-10" 
          onClick={() => d.setSelectedCardKey(null)}
        />
      )}

      {d.showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={500}
          gravity={0.15}
          style={{ zIndex: 1200 }}
        />
      )}

      <AnimatePresence>
        {d.isEvolving && d.selectedCard && (
           <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-1000 bg-black/95 backdrop-blur-3xl flex flex-col items-center justify-center p-20"
          >
             {/* Circular Glow Effect */}
             <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
                <div className="w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] animate-pulse"></div>
             </div>

             <motion.div 
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 1, -1, 0],
                filter: ["drop-shadow(0 0 50px rgba(139,80,0,0.4))", "drop-shadow(0 0 100px rgba(139,80,0,0.8))", "drop-shadow(0 0 50px rgba(139,80,0,0.4))"]
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="scale-[3.5] mb-64"
            >
               <Card id="evolving-preview-desktop" {...d.selectedCard} value={d.selectedCard.value} isDraggable={false} stars={d.selectedCard.stars - 1} />
            </motion.div>

            <h3 className="text-5xl font-display font-black text-primary uppercase tracking-tighter mb-12 italic drop-shadow-[0_0_20px_rgba(139,80,0,0.5)] z-10">ĐANG CỘNG HƯỞNG NĂNG LƯỢNG...</h3>
            
            <div className="flex gap-8 mb-16 z-10">
              {Array.from({ length: 5 }).map((_, i) => {
                const isNewStar = i === d.selectedCard!.stars - 1;
                const isOldStar = i < d.selectedCard!.stars - 1;
                
                return (
                  <div key={i} className="relative w-24 h-24 flex items-center justify-center">
                    <StarIcon size={80} className="text-white/5 absolute" />
                    {isNewStar && (
                      <motion.div 
                        initial={{ clipPath: 'inset(100% 0 0 0)' }}
                        animate={{ clipPath: 'inset(0% 0 0 0)' }}
                        transition={{ duration: 5, ease: "linear" }}
                        className="absolute text-primary"
                      >
                        <StarIcon size={80} fill="currentColor" />
                      </motion.div>
                    )}
                    {isOldStar && (
                      <StarIcon size={80} className="text-primary absolute" fill="currentColor" />
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-white/40 font-black uppercase tracking-[0.6em] text-sm animate-pulse z-10">THE RITUAL OF ASCENSION IS IN PROGRESS</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-row gap-6 lg:gap-10 overflow-hidden relative z-20">
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0" onClick={(e) => e.stopPropagation()}>
          <header className="flex justify-between items-end mb-6 relative z-20 mt-10">
            <div>
              <h1 className="text-3xl lg:text-5xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">
                {d.activeTab === 'library' ? 'Thư Viện Thực Thể' : 
                 d.activeTab === 'owned' ? 'Kho Lưu Trữ' : 
                 d.activeTab === 'resonance' ? 'Cộng Hưởng Năng Lượng' : 'Thành Tựu Mastery'}
              </h1>
            </div>

            <div className="flex items-center gap-4">
               <div className="glass-panel px-4 py-2 rounded-xl shadow-sm border-2 border-white flex items-center gap-3">
                  <div className="flex flex-col text-right">
                     <span className="text-[8px] font-black text-primary/40 uppercase tracking-widest leading-none mb-1">Tiến trình khám phá</span>
                     <span className="font-display font-black text-xl text-primary font-mono leading-none">{usePlayerStore.getState().collection ? Object.keys(usePlayerStore.getState().collection).length : 0} <span className="text-primary/20">/ 56</span></span>
                  </div>
                  <div className="size-8 bg-primary/5 rounded-lg flex items-center justify-center border border-primary/10">
                     <PackageIcon size={16} className="text-primary" />
                  </div>
               </div>
            </div>
          </header>

          {/* Navigation & Filter Area */}
          <div className="flex flex-col gap-6 mb-8 relative z-20">
             {/* Primary Tabs */}
             <div className="flex flex-col gap-2">
                <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.3em] ml-4">Danh mục chính</span>
                <div className="flex flex-wrap bg-white/60 backdrop-blur-md p-1.5 rounded-[26px] border-2 border-black shadow-sm gap-1 w-fit">
                   {[
                      { id: 'library', name: 'Thư viện', icon: <BookOpenIcon size={16}/> },
                      { id: 'owned', name: 'Sở hữu', icon: <ShieldIcon size={16}/> },
                      { id: 'resonance', name: 'Cộng hưởng', icon: <ZapIcon size={16}/> },
                      { id: 'achievements', name: 'Thành tựu', icon: <AwardIcon size={16}/> }
                   ].map((tab) => (
                      <button 
                         key={tab.id}
                         onClick={() => d.setActiveTab(tab.id as 'library' | 'owned' | 'resonance' | 'achievements')}
                         className={`px-6 py-3 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 border-2 ${d.activeTab === tab.id ? 'bg-primary text-white border-black shadow-xl scale-105' : 'text-primary/40 border-transparent hover:text-primary hover:bg-primary/5 hover:border-primary/20'}`}
                      >
                         {tab.icon}
                         {tab.name}
                      </button>
                   ))}
                </div>
             </div>

             {/* Secondary Sorting (Only for Collection) */}
             {(d.activeTab === 'library' || d.activeTab === 'owned') && (
                <div className="flex flex-col gap-2">
                   <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.3em] ml-4">Sắp xếp theo</span>
                   <div className="flex flex-wrap bg-white/40 backdrop-blur-md p-1.5 rounded-[22px] border-2 border-black shadow-sm gap-1 w-fit">
                      {(['rarity', 'stars', 'level', 'value'] as const).map((sort) => (
                         <button 
                            key={sort}
                            onClick={() => d.setSortBy(sort)}
                            className={`px-3 lg:px-5 py-2.5 rounded-[16px] text-[8px] lg:text-[9px] font-black uppercase tracking-widest transition-all border ${d.sortBy === sort ? 'bg-primary/80 text-white border-black shadow-lg' : 'text-primary/30 border-transparent hover:text-primary hover:bg-primary/5 hover:border-primary/10'}`}
                         >
                            {sort === 'rarity' ? 'Độ hiếm' : sort === 'stars' ? 'Số sao' : sort === 'level' ? 'Cấp độ' : 'Giá trị'}
                         </button>
                      ))}
                   </div>
                </div>
             )}
          </div>

          {/* Collection Grid */}
          <div className="flex-1 overflow-y-auto no-scrollbar pr-4 pb-10">
            {d.activeTab === 'resonance' ? (
               <div className="flex flex-col gap-10">
                  {/* Resonance Combos Section */}
                  <div>
                     <h3 className="text-sm font-black text-primary/40 uppercase tracking-[0.4em] mb-6 ml-2">Cộng hưởng thực thể</h3>
                     <div className="grid grid-cols-2 gap-4">
                        {RESONANCE_COMBOS.map(combo => {
                           const isClaimed = usePlayerStore.getState().resonanceRewardsClaimed.includes(combo.id);
                           const canClaim = combo.requiredCards.every(val => 
                              Object.values(usePlayerStore.getState().collection).some(c => {
                                 const tc = c as LibraryCard;
                                 return tc.value === val && (!combo.requiredRarity || tc.rarity === combo.requiredRarity);
                              })
                           );
                           
                           return (
                              <div key={combo.id} className={`glass-panel p-6 rounded-[32px] border-2 transition-all shadow-sm ${isClaimed ? 'opacity-50 grayscale' : 'border-black'}`}>
                                 <div className="flex justify-between items-start mb-4">
                                    <div>
                                       <h4 className="text-xl font-black text-primary uppercase italic leading-none mb-1">{combo.name}</h4>
                                       <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${combo.difficulty === 'very_hard' ? 'bg-red-500 text-white' : combo.difficulty === 'hard' ? 'bg-amber-500 text-white' : 'bg-green-500 text-white'}`}>
                                          {combo.difficulty.replace('_', ' ')}
                                       </span>
                                    </div>
                                    <BoltIcon size={24} className={canClaim && !isClaimed ? 'text-amber-500 animate-pulse' : 'text-primary/10'} />
                                 </div>
                                 <p className="text-[10px] text-primary/60 font-bold mb-6 italic leading-relaxed">"{combo.description}"</p>
                                 <div className="flex justify-between items-center">
                                    <div className="flex flex-col">
                                       <span className="text-[8px] font-black text-primary/30 uppercase">Reward</span>
                                       <span className="text-xs font-black text-primary">{combo.rewards.coins.toLocaleString()} 🪙 / {combo.rewards.gems} 💎</span>
                                    </div>
                                    <button 
                                       disabled={!canClaim || isClaimed}
                                       onClick={() => {
                                          const res = usePlayerStore.getState().claimResonanceReward(combo.id);
                                          if (res.success) d.playSound('win');
                                       }}
                                       className={`px-6 py-2 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all border-2 border-black ${canClaim && !isClaimed ? 'bg-primary text-white shadow-lg scale-105' : 'bg-primary/5 text-primary/20 border-black/10'}`}
                                    >
                                       {isClaimed ? 'ĐÃ NHẬN' : 'NHẬN THƯỞNG'}
                                    </button>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  </div>

                  {/* Reward Sets Section (From src/data/rewardSets.ts) */}
                  <div>
                     <h3 className="text-sm font-black text-primary/40 uppercase tracking-[0.4em] mb-6 ml-2">Bộ sưu tập đặc biệt</h3>
                     <div className="grid grid-cols-2 gap-4">
                        {REWARD_SETS.map(set => {
                           const isClaimed = usePlayerStore.getState().libraryRewardsClaimed.includes(set.id); // Reusing claim store for simplicity
                           const canClaim = set.requirement(usePlayerStore.getState().collection as Record<string, CollectionCard>);
                           
                           return (
                              <div key={set.id} className={`glass-panel p-6 rounded-[32px] border-2 transition-all shadow-sm ${isClaimed ? 'opacity-50 grayscale' : 'border-black'}`}>
                                 <div className="flex justify-between items-start mb-4">
                                    <div>
                                       <h4 className="text-xl font-black text-primary uppercase italic leading-none mb-1">{set.name}</h4>
                                       <span className="text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest bg-primary/10 text-primary">Bộ sưu tập</span>
                                    </div>
                                    <AwardIcon size={24} className={canClaim && !isClaimed ? 'text-amber-500 animate-pulse' : 'text-primary/10'} />
                                 </div>
                                 <p className="text-[10px] text-primary/60 font-bold mb-6 italic leading-relaxed">"{set.description}"</p>
                                 <div className="flex justify-between items-center">
                                    <div className="flex flex-col">
                                       <span className="text-[8px] font-black text-primary/30 uppercase">Reward</span>
                                       <span className="text-xs font-black text-primary">{(set.reward.coins || 0).toLocaleString()} 🪙 / {set.reward.gems || 0} 💎</span>
                                    </div>
                                    <button 
                                       disabled={!canClaim || isClaimed}
                                       onClick={() => {
                                          // Note: This would need a specific action in playerStore, for now we simulate or use library claim
                                          // For production, add claimRewardSet to playerStore
                                          d.playSound(canClaim ? 'win' : 'loss');
                                       }}
                                       className={`px-6 py-2 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all border-2 border-black ${canClaim && !isClaimed ? 'bg-amber-500 text-white shadow-lg scale-105' : 'bg-primary/5 text-primary/20 border-black/10'}`}
                                    >
                                       {isClaimed ? 'ĐÃ NHẬN' : 'KHÁM PHÁ'}
                                    </button>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  </div>
               </div>
            ) : d.activeTab === 'achievements' ? (
               <div className="space-y-4">
                  {Object.entries(usePlayerStore.getState().collection).filter(([, c]) => (c as LibraryCard).rarity !== 'normal').map(([key, card]) => {
                     const typedCard = card as LibraryCard;
                     const mastery = usePlayerStore.getState().cardMastery[key] || { matchesPlayed: 0, completedLevels: [] };
                     return (
                        <div key={key} className="glass-panel p-6 rounded-[32px] border-2 border-white flex gap-6 items-center">
                           <div className="scale-[0.5] shrink-0">
                              <Card id={key + "_mastery"} {...typedCard} value={typedCard.value} isDraggable={false} />
                           </div>
                           <div className="flex-1">
                              <h4 className="text-xl font-black text-primary uppercase italic mb-2">{typedCard.name || key}</h4>
                              <div className="grid grid-cols-5 gap-2">
                                 {[1, 2, 3, 4, 5].map(lvl => {
                                    const isDone = mastery.completedLevels.includes(lvl);
                                    const req = lvl === 1 ? 10 : lvl === 2 ? 20 : lvl === 3 ? 50 : lvl === 4 ? 100 : 200;
                                    const canClaim = mastery.matchesPlayed >= req && !isDone;
                                    
                                    return (
                                       <button 
                                          key={lvl}
                                          onClick={() => usePlayerStore.getState().claimMasteryReward(key, lvl)}
                                          disabled={!canClaim || isDone}
                                          className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all ${isDone ? 'bg-primary/10 border-primary/20 opacity-50' : canClaim ? 'bg-amber-500 border-white text-white shadow-xl scale-105' : 'bg-white/40 border-white/20 opacity-30'}`}
                                       >
                                          <span className="text-[10px] font-black">L{lvl}</span>
                                          <span className="text-[7px] font-black uppercase">{isDone ? 'DONE' : `${mastery.matchesPlayed}/${req}`}</span>
                                       </button>
                                    );
                                 })}
                              </div>
                           </div>
                        </div>
                     );
                  })}
               </div>
            ) : (
               <div className="decks-bento-grid">
                  {d.collectionList.map(([key, card]) => {
                     const isNew = usePlayerStore.getState().newlyUnlockedCards.includes(key);
                     return (
                        <motion.div
                           key={key}
                           whileHover={{ scale: 1.05, y: -4 }}
                           onClick={(e) => {
                              e.stopPropagation();
                              d.setSelectedCardKey(key);
                              if (d.activeTab === 'library') usePlayerStore.getState().viewCardInLibrary(key);
                           }}
                           className={`relative group cursor-pointer transition-all duration-300 rounded-[32px] overflow-hidden bg-white border-2 border-black shadow-sm ${d.selectedCardKey === key ? 'ring-4 ring-primary ring-offset-2' : ''} ${card.isOwned ? 'opacity-100' : 'opacity-40 grayscale hover:grayscale-0'} ${card.rarity === 'ultra' ? 'glow-ur' : card.rarity === 'super' ? 'glow-super' : ''} ${isNew ? 'ring-2 ring-red-500 ring-offset-2' : ''}`}
                        >
                           {isNew && (
                              <div className="absolute top-4 right-4 z-20 size-3 bg-red-500 rounded-full border-2 border-white animate-ping" />
                           )}
                           
                           <div className="h-full flex flex-col items-center justify-center p-4">
                              <div className="scale-[0.85] mb-2">
                                 <Card id={key + "_bento"} {...card} value={card.value} isDraggable={false} />
                              </div>
                              <div className="text-center">
                                 <h5 className="text-[10px] font-black text-primary uppercase tracking-tighter leading-none">{card.name || key}</h5>
                                 <div className="flex justify-center gap-1 mt-1">
                                    {Array.from({ length: card.stars }).map((_, i) => <StarIcon key={i} size={8} className="text-primary/40" fill="currentColor" />)}
                                 </div>
                              </div>
                           </div>

                           {!card.isOwned && d.activeTab !== 'library' && (
                              <div className="absolute inset-0 bg-black/5 flex items-center justify-center">
                                 <div className="bg-black/60 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border border-black shadow-2xl">BỊ KHÓA</div>
                              </div>
                           )}
                        </motion.div>
                     );
                  })}
               </div>
            )}
          </div>
        </div>

        {/* Inspector Panel (Right Sticky) */}
        <AnimatePresence>
          {d.selectedCardKey && (
            <motion.aside 
              initial={{ opacity: 0, x: 100, width: 0 }}
              animate={{ opacity: 1, x: 0, width: window.innerWidth > 1600 ? 480 : 400 }}
              exit={{ opacity: 0, x: 100, width: 0 }}
              className="sticky top-10 flex flex-col gap-6 shrink-0 h-full pb-20 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
               <div className="inspector-hud flex-1 rounded-[48px] p-8 flex flex-col relative border-2 border-black bg-surface shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden">
                  {/* Premium Background Pattern */}
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-primary)_1px,_transparent_1px)] [background-size:24px_24px]"></div>
                  </div>

                  {/* Close Button - More Integrated */}
                  <button 
                    onClick={() => d.setSelectedCardKey(null)}
                    className="absolute top-6 right-6 z-50 size-10 bg-white rounded-full flex items-center justify-center border-2 border-black shadow-lg text-primary hover:bg-black hover:text-white hover:scale-110 active:scale-95 transition-all"
                  >
                    <span className="text-xl font-bold">✕</span>
                  </button>

                  {/* HUD Decorations - Subtle */}
                  <div className="absolute top-8 left-8 size-4 border-t-2 border-l-2 border-primary/20 pointer-events-none"></div>
                  <div className="absolute top-8 right-8 size-4 border-t-2 border-r-2 border-primary/20 pointer-events-none"></div>
                  <div className="absolute bottom-8 left-8 size-4 border-b-2 border-l-2 border-primary/20 pointer-events-none"></div>
                  <div className="absolute bottom-8 right-8 size-4 border-b-2 border-r-2 border-primary/20 pointer-events-none"></div>

                  {d.selectedCard && (() => {
                    const card = d.selectedCard;
                    return (
                    <div className="flex-1 flex flex-col relative z-10 h-full">
                        {/* Header Section - Leaner */}
                        <div className="mb-4 pt-2">
                           <div className="flex items-center gap-3 mb-2">
                              <div className="h-[2px] w-8 bg-primary/30"></div>
                              <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.4em]">Inspection Protocol</p>
                           </div>
                           <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 border border-primary/10 rounded-full">
                                 <InfoIcon size={12} className="text-primary/40" />
                                 <span className="text-[9px] font-black text-primary/60 uppercase">Data Confirmed</span>
                              </div>
                              <div className="flex items-center gap-1.5 px-3 py-1 bg-black text-white rounded-full border border-white/20">
                                 <span className="text-[8px] font-black text-white/40 uppercase">UID</span>
                                 <span className="text-[10px] font-mono font-bold">{d.selectedCardKey?.substring(0, 8).toUpperCase()}</span>
                              </div>
                           </div>
                        </div>

                        {/* Card Stage - Visual Focal Point */}
                        <div className="relative aspect-video bg-linear-to-b from-primary/10 to-transparent rounded-[40px] mb-6 flex items-center justify-center border-2 border-black shadow-inner overflow-hidden group">
                           {/* Dynamic Grid Background */}
                           <div className="absolute inset-0 opacity-10 [background-image:linear-gradient(to_right,#8b5000_1px,transparent_1px),linear-gradient(to_bottom,#8b5000_1px,transparent_1px)] [background-size:30px_30px]"></div>
                           
                           {/* Quantity Badge - Repositioned to Top Right for Visibility */}
                           <div className="absolute top-4 right-4 bg-black text-white px-3 py-1.5 rounded-xl border-2 border-white/20 font-black text-sm shadow-2xl z-40 animate-bounce-subtle">
                              x{card.count}
                           </div>

                           {/* Action Sidebar: Left (Level Up) */}
                           {card.isOwned && (
                              <div className="absolute left-4 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2">
                                 <motion.button
                                    whileHover={{ x: 3, scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={(e) => {
                                       e.stopPropagation();
                                       if (d.activeTab === 'library') {
                                          const res = usePlayerStore.getState().claimLibraryReward(d.selectedCardKey!);
                                          if (res.success) d.playSound('win');
                                       } else {
                                          d.handleLevelUp();
                                       }
                                    }}
                                    disabled={(d.activeTab === 'library' && usePlayerStore.getState().libraryRewardsClaimed.includes(d.selectedCardKey!)) || (d.activeTab !== 'library' && (card.level >= 50 || d.isEvolving))}
                                    className={`flex flex-col items-center gap-1.5 p-2 py-4 rounded-xl border-2 border-black shadow-xl transition-all ${d.activeTab === 'library' ? 'bg-linear-to-b from-amber-400 to-orange-500 text-white' : 'bg-primary text-white hover:bg-black'} disabled:grayscale disabled:opacity-30`}
                                 >
                                    <div className="size-6 bg-white/20 rounded-full flex items-center justify-center border border-white/30">
                                       {d.activeTab === 'library' ? <AwardIcon size={12} /> : <ZapIcon size={12} className="text-amber-300" />}
                                    </div>
                                    <span className="[writing-mode:vertical-lr] rotate-180 font-black text-[8px] uppercase tracking-widest">
                                       {d.activeTab === 'library' ? 'REWARD' : 'LEVEL UP'}
                                    </span>
                                    <div className="mt-1 flex flex-col items-center">
                                       <span className="text-[10px] font-black">
                                          {d.activeTab === 'library' ? '🎁' : `${d.getLevelUpCost(card.level)}`}
                                       </span>
                                    </div>
                                 </motion.button>
                              </div>
                           )}

                           {/* Main Card Container */}
                           <div className="scale-[1.6] drop-shadow-[0_25px_50px_rgba(0,0,0,0.4)] z-20">
                              <Card id="preview-inspector" {...card} value={card.value} isDraggable={false} />
                           </div>

                           {/* Action Sidebar: Right (Evolve) */}
                           {card.isOwned && card.rarity !== 'normal' && (
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2">
                                 <motion.button
                                    whileHover={{ x: -3, scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    disabled={card.stars >= 5 || d.isEvolving}
                                    onClick={(e) => { e.stopPropagation(); d.handleEvolve(); }}
                                    className={`flex flex-col items-center gap-1.5 p-2 py-4 rounded-xl border-2 border-black shadow-xl transition-all ${card.level >= (card.stars + 1) * 10 ? 'bg-amber-500 text-white hover:bg-black' : 'bg-white/40 text-black/20 border-black/10 cursor-not-allowed'}`}
                                 >
                                    <div className="size-6 bg-white/20 rounded-full flex items-center justify-center border border-white/30">
                                       <StarIcon size={12} className={card.level >= (card.stars + 1) * 10 ? "text-white" : ""} />
                                    </div>
                                    <span className="[writing-mode:vertical-lr] font-black text-[8px] uppercase tracking-widest">EVOLVE</span>
                                    <div className="mt-1 flex flex-col items-center">
                                       <span className="text-[8px] font-black opacity-60">LV.{(card.stars + 1) * 10}</span>
                                    </div>
                                 </motion.button>
                              </div>
                           )}
                        </div>

                        {/* Content Area - Scrollable */}
                        <div className="flex-1 overflow-y-auto no-scrollbar space-y-5 pr-1">
                           {/* Skill Card */}
                           <div className="bg-primary p-5 rounded-3xl border-2 border-black shadow-[0_12px_0_rgba(0,0,0,1)] relative overflow-hidden group/skill">
                              {/* Decorative corner icon */}
                              <div className="absolute top-0 right-0 size-16 bg-white/10 rounded-bl-[40px] flex items-center justify-center transition-transform group-hover/skill:scale-110">
                                 <ZapIcon size={32} className="text-white/20 translate-x-2 -translate-y-2" />
                              </div>

                              <div className="flex items-center gap-2 mb-3 relative z-10">
                                 <div className="size-6 bg-white/20 rounded-lg flex items-center justify-center border border-white/30">
                                    <ZapIcon size={12} className="text-amber-300" />
                                 </div>
                                 <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em]">Năng lực thực thể</span>
                              </div>

                              <h4 className="text-2xl font-black text-white uppercase tracking-tight mb-2 italic relative z-10 leading-tight">
                                 {card.abilityName || "Cơ Bản"}
                              </h4>
                              
                              <div className="p-4 bg-black/20 rounded-2xl border border-white/10 relative z-10">
                                 <p className="text-sm text-white/90 leading-relaxed font-medium italic">
                                    "{card.abilityDesc}"
                                 </p>
                              </div>
                           </div>

                           {/* Condition Card */}
                           <div className="bg-white p-5 rounded-3xl border-2 border-black shadow-[0_12px_0_rgba(0,0,0,1)] relative overflow-hidden group/cond">
                              <div className="flex items-center gap-2 mb-3 relative z-10">
                                 <div className="size-6 bg-amber-500/10 rounded-lg flex items-center justify-center border border-amber-500/30">
                                    <BoltIcon size={12} className="text-amber-600" />
                                 </div>
                                 <span className="text-[10px] font-black text-primary/40 uppercase tracking-[0.2em]">Điều kiện kích hoạt</span>
                              </div>

                              <h4 className="text-lg font-black text-primary uppercase tracking-tighter mb-2 italic relative z-10">Giao thức kích hoạt</h4>
                              
                              <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 flex items-start gap-3">
                                 <div className="mt-1 size-1.5 shrink-0 bg-amber-500 rounded-full animate-pulse"></div>
                                 <p className="text-xs text-primary/70 leading-relaxed font-bold italic">
                                    {card.activationCond || "Tự động: Kích hoạt khi xuất hiện trong biểu thức."}
                                 </p>
                              </div>
                           </div>

                           {/* Evolution Status Card */}
                           {card.rarity !== 'normal' && (
                               <div className="bg-surface-container p-5 rounded-3xl border-2 border-black shadow-[0_8px_0_rgba(0,0,0,0.15)] relative overflow-hidden">
                                 <div className="flex justify-between items-center mb-3">
                                    <div className="flex items-center gap-2">
                                       <span className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Tiến trình Thăng hoa</span>
                                    </div>
                                    <div className="px-2 py-0.5 bg-primary/10 rounded-md border border-primary/20">
                                       <span className="text-[10px] font-black text-primary">Lv.{card.level} <span className="text-primary/40">/ 50</span></span>
                                    </div>
                                 </div>
                                 
                                 <div className="relative h-4 bg-white rounded-full border-2 border-black overflow-hidden shadow-inner p-0.5">
                                    <motion.div 
                                       initial={{ width: 0 }}
                                       animate={{ width: `${(card.level / 50) * 100}%` }}
                                       transition={{ duration: 1, ease: "easeOut" }}
                                       className="h-full bg-linear-to-r from-primary via-amber-500 to-primary-fixed-dim rounded-full relative"
                                    >
                                       <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.2)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0.2)_75%,transparent_75%,transparent)] bg-[length:20px_20px] animate-[shimmer_2s_linear_infinite]"></div>
                                    </motion.div>
                                 </div>
                                 
                                 <div className="mt-3 flex justify-between">
                                    <div className="flex gap-1">
                                       {[...Array(5)].map((_, i) => (
                                          <StarIcon key={i} size={10} className={i < card.stars ? "text-amber-500 fill-amber-500" : "text-primary/10"} />
                                       ))}
                                    </div>
                                    <span className="text-[9px] font-black text-primary/40 uppercase italic">Maximum Power: LV.50</span>
                                 </div>
                              </div>
                           )}
                        </div>
                    </div>
                  )})()}
               </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Evolution Modal Integration */}
      {d.selectedCard && (
        <EvolutionModal 
          isOpen={d.isEvolutionModalOpen}
          onClose={() => d.setIsEvolutionModalOpen(false)}
          targetCard={d.selectedCard}
          targetKey={d.selectedCardKey!}
          onConfirm={d.executeInjection}
          neededPoints={d.getEvolutionProgress(d.selectedCard).needed}
          currentBankPoints={d.getEvolutionProgress(d.selectedCard).points}
          cost={d.getEvolutionCost(d.selectedCard.stars)}
        />
      )}
    </div>
  );
};

export default DesktopDecks;
