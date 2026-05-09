/**
 * PAGE: Game Arena (Desktop Premium HUD)
 */
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DndContext, DragOverlay, closestCorners } from '@dnd-kit/core';
import { Bot, Flag, RefreshCw, Zap, Settings, X, Star } from 'lucide-react';
import { useGameLogic } from '../../../hooks/useGameLogic';
import Card from '../../../components/shared/Card';
import DraggableCard from '../../../components/shared/DraggableCard';
import BattleArena from '../../../components/game/BattleArena';
import DetailedHistory from '../../../components/game/DetailedHistory';
import RoundResult from '../../../components/modals/RoundResultModal';
import GameOver from '../../../components/modals/GameOverModal';
import TutorialOverlay from '../../../components/game/TutorialOverlay';
import { HelpModal } from '../../../components/modals/HelpModal';
import { AlertCircle } from 'lucide-react';
import PlayerSwitchOverlay from '../../../components/feedback/PlayerSwitchOverlay';
import FloatingPoints from '../../../components/feedback/FloatingPoints';
import ComboParticles from '../../../components/feedback/ComboParticles';
import { EmotePicker, EmoteDisplay } from '../../../components/game/EmoteSystem';
import { useAuthStore } from '../../../store/authStore';
import RulesModal from '../../../components/modals/RulesModal';
import BattleEventTheater from '../../../components/feedback/BattleEventTheater';
import { resolveAbilityDesc } from '../../../data/cardMetadata';
import { useUIStore } from '../../../store/uiStore';
import { usePlayerStore } from '../../../store/playerStore';
import { usePerformance } from '../../../hooks/usePerformance';
import '../Game.css';

const DesktopGamePage: React.FC = () => {
  const g = useGameLogic();
  const { performanceMode } = usePlayerStore();
  const { isEco, isUltra } = usePerformance();
  const { user } = useAuthStore();
  const { showConfirm } = useUIStore();
  const [isRulesOpen, setIsRulesOpen] = React.useState(false);
  const [isHelpOpen, setIsHelpOpen] = React.useState(false);

  const player1Name = user?.name || 'BẠN';
  const player2Name = g.gameMode === 'pass_play' ? 'ĐỐI THỦ' : 'MÁY (AI)';

  return (
    <DndContext 
      sensors={g.sensors} 
      onDragStart={g.handleDragStart}
      onDragEnd={g.handleDragEnd}
      collisionDetection={closestCorners}
    >
      <div
        className={`min-h-screen w-full relative font-body flex flex-col items-center bg-background text-on-surface overflow-hidden ${g.shakeIntensity > 0 ? `shake-${g.shakeIntensity}` : ''}`}
      >
        {/* Math Particle Background */}
        {performanceMode !== 'ECO' && (
          <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-10">
            {[
              { char: '+', top: '10%', left: '5%', size: 'text-6xl', duration: 8 },
              { char: '÷', top: '40%', left: '15%', size: 'text-4xl', duration: 5 },
              { char: '×', top: '70%', left: '8%', size: 'text-8xl', duration: 12 },
              { char: '-', top: '15%', right: '10%', size: 'text-5xl', duration: 7 },
            ].map((p, i) => (
              <motion.div
                key={i}
                className={`absolute font-black text-primary ${p.size}`}
                style={{ top: p.top, left: p.left, right: p.right }}
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: p.duration, repeat: Infinity, ease: "easeInOut" }}
              >
                {p.char}
              </motion.div>
            ))}
          </div>
        )}

        {/* ── Top HUD Navigation (Shifted right to clear sidebar) ── */}
        <div className="absolute top-5 left-36 z-40 flex gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              showConfirm('Bạn có muốn thoát trận không?', () => {
                g.surrenderGame();
                g.navigate('/');
              });
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white border border-red-100 text-red-600 shadow-xl shadow-red-500/5 hover:bg-red-50 transition-all"
          >
            <Flag size={12} /> Đầu Hàng
          </motion.button>
          <motion.button
            id="arena-rules-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsRulesOpen(true)}
            className="w-10 h-10 rounded-xl hud-glass flex items-center justify-center text-primary font-black text-lg shadow-xl border border-primary/10 transition-all"
          >
            ?
          </motion.button>
          <motion.button
            id="arena-guide-btn-top"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsHelpOpen(true)}
            className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xl shadow-amber-500/20 active:scale-95 transition-all"
          >
            <AlertCircle size={18} strokeWidth={3} />
          </motion.button>
        </div>

        <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} turn={g.currentTurn} />

        <div className="absolute top-5 right-6 z-40">
          <div className="px-5 py-2 hud-glass rounded-xl border border-primary/20 flex items-center gap-3 shadow-xl">
            <span className={`w-2 h-2 rounded-full bg-secondary ${g.isProcessing ? 'animate-pulse' : ''}`}></span>
            <span className="text-[9px] font-black uppercase tracking-widest text-primary/60">
              {g.gameMode === 'pass_play' ? '👥 ĐỐI KHÁNG TRỰC TIẾP' : `🤖 ĐẤU VỚI AI (${g.difficulty.toUpperCase()})`}
            </span>
          </div>
        </div>

        {/* Floating Emote Picker (Vertical HUD style - Shifted right) */}
        <div id="arena-emotes" className="fixed left-36 top-1/2 -translate-y-1/2 z-50">
          <EmotePicker className="flex-col shadow-2xl" />
        </div>

        <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />

        {/* ── Main Battle Stage ── */}
        <main className="w-full flex-1 flex justify-between gap-4 px-2 md:px-6 pb-6 overflow-hidden relative z-10">
          
          {/* Left Sidebar (HUD) */}
          <aside className="w-32 flex flex-col items-center justify-between py-8 hud-glass rounded-[40px] border-2 border-white/50 shadow-xl relative z-10 shrink-0 h-full">
            {/* Player 2 (AI/Opponent) HUD */}
            <div id="arena-scores" className="flex flex-col items-center gap-3 relative">
              <div className="absolute -top-4 -right-10 z-20">
                <EmoteDisplay isOpponent />
              </div>
              <div className="relative">
                <div className={`w-16 h-16 rounded-2xl p-1 shadow-md transition-all ${g.activePlayer === 2 ? 'bg-primary ring-2 ring-primary/20 scale-105' : 'bg-primary/20 grayscale opacity-60'}`}>
                  <div className="w-full h-full bg-white/90 rounded-xl flex items-center justify-center text-3xl">
                    {g.gameMode === 'pass_play' ? '👤' : '🤖'}
                  </div>
                </div>
                <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-white border border-primary/20 flex items-center justify-center shadow-sm z-10">
                  <Bot size={14} className="text-primary" />
                </div>
              </div>
              <div className="flex flex-col items-center text-center mt-2">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/40 mb-1 leading-none">{player2Name}</span>
                <span className="font-display font-black text-4xl tracking-tighter text-on-surface tabular-nums leading-none hud-score-text">
                  {g.displayP2Score.toString().padStart(3, '0')}
                </span>
              </div>
            </div>

            {/* Center HUD: Chrono-Core */}
            <div className="flex flex-col items-center gap-4 relative py-6">
              <div className="w-12 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent absolute top-0"></div>
              <div className="w-12 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent absolute bottom-0"></div>
              
              <div className="px-5 py-1.5 bg-primary text-white rounded-full shadow-md shadow-primary/20 border border-white/20 z-10">
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                  {g.gameMode === 'campaign' ? `Ải ${g.currentStageId} • ` : ''}Lượt {g.currentTurn}
                </span>
              </div>
              
              <div className="relative w-24 h-24 my-2">
                {/* Background Ring */}
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle className="text-primary/5" cx="48" cy="48" fill="none" r="42" stroke="currentColor" strokeWidth="2"></circle>
                  <motion.circle 
                    className="text-secondary/20" 
                    cx="48" cy="48" fill="none" r="42" stroke="currentColor" 
                    strokeDasharray="264" 
                    animate={{ strokeDashoffset: 264 - (264 * g.timeLeft) / 60 }}
                    strokeWidth="6"
                  ></motion.circle>
                  <motion.circle 
                    className={`text-primary ${g.timeLeft <= 10 ? 'timer-pulse' : ''}`} 
                    cx="48" cy="48" fill="none" r="42" stroke="currentColor" 
                    strokeDasharray="264" 
                    animate={{ strokeDashoffset: 264 - (264 * g.timeLeft) / 60 }}
                    strokeWidth="6"
                    strokeLinecap="round"
                  ></motion.circle>
                </svg>
                {/* Time Display */}
                <div id="arena-timer" className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[9px] font-black text-primary/40 leading-none mb-0.5 uppercase tracking-tighter">Sec</span>
                  <span className={`text-3xl font-display font-black italic tracking-tighter transition-colors ${g.timeLeft <= 10 ? 'text-red-500' : 'text-primary'}`}>
                    {g.timeLeft}
                  </span>
                </div>
              </div>
            </div>

            {/* Player 1 (User) HUD */}
            <div className="flex flex-col items-center gap-3 relative">
              <div className="absolute -top-6 -right-10 z-20">
                <EmoteDisplay />
              </div>
              <div className="flex flex-col items-center text-center mb-2">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/40 mb-1 leading-none">{player1Name}</span>
                <span className="font-display font-black text-4xl tracking-tighter text-on-surface tabular-nums leading-none hud-score-text">
                  {g.displayP1Score.toString().padStart(3, '0')}
                </span>
              </div>
              <div className="relative">
                <div className={`w-16 h-16 rounded-2xl p-1 shadow-lg transition-all ${g.activePlayer === 1 ? 'bg-primary ring-2 ring-primary/20 scale-105' : 'bg-primary/20 grayscale opacity-60'}`}>
                  <div className="w-full h-full bg-white rounded-xl flex items-center justify-center text-4xl">
                    {user?.avatar || '👤'}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Battle Area Interaction Zone */}
          <section id="arena-interaction-zone" className="flex-1 flex flex-col items-center gap-4 relative z-10 h-full w-full">

            {/* Battle Arena */}
            <BattleArena
              currentTurn={g.currentTurn}
              playerSlots={g.activePlayer === 1 ? g.player1Slots : g.player2Slots}
              opponentSlots={g.activePlayer === 1 ? g.player2Slots : g.player1Slots}
              showOpponentCards={(g.phase === 'round_result' && g.battleCountdown === null) || g.phase === 'game_over' || g.isAnimatingEvents}
              onRemoveCard={(i) => g.removeCard(i)}
              liveResult={g.liveResult}
              liveError={g.displayError}
              history={g.history}
              onCardClick={g.handleCardInteraction}
              glowingCardId={g.lastBattleEvents[g.currentEventIndex]?.sourceCardId}
              battleCountdown={g.battleCountdown}
              orbP1Score={g.orbP1Score}
              orbP2Score={g.orbP2Score}
              orbP1Delta={g.orbP1Delta}
              orbP2Delta={g.orbP2Delta}
            />
            
            {/* Battle Event Theater Overlay (Now Absolute within Board) */}
            <BattleEventTheater 
                event={g.lastBattleEvents[g.currentEventIndex]} 
                isVisible={g.isAnimatingEvents} 
                eventIndex={g.currentEventIndex} 
                lastResult={g.lastResult}
            />

            {/* Hand & Action Controller */}
            <div className="w-full max-w-4xl hud-glass rounded-[32px] p-5 pt-8 flex flex-col gap-4 border-2 border-white/50 relative shadow-2xl shrink-0">
              {/* Action Bar */}
              <div className="flex items-center justify-between px-2">
                <div id="arena-skills" className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${g.hasUsedMulligan ? 'bg-gray-100 text-gray-400 opacity-50 cursor-not-allowed' : 'bg-primary/5 text-primary border border-primary/10 hover:bg-primary/10 shadow-inner'}`}
                    onClick={() => g.activateMulligan()}
                    disabled={g.hasUsedMulligan || g.placedCards.length > 0 || g.isProcessing}
                  >
                    <RefreshCw size={14} /> Đổi Bài
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${g.hasUsedWildcard ? 'bg-gray-100 text-gray-400 opacity-50 cursor-not-allowed' : 'bg-secondary/5 text-secondary border border-secondary/10 hover:bg-secondary/10 shadow-inner'}`}
                    onClick={() => g.activateWildcard()}
                    disabled={g.hasUsedWildcard || g.isProcessing}
                  >
                    <Zap size={14} fill="currentColor" /> Kỹ Năng
                  </motion.button>
                </div>

                <motion.button
                  id="arena-confirm-btn"
                  whileHover={(!g.isProcessing && g.playValid) || g.skillMode !== 'none' ? { scale: 1.05, y: -2 } : {}}
                  whileTap={(!g.isProcessing && g.playValid) || g.skillMode !== 'none' ? { scale: 0.95 } : {}}
                  className={`btn-shimmer px-8 py-3 rounded-xl font-display font-black uppercase tracking-[0.2em] shadow-xl transition-all text-[11px] ${
                    ((g.skillMode === 'none' && !g.playValid) || g.isProcessing) ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-primary text-white shadow-primary/40'
                  }`}
                  onClick={() => {
                    if (g.isProcessing) return;
                    if (g.skillMode === 'wildcard_select') g.confirmWildcard();
                    else if (g.skillMode === 'mulligan_select') g.confirmMulligan();
                    else g.submitTurn();
                  }}
                  disabled={g.isProcessing || (g.skillMode === 'none' && !g.playValid)}
                >
                  {g.isProcessing ? 'ĐANG XỬ LÝ...' : g.skillMode === 'none' ? 'XÁC NHẬN LƯỢT' : 'XÁC NHẬN KỸ NĂNG'}
                </motion.button>
              </div>

              {/* Hand: Fan Layout with overlap */}
            <div id="arena-hand-area" className="flex justify-center items-end mt-2 mb-1 h-[140px] px-10 relative overflow-visible">
                {g.activeHand.map((card, i) => {
                  const total = g.activeHand.length;
                  const mid = (total - 1) / 2;
                  
                  // Tính toán overlap linh hoạt bằng Margin cho Desktop
                  const cardWidth = 85;
                  const availableWidth = Math.min(1000, window.innerWidth - 420); 
                  const maxStep = cardWidth * 0.66; // Bước nhảy tối đa (hiển thị 2/3 lá bài)
                  const dynamicStep = total <= 1 ? 0 : Math.min(maxStep, (availableWidth - cardWidth) / (total - 1));
                  const marginLeft = i === 0 ? 0 : dynamicStep - cardWidth;
                  
                  const rotation = (i - mid) * 4; 
                  const yArc = Math.abs(i - mid) * 4;

                  return (
                    <div id={`hand-card-${i}`} key={card.id}>
                      <DraggableCard 
                        {...card} 
                        id={card.id}
                        layoutId={card.id}
                        className="relative origin-bottom math-card--in-game"
                        style={{ 
                          zIndex: i,
                          marginLeft: `${marginLeft}px`,
                          transform: `rotate(${rotation}deg) translateY(${yArc}px)`
                        }}
                        isDraggable={g.skillMode === 'none' && !g.isProcessing}
                        isSelected={
                          g.mulliganSelection.includes(card.id) ||
                          g.pendingWildcard?.cardId === card.id
                        }
                        onClick={() => g.handleCardClick(card.id)}
                        onDoubleClick={() => g.handleCardDoubleClick(card.id)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Right: Tactical Intelligence */}
          <aside className="w-[360px] shrink-0 flex flex-col gap-6">
            {/* History Log (HUD style) */}
            <div className="hud-glass rounded-[40px] p-10 flex-1 flex flex-col gap-8 border-2 border-white/50 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Settings size={60} />
              </div>
              <h3 className="text-xs font-black uppercase tracking-[0.4em] text-primary/40 flex items-center gap-3">
                <span className="w-6 h-[2px] bg-primary/20"></span>
                NHẬT KÝ CHIẾN THUẬT
              </h3>
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <DetailedHistory history={g.history} />
              </div>
            </div>

            {/* Card Inspector (Premium Sidebar) */}
            <AnimatePresence>
              {g.inspectedCard && (
                <motion.div
                  initial={{ opacity: 0, x: 50, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 50, scale: 0.95 }}
                  className="bg-white/90 border border-primary/20 rounded-[32px] p-10 pb-16 shadow-2xl shadow-primary/10 relative overflow-hidden flex flex-col gap-6"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-[10px] font-black text-primary/40 uppercase tracking-[0.3em]">CHI TIẾT THỰC THỂ</h3>
                    <button onClick={() => g.setInspectedCard(null)} className="text-primary/40 hover:text-primary transition-colors">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="flex justify-center py-4">
                    <motion.div 
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="drop-shadow-2xl"
                    >
                      <Card {...g.inspectedCard} id={`inspector-${g.inspectedCard.id}`} />
                    </motion.div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10">
                      <div className="flex items-center gap-2 mb-2 opacity-60">
                        <Star size={12} className="text-primary" />
                        <span className="text-[9px] font-black text-primary uppercase tracking-widest">NỘI TẠI</span>
                      </div>
                      <p className="text-xs font-black text-primary mb-1 uppercase italic tracking-tight">{g.inspectedCard.abilityName || 'CƠ BẢN'}</p>
                      <p className="text-[12px] font-medium text-primary/80 leading-relaxed italic">
                        "{resolveAbilityDesc(g.inspectedCard.value, g.inspectedCard.rarity) || 'Lá bài này không có nội tại đặc biệt.'}"
                      </p>
                      {g.inspectedCard.activationCond && (
                        <div className="mt-3 pt-3 border-t border-primary/10">
                          <p className="text-[8px] font-black text-primary/40 uppercase tracking-widest mb-1">ĐIỀU KIỆN KÍCH HOẠT</p>
                          <p className="text-[10px] font-bold text-primary/70">{g.inspectedCard.activationCond}</p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Power</p>
                        <p className="text-sm font-black text-slate-700">
                          {[1, 1.2, 1.5, 2.0, 2.5, 4.0][g.inspectedCard.stars || 0]}x
                        </p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Level</p>
                        <p className="text-sm font-black text-slate-700">{g.inspectedCard.level || 1}</p>
                      </div>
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
                    className="w-[94%] mx-auto mt-4 py-6 bg-primary text-white rounded-2xl font-black text-[13px] uppercase tracking-[0.25em] shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all border-b-4 border-black/20"
                  >
                    {g.activeSlots.some(s => s?.id === g.inspectedCard?.id) ? 'GỠ KHỎI Ô ĐẤU' : 'SỬ DỤNG THẺ'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
        </main>

        {/* ── Overlays ── */}
        <AnimatePresence>
          {g.isTutorial && (
            <TutorialOverlay 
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
        </AnimatePresence>

        <PlayerSwitchOverlay
          isVisible={g.isScreenHidden}
          playerName={g.activePlayer === 1 ? player1Name : player2Name}
          onReady={() => g.setScreenHidden(false)}
        />

        <AnimatePresence>
          {g.activePoints.map(p => (
            <FloatingPoints
              key={p.id}
              points={p.pts}
              x={p.x}
              y={p.y}
              onComplete={() => g.setActivePoints(prev => prev.filter(x => x.id !== p.id))}
            />
          ))}
        </AnimatePresence>

        {g.showParticles && <ComboParticles onComplete={() => g.setShowParticles(false)} />}
        
        <DragOverlay zIndex={10000} dropAnimation={isEco ? null : { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1.6)' }}>
          {g.activeId && g.activeCardData ? (
            <div style={{ 
              width: '100px', 
              height: '140px', 
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {isEco ? (
                <Card {...g.activeCardData} id={`overlay-${g.activeId}`} isDraggable={false} />
              ) : (
                <motion.div 
                  initial={{ scale: 1, rotate: 0, y: 0 }}
                  animate={{ 
                    scale: isUltra ? 1.35 : 1.15, 
                    rotate: isUltra ? 3 : 1,
                    y: isUltra ? -8 : -4
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  style={{ 
                    filter: isUltra 
                      ? 'drop-shadow(0 32px 48px rgba(0,0,0,0.55))' 
                      : 'drop-shadow(0 12px 24px rgba(0,0,0,0.3))' 
                  }}
                >
                  <Card {...g.activeCardData} id={`overlay-${g.activeId}`} isDraggable={false} />
                </motion.div>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
};

export default DesktopGamePage;
