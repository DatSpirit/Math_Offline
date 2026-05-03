/**
 * PAGE: Game Arena (Mobile Premium HUD)
 */
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DndContext, DragOverlay, closestCenter } from '@dnd-kit/core';
import { Flag, RefreshCw, Zap, X, Star, ArrowUp } from 'lucide-react';
import { useGameLogic } from '../../../hooks/useGameLogic';
import Card from '../../../components/shared/Card';
import BattleArena from '../../../components/game/BattleArena';
import RoundResult from '../../../components/modals/RoundResultModal';
import GameOver from '../../../components/modals/GameOverModal';
import TutorialOverlay from '../../../components/game/TutorialOverlay';
import DetailedHistory from '../../../components/game/DetailedHistory';
import PlayerSwitchOverlay from '../../../components/feedback/PlayerSwitchOverlay';
import FloatingPoints from '../../../components/feedback/FloatingPoints';
import ComboParticles from '../../../components/feedback/ComboParticles';
import AttackEffect from '../../../components/feedback/AttackEffect';
import { EmotePicker, EmoteDisplay } from '../../../components/game/EmoteSystem';
import { useAuthStore } from '../../../store/authStore';
import RulesModal from '../../../components/modals/RulesModal';
import '../Game.css';

const MobileGamePage: React.FC = () => {
  const g = useGameLogic();
  const { user } = useAuthStore();
  const [showTactics, setShowTactics] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  React.useEffect(() => {
    // LOCK VIEWPORT
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.height = '100%';

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    };
  }, []);

  const playerName = user?.name || 'BẠN';
  const player2Name = g.gameMode === 'pass_play' ? 'ĐỐI THỦ' : 'MÁY (AI)';

  return (
    <DndContext 
      sensors={g.sensors} 
      onDragStart={g.handleDragStart} 
      onDragEnd={g.handleDragEnd}
      collisionDetection={closestCenter}
    >
      <div 
        className={`min-h-screen w-full bg-[#fcf9f2] text-primary flex flex-col pt-0 px-4 pb-28 font-body overflow-hidden select-none touch-none relative ${g.shakeIntensity > 0 ? `shake-${g.shakeIntensity}` : ''}`}
        style={{ touchAction: 'none' }}
      >
        {/* Background Elements */}
        <div className="fixed inset-0 pointer-events-none opacity-5 hologram-grid"></div>
        
        <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />

        {/* Premium HUD: Header */}
        <header className="flex items-center justify-between mb-4 relative z-20">
          <div className="flex gap-2">
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => confirm('Đầu hàng?') && (g.surrenderGame(), g.navigate('/'))} 
              className="w-10 h-10 flex items-center justify-center hud-glass rounded-2xl text-rose-500 shadow-sm"
            >
              <Flag size={18}/>
            </motion.button>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsRulesOpen(true)}
              className="w-10 h-10 flex items-center justify-center hud-glass rounded-2xl text-primary font-black text-xl shadow-sm"
            >
              !
            </motion.button>
          </div>
          <div className="bg-primary/90 backdrop-blur-md px-6 py-2 rounded-full shadow-lg border border-white/20">
            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] italic">
              Lượt {g.currentTurn} / 6
            </span>
          </div>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowTactics(true)}
            className="px-4 py-2 hud-glass rounded-2xl text-[9px] font-black text-primary uppercase tracking-widest shadow-sm"
          >
            Chiến Thuật
          </motion.button>
        </header>

        {/* Spaceship HUD: Score & Timer */}
        <section className="relative z-20 mb-3">
          <div className="hud-glass rounded-[28px] p-4 flex items-center justify-between relative overflow-hidden border-2 border-white/50 shadow-lg max-h-24">
            <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent pointer-events-none"></div>
            
            {/* Player 2 */}
            <div className={`text-center transition-all ${g.activePlayer === 2 ? 'scale-105 opacity-100' : 'opacity-40 scale-95'}`}>
              <div className="absolute -top-10 left-0">
                <EmoteDisplay isOpponent />
              </div>
              <p className="text-[8px] font-black text-primary/60 uppercase tracking-widest mb-0.5">MÁY</p>
              <p className="text-3xl font-black italic hud-score-text text-primary leading-none">
                {g.player2Score}
              </p>
            </div>

            {/* Central Timer HUD */}
            <div className="relative">
              <div className={`size-16 rounded-full border-[3px] flex items-center justify-center relative bg-white/50 shadow-inner ${g.timeLeft <= 10 ? 'border-rose-500 animate-pulse' : 'border-primary/20'}`}>
                <svg className="absolute inset-0 size-full -rotate-90 p-0.5">
                  <motion.circle 
                    className={g.timeLeft <= 10 ? 'text-rose-500' : 'text-primary'}
                    cx="30" cy="30" fill="transparent" r="27" 
                    stroke="currentColor" 
                    strokeDasharray="170" 
                    animate={{ strokeDashoffset: 170 - (170 * g.timeLeft) / 60 }}
                    strokeWidth="4"
                    strokeLinecap="round"
                  ></motion.circle>
                </svg>
                <span className={`text-xl font-black italic ${g.timeLeft <= 10 ? 'text-rose-500' : 'text-primary'}`}>
                  {g.timeLeft === 999 ? '∞' : g.timeLeft}
                </span>
              </div>
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-primary px-2 py-0.5 rounded-full text-[7px] text-white font-black uppercase shadow-sm">TIME</div>
            </div>

            {/* Player 1 */}
            <div className={`text-center transition-all ${g.activePlayer === 1 ? 'scale-105 opacity-100' : 'opacity-40 scale-95'}`}>
              <div className="absolute -top-10 right-0">
                <EmoteDisplay />
              </div>
              <p className="text-[8px] font-black text-primary/60 uppercase tracking-widest mb-0.5">BẠN</p>
              <p className="text-3xl font-black italic hud-score-text text-primary leading-none">
                {g.player1Score}
              </p>
            </div>
          </div>
        </section>

        {/* Arena Layout */}
        <main className="flex-1 flex flex-col justify-center items-center py-2 relative z-10">
           <BattleArena
             currentTurn={g.currentTurn}
             playerSlots={g.activeSlots}
             onRemoveCard={(i) => g.removeCard(i)}
             liveResult={g.liveResult}
             liveError={g.displayError}
             history={g.history}
             onCardClick={g.handleCardInteraction}
             onOpenRules={() => setIsRulesOpen(true)}
           />
        </main>

        {/* Floating Controls & Hand Area */}
        <footer className="fixed bottom-0 left-0 right-0 p-4 pb-8 z-50">
          {/* Floating Emote Picker */}
          <div className="flex justify-center mb-4">
            <EmotePicker />
          </div>

          <div className="hud-glass rounded-[40px] p-5 space-y-6 border-2 border-white/50 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-primary/5 opacity-30 pointer-events-none"></div>
            
            {/* Action Row */}
            <div className="flex items-center gap-3 relative z-10">
              <div className="flex-1 flex gap-2">
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => g.activateMulligan()}
                  disabled={g.hasUsedMulligan || g.placedCards.length > 0 || g.isProcessing}
                  className="flex-1 py-3 hud-glass rounded-2xl text-[9px] font-black text-primary uppercase border border-primary/10 disabled:opacity-30 transition-all shadow-sm"
                >
                  <RefreshCw size={14} className="mx-auto mb-1 opacity-60"/>
                  Đổi Bài
                </motion.button>
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => g.activateWildcard()}
                  disabled={g.hasUsedWildcard || g.isProcessing}
                  className="flex-1 py-3 hud-glass rounded-2xl text-[9px] font-black text-primary uppercase border border-primary/10 disabled:opacity-30 transition-all shadow-sm"
                >
                  <Zap size={14} fill="currentColor" className="mx-auto mb-1 text-amber-500"/>
                  Kỹ Năng
                </motion.button>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => g.submitTurn()}
                disabled={!g.playValid || g.isProcessing}
                className={`flex-[1.5] py-5 rounded-2xl font-display font-black text-xs uppercase tracking-[0.2em] transition-all relative overflow-hidden btn-shimmer ${
                    (g.playValid && !g.isProcessing) ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-gray-100 text-gray-400'
                }`}
              >
                {g.isProcessing ? 'CHỜ XỬ LÝ...' : 'XÁC NHẬN'}
              </motion.button>
            </div>

            {/* Hand: Fan Layout */}
            <div className="relative h-28 flex justify-center items-end px-10">
               {g.activeHand.map((card, i) => {
                  const total = g.activeHand.length;
                  const mid = (total - 1) / 2;
                  const rotate = (i - mid) * (total > 8 ? 4 : 6); 
                  const translateY = Math.abs(i - mid) * (total > 8 ? 2 : 4);
                  const translateX = (i - mid) * (total > 8 ? -25 : -15);

                  return (
                     <motion.div 
                        key={card.id} 
                        layoutId={card.id}
                        className="absolute origin-bottom"
                        style={{ 
                           transform: `rotate(${rotate}deg) translateY(${translateY}px) translateX(${translateX}px)`,
                           zIndex: i
                        }}
                        whileHover={{ 
                           scale: 1.15, 
                           y: -40, 
                           zIndex: 100,
                           rotate: 0,
                           transition: { duration: 0.2 }
                        }}
                     >
                        <div className="scale-[0.75] origin-bottom drop-shadow-xl">
                           <Card
                              {...card}
                              isDraggable={g.skillMode === 'none' && !g.isProcessing}
                              isSelected={g.mulliganSelection.includes(card.id) || g.pendingWildcard?.cardId === card.id}
                              onClick={() => g.handleCardInteraction(card.id)}
                           />
                        </div>
                     </motion.div>
                  );
               })}
            </div>
            {/* Pull Bar Handle */}
            <div className="w-12 h-1.5 bg-primary/20 mx-auto rounded-full mt-2"></div>
          </div>
        </footer>

        {/* Modals & Overlays */}
        <AnimatePresence>
          {g.isTutorial && (
            <TutorialOverlay 
              step={g.tutorialStep} 
              currentTurn={g.currentTurn} 
              onClose={() => g.setTutorialStep(0)} 
            />
          )}
          {g.phase === 'round_result' && g.showResultModal && <RoundResult result={g.lastResult!} onNext={g.nextTurn} />}
          {g.phase === 'game_over' && (
             <GameOver
               history={g.history}
               playerScore={g.player1Score}
               aiScore={g.player2Score}
               onRematch={() => g.playAgain()}
               onHome={() => { g.surrenderGame(); g.navigate('/'); }}
               onNextStage={g.nextStage}
               onMap={g.goToMap}
             />
          )}

          {/* Card Inspector (Premium Mobile Overlay) */}
          {g.inspectedCard && (
             <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-200 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6"
                onClick={() => g.setInspectedCard(null)}
             >
                <motion.div 
                   initial={{ scale: 0.9, y: 50 }}
                   animate={{ scale: 1, y: 0 }}
                   exit={{ scale: 0.9, y: 50 }}
                   className="hud-glass w-full max-w-sm rounded-[40px] overflow-hidden flex flex-col shadow-2xl border-2 border-white/30"
                   onClick={e => e.stopPropagation()}
                >
                   <div className="flex justify-between items-center p-6 border-b border-primary/10 bg-white/50">
                      <h2 className="text-lg font-black text-primary uppercase tracking-tighter italic m-0 leading-none">CHI TIẾT THỰC THỂ</h2>
                      <button onClick={() => g.setInspectedCard(null)} className="p-2 bg-primary/5 rounded-full text-primary/50">
                         <X size={20} />
                      </button>
                   </div>
                   
                   <div className="p-8 flex flex-col items-center">
                      <h3 className="text-2xl font-black text-primary italic uppercase tracking-tighter text-center m-0 leading-tight">
                         {g.inspectedCard.name || g.inspectedCard.value}
                      </h3>
                      <div className="flex gap-1 mt-3 mb-2">
                         {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={16} fill={i < (g.inspectedCard?.stars || 0) ? '#fbbf24' : 'none'} className={i < (g.inspectedCard?.stars || 0) ? 'text-amber-400' : 'text-gray-200'} />
                         ))}
                      </div>

                      <div className="scale-[1.6] my-16 drop-shadow-[0_20px_50px_rgba(139,80,0,0.3)]">
                         <Card {...g.inspectedCard} id={`inspector-${g.inspectedCard.id}`} isDraggable={false} />
                      </div>

                      <div className="grid grid-cols-2 gap-4 w-full mb-6">
                         <div className="bg-green-50/50 p-4 rounded-2xl border border-green-100 flex items-center gap-3">
                            <Zap className="text-green-500" size={20} fill="currentColor"/>
                            <div>
                               <p className="text-[8px] font-black text-green-700/50 uppercase leading-none tracking-widest">Power</p>
                               <p className="text-sm font-black text-green-700 mt-1">
                                  {[1, 1.2, 1.5, 2.0, 2.5, 4.0][g.inspectedCard.stars || 0]}x
                                </p>
                            </div>
                         </div>
                         <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 flex items-center gap-3">
                            <ArrowUp className="text-primary/80" size={20}/>
                            <div>
                               <p className="text-[8px] font-black text-primary/50 uppercase leading-none tracking-widest">Level</p>
                               <p className="text-sm font-black text-primary mt-1">{g.inspectedCard.level || 1}</p>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-4 w-full">
                         <div className="bg-primary p-5 rounded-3xl text-white shadow-xl shadow-primary/20">
                            <p className="text-[9px] font-black text-white/50 uppercase tracking-widest mb-2">NỘI TẠI ĐẶC BIỆT: {g.inspectedCard.abilityName || 'THÔNG THƯỜNG'}</p>
                            <p className="text-xs italic leading-relaxed m-0 text-white/90 font-medium">"{g.inspectedCard.abilityDesc || 'Lá bài này chưa được khai phá sức mạnh.'}"</p>
                         </div>
                      </div>

                      <button 
                         onClick={() => {
                            if (g.activeSlots.some(s => s?.id === g.inspectedCard?.id)) {
                               const idx = g.activeSlots.findIndex(s => s?.id === g.inspectedCard?.id);
                               if (idx !== -1) g.removeCard(idx);
                            } else {
                               g.handleCardDoubleClick(g.inspectedCard!.id);
                            }
                            g.setInspectedCard(null);
                         }}
                         className="w-full mt-8 py-5 bg-primary text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-primary/30 active:scale-95 transition-all"
                      >
                         {g.activeSlots.some(s => s?.id === g.inspectedCard?.id) ? 'GỠ KHỎI Ô ĐẤU' : 'SỬ DỤNG THẺ'}
                      </button>
                   </div>
                </motion.div>
             </motion.div>
          )}

          {showTactics && (
             <motion.div 
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="fixed inset-0 z-50 bg-[#fcf9f2] flex flex-col"
             >
                <div className="flex justify-between items-center p-6 border-b border-primary/10 bg-white shrink-0 shadow-sm">
                   <div>
                      <h2 className="text-xl font-black text-primary uppercase tracking-tighter italic m-0">NHẬT KÝ CHIẾN THUẬT</h2>
                      <p className="text-[10px] font-black text-primary/30 uppercase tracking-widest mt-1">Dữ liệu phân tích thời gian thực</p>
                   </div>
                   <button onClick={() => setShowTactics(false)} className="p-3 bg-primary text-white rounded-2xl shadow-lg active:scale-90 transition-all">
                      <X size={20} />
                   </button>
                </div>
                <div className="flex-1 overflow-y-auto px-6 pb-20 pt-6">
                   <div className="max-w-md mx-auto">
                      <DetailedHistory history={g.history} />
                   </div>
                </div>
             </motion.div>
          )}
        </AnimatePresence>

        <PlayerSwitchOverlay 
            isVisible={g.isScreenHidden} 
            playerName={g.activePlayer === 1 ? playerName : player2Name} 
            onReady={() => g.setScreenHidden(false)} 
        />
        
        <AnimatePresence>
          {g.activePoints.map(p => (
            <FloatingPoints key={p.id} points={p.pts} x={p.x} y={p.y} onComplete={() => g.setActivePoints(prev => prev.filter(x => x.id !== p.id))} />
          ))}
        </AnimatePresence>

        {g.showParticles && <ComboParticles onComplete={() => g.setShowParticles(false)} />}
        <AnimatePresence>
          {g.attackAnimation && (
            <AttackEffect 
              key={g.attackAnimation.id}
              attacker={g.attackAnimation.attacker}
              isCritical={g.attackAnimation.isCritical}
              score={g.attackAnimation.score}
            />
          )}
        </AnimatePresence>
        
        <DragOverlay>
           {g.activeId ? (
              <div className="scale-110 drop-shadow-2xl">
                 <Card {...g.activeCardData!} id={`overlay-${g.activeId}`} isDraggable={false} />
              </div>
           ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
};

export default MobileGamePage;
