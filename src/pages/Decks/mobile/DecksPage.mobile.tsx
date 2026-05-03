/**
 * PAGE: Card Decks & Evolution (Mobile Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useDecksLogic } from '../../../hooks/useDecksLogic';
import Card from '../../../components/shared/Card';
import EvolutionModal from '../../../components/modals/EvolutionModal';
import { 
  StarIcon, ChevronLeftIcon, TrophyIcon, InfoIcon, BookOpenIcon
} from '../../../components/shared/Icons';
import { RESONANCE_COMBOS } from '../../../data/resonanceData';
import type { ResonanceCombo } from '../../../data/resonanceData';
import { usePlayerStore } from '../../../store/playerStore';
import type { LibraryCard } from '../../../hooks/useDecksLogic';
import '../Decks.css';

const MobileDecks: React.FC = () => {
  const d = useDecksLogic();

  return (
    <div className="flex flex-col h-full bg-[#fcf9f2] relative font-body overflow-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] hologram-grid"></div>
      <div className="math-particle-decks text-4xl top-40 right-10 opacity-[0.05]">∫</div>
      <div className="math-particle-decks text-6xl bottom-60 left-10 opacity-[0.05]">δx</div>

      {d.showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={200} gravity={0.2} style={{ zIndex: 1200 }} />}

      {/* Premium HUD Header (Fixed) */}
      <div className="z-40 bg-[#fcf9f2]/80 backdrop-blur-xl px-5 pt-10 pb-4 border-b border-primary/5 shadow-sm shrink-0">
        <div className="flex justify-between items-center mb-4">
           <div>
              <h1 className="text-2xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">BỘ SƯU TẬP</h1>
              <p className="text-[8px] font-black text-primary/30 uppercase tracking-[0.3em] mt-1.5">Kho lưu trữ thực thể</p>
           </div>
           <div className="bg-white p-2.5 rounded-xl shadow-sm text-primary/40 border border-primary/5 flex items-center gap-2">
              <span className="text-[9px] font-black">{d.collectionList.filter(c => c[1].isOwned).length} / 56</span>
              <TrophyIcon size={16}/>
           </div>
        </div>

        {/* Category Tabs (Segmented Scrollable) */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
           {(['library', 'owned', 'resonance', 'achievements'] as const).map(f => (
              <button 
                key={f}
                onClick={() => d.setActiveTab(f)}
                className={`shrink-0 px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all relative ${d.activeTab === f ? 'bg-primary text-white shadow-lg' : 'bg-white text-primary/40 border border-primary/5'}`}
              >
                {f === 'library' ? 'Thư viện' : f === 'owned' ? 'Sở hữu' : f === 'resonance' ? 'Cộng hưởng' : 'Thành tựu'}
                {f === 'library' && usePlayerStore.getState().newlyUnlockedCards.length > 0 && (
                   <div className="absolute -top-1 -right-1 size-3 bg-red-500 rounded-full border-2 border-white animate-bounce" />
                )}
              </button>
           ))}
        </div>
      </div>

      {/* Scrollable Card Grid */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
        <div className="p-4">
           {/* Bento-style Grid */}
           <div className="grid grid-cols-2 gap-3">
              {d.activeTab === 'resonance' ? (
                 <div className="col-span-2 space-y-3">
                    {RESONANCE_COMBOS.map((combo: ResonanceCombo) => {
                       const isClaimed = usePlayerStore.getState().resonanceRewardsClaimed.includes(combo.id);
                       const canClaim = combo.requiredCards.every((val: string) => 
                          Object.values(usePlayerStore.getState().collection).some(c => 
                             (c as LibraryCard).value === val && (!combo.requiredRarity || (c as LibraryCard).rarity === combo.requiredRarity)
                          )
                       );
                       return (
                          <div key={combo.id} className={`bg-white p-5 rounded-[24px] border-2 transition-all ${isClaimed ? 'opacity-50 grayscale' : 'border-white'}`}>
                             <div className="flex justify-between items-start mb-3">
                                <div>
                                   <h4 className="text-sm font-black text-primary uppercase italic leading-none mb-1">{combo.name}</h4>
                                   <span className={`text-[7px] font-black px-2 py-0.5 rounded-full uppercase ${combo.difficulty === 'very_hard' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>{combo.difficulty}</span>
                                </div>
                                <button 
                                   disabled={!canClaim || isClaimed}
                                   onClick={() => {
                                      const res = usePlayerStore.getState().claimResonanceReward(combo.id);
                                      if (res.success) d.playSound('win');
                                   }}
                                   className={`px-4 py-2 rounded-lg font-black text-[8px] uppercase tracking-widest ${canClaim && !isClaimed ? 'bg-primary text-white animate-pulse shadow-lg scale-105' : 'bg-primary/5 text-primary/20'}`}
                                >
                                   {isClaimed ? 'ĐÃ NHẬN' : 'NHẬN'}
                                </button>
                             </div>
                          </div>
                       );
                    })}
                 </div>
              ) : d.activeTab === 'achievements' ? (
                 <div className="col-span-2 space-y-4">
                    {Object.entries(usePlayerStore.getState().collection).filter(([, c]) => (c as LibraryCard).rarity !== 'normal').map(([key, card]) => {
                       const typedCard = card as LibraryCard;
                       const mastery = usePlayerStore.getState().cardMastery[key] || { matchesPlayed: 0, completedLevels: [] };
                       return (
                          <div key={key} className="bg-white p-4 rounded-[24px] border-2 border-white flex gap-4 items-center">
                             <div className="scale-[0.4] shrink-0 -m-8">
                                <Card id={key + "_m_mst"} {...typedCard} value={typedCard.value} isDraggable={false} />
                             </div>
                             <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-primary uppercase italic mb-2 truncate">{typedCard.name || key}</h4>
                                <div className="flex gap-1 overflow-x-auto no-scrollbar">
                                   {[1, 2, 3, 4, 5].map(lvl => {
                                      const isDone = mastery.completedLevels.includes(lvl);
                                      const req = lvl === 1 ? 10 : lvl === 2 ? 20 : lvl === 3 ? 50 : lvl === 4 ? 100 : 200;
                                      const canClaim = mastery.matchesPlayed >= req && !isDone;
                                      return (
                                         <button 
                                            key={lvl}
                                            onClick={() => usePlayerStore.getState().claimMasteryReward(key, lvl)}
                                            className={`shrink-0 size-8 rounded-lg border-2 flex items-center justify-center text-[8px] font-black ${isDone ? 'bg-primary/10 border-primary/20' : canClaim ? 'bg-amber-500 border-white text-white' : 'bg-white border-primary/5 opacity-30'}`}
                                         >
                                            L{lvl}
                                         </button>
                                      );
                                   })}
                                </div>
                             </div>
                          </div>
                       );
                    })}
                 </div>
              ) : d.collectionList.map(([key, card]) => {
                 const isUltra = card.rarity === 'ultra';
                 const isNew = usePlayerStore.getState().newlyUnlockedCards.includes(key);

                 return (
                   <motion.div
                      key={key}
                      whileHover={{ scale: 1.02, y: -4 }}
                      onClick={() => {
                         d.setSelectedCardKey(key);
                         if (d.activeTab === 'library') usePlayerStore.getState().viewCardInLibrary(key);
                      }}
                      className={`relative group cursor-pointer transition-all duration-300 rounded-[32px] overflow-hidden ${isUltra ? 'decks-bento-item-large' : 'bg-white border-4 border-white shadow-sm'} ${d.selectedCardKey === key ? 'ring-4 ring-primary ring-offset-4' : ''} ${card.isOwned ? 'opacity-100' : 'opacity-40 grayscale hover:grayscale-0'} ${card.rarity === 'ultra' ? 'glow-ur' : card.rarity === 'super' ? 'glow-super' : ''} ${isNew ? 'ring-2 ring-red-500 ring-offset-2' : ''}`}
                   >
                      {isNew && (
                         <div className="absolute top-4 right-4 z-20 size-3 bg-red-500 rounded-full border-2 border-white animate-bounce" />
                      )}
                      
                      {isUltra ? (
                         <div className="flex h-full p-6 gap-6">
                            <div className="w-1/3 aspect-3/4 scale-[1.2] origin-center translate-x-4">
                               <Card id={key + "_bento"} {...card} value={card.value} isDraggable={false} />
                            </div>
                            <div className="flex-1 flex flex-col justify-center pl-4 pr-6">
                               <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest w-fit mb-4">Legendary</div>
                               <h4 className="text-2xl font-black text-primary italic uppercase tracking-tighter leading-none mb-2">{card.name}</h4>
                               <p className="text-[10px] text-primary/40 font-bold leading-tight mb-4 line-clamp-2 italic">"{card.flavorText}"</p>
                               <div className="flex items-center gap-4">
                                  <div className="flex gap-1 text-primary">
                                     {Array.from({ length: card.stars }).map((_, i) => <StarIcon key={i} size={12} fill="currentColor" />)}
                                  </div>
                                  <span className="text-[10px] font-black text-primary/30 uppercase tracking-widest">LV. {card.level}</span>
                                </div>
                            </div>
                         </div>
                      ) : (
                         <div className="h-full flex flex-col items-center justify-center p-4">
                            <div className="scale-[0.8] mb-2">
                               <Card id={key + "_bento"} {...card} value={card.value} isDraggable={false} />
                            </div>
                            <div className="text-center">
                               <h5 className="text-[10px] font-black text-primary uppercase tracking-tighter leading-none">{card.name || key}</h5>
                               <div className="flex justify-center gap-1 mt-1">
                                  {Array.from({ length: card.stars }).map((_, i) => <StarIcon key={i} size={8} className="text-primary/40" fill="currentColor" />)}
                               </div>
                            </div>
                         </div>
                      )}
                      
                      {!card.isOwned && (
                         <div className="absolute inset-0 bg-black/5 flex items-center justify-center">
                            <div className="bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-widest">BỊ KHÓA</div>
                         </div>
                      )}
                   </motion.div>
                 );
              })}
           </div>
        </div>
      </div>

      {/* Full Screen Inspector Overlay */}
      <AnimatePresence>
        {d.selectedCardKey && d.selectedCard && (
           <motion.div 
             initial={{ y: '100%' }} 
             animate={{ y: 0 }} 
             exit={{ y: '100%' }} 
             transition={{ type: 'spring', damping: 25, stiffness: 200 }} 
             className="fixed inset-0 z-100 bg-[#fcf9f2] flex flex-col"
           >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-6 border-b border-primary/5 bg-white/80 backdrop-blur-xl shrink-0">
                 <button onClick={() => d.setSelectedCardKey(null)} className="size-10 bg-gray-50 rounded-xl flex items-center justify-center text-primary/60 active:scale-90 transition-all">
                    <ChevronLeftIcon size={20} />
                 </button>
                 <div className="text-center">
                    <p className="text-[7px] font-black text-primary/40 uppercase tracking-[0.4em] mb-1">INSPECTION</p>
                    <h2 className="text-lg font-black text-primary italic uppercase tracking-tighter m-0">CHI TIẾT THỰC THỂ</h2>
                 </div>
                 <div className="size-10 bg-white rounded-xl flex items-center justify-center text-primary/20">
                    <InfoIcon size={20} />
                 </div>
              </div>

              {/* Inspector Body */}
              <div className="flex-1 overflow-y-auto px-5 py-6 relative">
                 <div className="inspector-hud absolute inset-0 opacity-10 pointer-events-none"></div>
                 
                 {/* Visual Preview */}
                 <div className="aspect-square bg-white rounded-[32px] mb-8 flex items-center justify-center relative overflow-hidden shadow-2xl border-4 border-white">
                    <div className="absolute inset-0 bg-linear-to-b from-primary/5 to-transparent"></div>
                    <div className="scale-[2.2] drop-shadow-[0_30px_60px_rgba(139,80,0,0.3)]">
                       <Card id="m-preview-inspector" {...d.selectedCard} value={d.selectedCard.value} isDraggable={false} />
                    </div>
                    
                    {/* Floating HUD Corners */}
                    <div className="hud-corner hud-corner-tl top-3! left-3!"></div>
                    <div className="hud-corner hud-corner-tr top-3! right-3!"></div>
                    <div className="hud-corner hud-corner-bl bottom-3! left-3!"></div>
                    <div className="hud-corner hud-corner-br bottom-3! right-3!"></div>

                    {/* Quick Stats Overlay */}
                    <div className="absolute bottom-4 left-6 flex flex-col">
                       <span className="text-[7px] font-black text-primary/40 uppercase tracking-widest">Power</span>
                       <span className="text-xl font-black text-primary italic">x{d.getStarMultiplier(d.selectedCard.stars, d.getEvolutionProgress(d.selectedCard).hasHalfStar)}</span>
                    </div>
                 </div>

                 {/* Info & Skills */}
                 <div className="text-center mb-8">
                    <h3 className="text-2xl font-black text-primary italic uppercase tracking-tighter leading-none mb-2">{d.selectedCard.name}</h3>
                    <div className="flex justify-center gap-1 mb-4">
                       {Array.from({ length: 5 }).map((_, i) => (
                          <StarIcon key={i} size={20} className={i < d.selectedCard!.stars ? 'text-amber-400' : 'text-primary/10'} fill="currentColor" />
                       ))}
                    </div>
                    <p className="text-primary/60 font-bold italic text-[10px] leading-relaxed px-4">"{d.selectedCard.flavorText}"</p>
                 </div>

                 {/* Ability Block */}
                 <div className="space-y-4">
                    <div className="bg-primary text-white p-5 rounded-[24px] shadow-xl shadow-primary/20">
                       <p className="text-[8px] font-black text-white/50 uppercase tracking-widest mb-1.5">Năng lực đặc biệt</p>
                       <h4 className="text-base font-black uppercase tracking-tighter mb-1.5 italic">{d.selectedCard.abilityName || "Cơ Bản"}</h4>
                       <p className="text-[10px] text-white/80 leading-relaxed font-medium italic">"{d.selectedCard.abilityDesc || "Thẻ bài nguyên bản với sức mạnh thuần túy."}"</p>
                    </div>

                    {/* Progress */}
                    {d.selectedCard.rarity !== 'normal' && (
                       <div className="bg-white p-5 rounded-[24px] shadow-sm border-2 border-white">
                          <div className="flex justify-between items-end mb-2.5">
                             <span className="text-[8px] font-black text-primary/40 uppercase tracking-widest">Tiến trình Level</span>
                             <span className="text-[10px] font-black text-primary">{d.selectedCard.level} / 50</span>
                          </div>
                          <div className="h-3 bg-primary/5 rounded-full overflow-hidden p-0.5 shadow-inner">
                             <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(d.selectedCard.level / 50) * 100}%` }}
                                className="h-full bg-linear-to-r from-primary to-primary-fixed-dim rounded-full progress-shimmer"
                             />
                          </div>
                       </div>
                    )}
                 </div>

                 {/* Actions */}
                 <div className="mt-8 pb-10">
                     {d.activeTab === 'library' && d.selectedCard.isOwned ? (
                        <div className="flex flex-col gap-2">
                           <motion.button 
                              whileTap={{ scale: 0.95 }}
                              disabled={usePlayerStore.getState().libraryRewardsClaimed.includes(d.selectedCardKey!)}
                              onClick={() => {
                                 const res = usePlayerStore.getState().claimLibraryReward(d.selectedCardKey!);
                                 if (res.success) d.playSound('win');
                              }}
                              className="w-full py-5 bg-linear-to-r from-amber-500 to-orange-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 disabled:grayscale disabled:opacity-40"
                           >
                              <BookOpenIcon size={16} />
                              {usePlayerStore.getState().libraryRewardsClaimed.includes(d.selectedCardKey!) ? 'ĐÃ HỌC TẬP' : 'HỌC TẬP (+10K 🪙)'}
                           </motion.button>
                        </div>
                     ) : !d.selectedCard.isOwned ? (
                       <div className="p-6 bg-white rounded-[24px] border-4 border-white shadow-sm text-center">
                          <p className="text-[9px] font-black text-primary/40 uppercase tracking-[0.2em]">ENTITY LOCKED</p>
                       </div>
                    ) : d.selectedCard.rarity === 'normal' ? (
                       <div className="p-6 bg-white rounded-[24px] border-4 border-white shadow-sm text-center">
                          <p className="text-[9px] font-black text-primary/40 uppercase tracking-[0.2em]">ORIGINAL ENTITY</p>
                       </div>
                    ) : (
                       <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-2">
                             <motion.button 
                                whileTap={{ scale: 0.95 }}
                                onClick={d.handleLevelUp}
                                disabled={d.selectedCard.level >= 50 || d.isEvolving}
                                className="w-full py-4 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 disabled:grayscale disabled:opacity-30"
                             >
                                Nâng Cấp
                             </motion.button>
                             <p className="text-center text-[7px] font-black text-primary/40 uppercase tracking-widest">Cost: {d.getLevelUpCost(d.selectedCard.level)} 🪙</p>
                          </div>
                          <div className="flex flex-col gap-2">
                             <motion.button 
                                whileTap={{ scale: 0.95 }}
                                onClick={d.handleEvolve}
                                disabled={d.selectedCard.stars >= 5 || d.isEvolving}
                                className="w-full py-4 bg-amber-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-amber-500/20 disabled:grayscale disabled:opacity-30"
                             >
                                Tiến Hóa
                             </motion.button>
                             <p className="text-center text-[7px] font-black text-amber-600/40 uppercase tracking-widest">Req: LV.{(d.selectedCard.stars + 1) * 10}</p>
                          </div>
                       </div>
                    )}
                 </div>
              </div>

              {/* Evolution Ritual Overlay */}
              <AnimatePresence>
                 {d.isEvolving && (
                    <motion.div 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="absolute inset-0 z-200 bg-black/90 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center"
                    >
                       <motion.div 
                         animate={{ scale: [1, 1.1, 1], rotate: [0, 2, -2, 0] }}
                         transition={{ duration: 3, repeat: Infinity }}
                         className="scale-[2.0] mb-32"
                       >
                          <Card id="m-evolving-preview" {...d.selectedCard} value={d.selectedCard.value} isDraggable={false} stars={d.selectedCard.stars - 1} />
                       </motion.div>
                       <h3 className="text-xl font-black text-primary uppercase tracking-tighter mb-6 italic drop-shadow-[0_0_15px_rgba(139,80,0,0.5)]">ĐANG THĂNG HOA...</h3>
                       <div className="flex gap-3">
                          {Array.from({ length: 5 }).map((_, i) => (
                             <StarIcon key={i} size={28} className={i < d.selectedCard!.stars ? 'text-primary' : 'text-white/5'} fill="currentColor" />
                          ))}
                       </div>
                    </motion.div>
                 )}
              </AnimatePresence>
           </motion.div>
        )}
      </AnimatePresence>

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

export default MobileDecks;
