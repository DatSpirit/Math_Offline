/**
 * PAGE: Game Arena (Desktop Premium HUD)
 */
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { Bot, Flag, RefreshCw, Zap, Settings } from 'lucide-react';
import { useGameLogic } from '../../../hooks/useGameLogic';
import Card from '../../../components/shared/Card';
import BattleArena from '../../../components/game/BattleArena';
import DetailedHistory from '../../../components/game/DetailedHistory';
import RoundResult from '../../../components/modals/RoundResultModal';
import GameOver from '../../../components/modals/GameOverModal';
import TutorialOverlay from '../../../components/game/TutorialOverlay';
import PlayerSwitchOverlay from '../../../components/feedback/PlayerSwitchOverlay';
import FloatingPoints from '../../../components/feedback/FloatingPoints';
import ComboParticles from '../../../components/feedback/ComboParticles';
import AttackEffect from '../../../components/feedback/AttackEffect';
import { EmotePicker, EmoteDisplay } from '../../../components/game/EmoteSystem';
import { useAuthStore } from '../../../store/authStore';
import RulesModal from '../../../components/modals/RulesModal';
import '../Game.css';

const DesktopGamePage: React.FC = () => {
  const g = useGameLogic();
  const { user } = useAuthStore();
  const [isRulesOpen, setIsRulesOpen] = React.useState(false);

  const player1Name = user?.name || 'BẠN';
  const player2Name = g.gameMode === 'pass_play' ? 'ĐỐI THỦ' : 'MÁY (AI)';

  return (
    <DndContext sensors={g.sensors} onDragEnd={g.handleDragEnd}>
      <div
        className={`min-h-screen w-full relative font-body flex flex-col items-center bg-background text-on-surface overflow-hidden ${g.shakeIntensity > 0 ? `shake-${g.shakeIntensity}` : ''}`}
      >
        {/* Math Particle Background */}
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

        {/* ── Top HUD Navigation ── */}
        <header className="w-full max-w-7xl flex items-center justify-between px-8 py-6 z-40">
          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (confirm('Bạn có muốn thoát trận không?')) {
                  g.surrenderGame();
                  g.navigate('/');
                }
              }}
              className="flex items-center gap-2 px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest bg-white border border-red-100 text-red-600 shadow-lg shadow-red-500/5 hover:bg-red-50 transition-all"
            >
              <Flag size={14} /> Đầu Hàng
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsRulesOpen(true)}
              className="w-12 h-12 rounded-full hud-glass flex items-center justify-center text-primary font-black text-xl shadow-inner border border-primary/10 transition-all"
            >
              ?
            </motion.button>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-6 py-2 hud-glass rounded-full border border-primary/20 flex items-center gap-3">
              <span className={`w-2 h-2 rounded-full bg-secondary ${g.isProcessing ? 'animate-pulse' : ''}`}></span>
              <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">
                {g.gameMode === 'pass_play' ? '👥 ĐỐI KHÁNG TRỰC TIẾP' : `🤖 ĐẤU VỚI AI (${g.difficulty.toUpperCase()})`}
              </span>
            </div>
          </div>
        </header>

        <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />

        {/* ── Main Battle Stage ── */}
        <main className="w-full max-w-7xl flex-1 flex gap-8 px-8 pb-8 overflow-hidden relative z-10">
          
          {/* Left: Strategic Zone */}
          <div className="flex-1 flex flex-col gap-6 min-w-0">
            
            {/* Spaceship HUD Scoreboard */}
            <div className="hud-glass rounded-[32px] p-1 flex items-center justify-between relative overflow-hidden border-2 border-white/50 spaceship-hud shadow-xl max-h-28">
              
              {/* Player 2 (AI/Opponent) HUD */}
              <div className="flex-1 flex items-center gap-4 pl-10 py-4 relative">
                <div className="absolute -top-10 -left-2">
                  <EmoteDisplay isOpponent />
                </div>
                <div className="relative">
                  <div className={`w-14 h-14 rounded-2xl p-1 shadow-md transition-all ${g.activePlayer === 2 ? 'bg-primary ring-2 ring-primary/20 scale-105' : 'bg-primary/20 grayscale opacity-60'}`}>
                    <div className="w-full h-full bg-white/90 rounded-xl flex items-center justify-center text-3xl">
                      {g.gameMode === 'pass_play' ? '👤' : '🤖'}
                    </div>
                  </div>
                  <div className="absolute -top-1 -left-1 w-6 h-6 rounded-full bg-white border border-primary/20 flex items-center justify-center shadow-sm">
                    <Bot size={12} className="text-primary" />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/40 mb-1 leading-none">{player2Name}</span>
                  <span className="font-display font-black text-4xl tracking-tighter text-on-surface tabular-nums leading-none hud-score-text">
                    {g.player2Score.toString().padStart(3, '0')}
                  </span>
                </div>
              </div>

              {/* Center HUD: Chrono-Core */}
              <div className="px-10 flex flex-col items-center gap-2 relative">
                <div className="w-px h-12 bg-linear-to-b from-transparent via-primary/20 to-transparent absolute left-0 top-1/2 -translate-y-1/2"></div>
                <div className="relative w-24 h-24 mt-1">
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
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[8px] font-black text-primary/40 leading-none mb-0.5 uppercase tracking-tighter">Sec</span>
                    <span className={`text-2xl font-display font-black italic tracking-tighter transition-colors ${g.timeLeft <= 10 ? 'text-red-500' : 'text-primary'}`}>
                      {g.timeLeft}
                    </span>
                  </div>
                </div>
                <div className="px-5 py-1 bg-primary text-white rounded-full shadow-md shadow-primary/20 border border-white/20 -mt-2 z-10">
                  <span className="text-[9px] font-black uppercase tracking-[0.2em]">Lượt {g.currentTurn}</span>
                </div>
                <div className="w-px h-12 bg-linear-to-b from-transparent via-primary/20 to-transparent absolute right-0 top-1/2 -translate-y-1/2"></div>
              </div>

              {/* Player 1 (User) HUD */}
              <div className="flex-1 flex items-center justify-end gap-4 pr-10 py-4 text-right relative">
                <div className="absolute -top-10 -right-2">
                  <EmoteDisplay />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/40 mb-1 leading-none">{player1Name}</span>
                  <span className="font-display font-black text-4xl tracking-tighter text-on-surface tabular-nums leading-none hud-score-text">
                    {g.player1Score.toString().padStart(3, '0')}
                  </span>
                </div>
                <div className="relative">
                  <div className={`w-14 h-14 rounded-2xl p-1 shadow-lg transition-all ${g.activePlayer === 1 ? 'bg-primary ring-2 ring-primary/10 scale-105' : 'bg-primary/20 grayscale opacity-60'}`}>
                    <div className="w-full h-full bg-white rounded-xl flex items-center justify-center text-3xl">
                      {user?.avatar || '👤'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Battle Arena */}
            <BattleArena
              currentTurn={g.currentTurn}
              playerSlots={g.activePlayer === 1 ? g.player1Slots : g.player2Slots}
              onRemoveCard={(i) => g.removeCard(i)}
              liveResult={g.liveResult}
              liveError={g.displayError}
              history={g.history}
              onOpenRules={() => setIsRulesOpen(true)}
            />

            {/* Hand & Action Controller */}
            <div className="hud-glass rounded-[40px] p-6 pt-12 flex flex-col gap-6 border-2 border-white/50 relative shadow-2xl">
              {/* Action Bar */}
              <div className="flex items-center justify-between px-4">
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${g.hasUsedMulligan ? 'bg-gray-100 text-gray-400 opacity-50 cursor-not-allowed' : 'bg-primary/5 text-primary border border-primary/10 hover:bg-primary/10 shadow-inner'}`}
                    onClick={() => g.activateMulligan()}
                    disabled={g.hasUsedMulligan || g.placedCards.length > 0 || g.isProcessing}
                  >
                    <RefreshCw size={14} /> Đổi Bài
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${g.hasUsedWildcard ? 'bg-gray-100 text-gray-400 opacity-50 cursor-not-allowed' : 'bg-secondary/5 text-secondary border border-secondary/10 hover:bg-secondary/10 shadow-inner'}`}
                    onClick={() => g.activateWildcard()}
                    disabled={g.hasUsedWildcard || g.isProcessing}
                  >
                    <Zap size={14} fill="currentColor" /> Kỹ Năng
                  </motion.button>
                </div>

                <motion.button
                  whileHover={(!g.isProcessing && g.playValid) || g.skillMode !== 'none' ? { scale: 1.05, y: -2 } : {}}
                  whileTap={(!g.isProcessing && g.playValid) || g.skillMode !== 'none' ? { scale: 0.95 } : {}}
                  className={`btn-shimmer px-12 py-4 rounded-xl font-display font-black uppercase tracking-[0.2em] shadow-xl transition-all text-xs ${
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

              {/* Hand: Fan Layout */}
              <div className="flex justify-center h-[180px] -mb-6 relative items-end perspective-container">
                {g.activeHand.map((card, i) => {
                  const total = g.activeHand.length;
                  const mid = (total - 1) / 2;
                  const rotate = (i - mid) * (total > 8 ? 6 : 8); 
                  const translateY = Math.abs(i - mid) * (total > 8 ? 8 : 12);
                  const translateX = (i - mid) * (total > 8 ? -40 : -25);

                  return (
                    <motion.div 
                      key={card.id} 
                      layoutId={card.id}
                      className="origin-bottom cursor-grab active:cursor-grabbing relative"
                      style={{ 
                        transform: `rotate(${rotate}deg) translateY(${translateY}px) translateX(${translateX}px)`,
                        zIndex: i,
                        marginLeft: i === 0 ? 0 : -40
                      }}
                      whileHover={{ 
                        scale: 1.2, 
                        y: -60, 
                        zIndex: 100, 
                        rotate: 0,
                        transition: { duration: 0.3, type: "spring", stiffness: 300 } 
                      }}
                    >
                      <Card
                        {...card}
                        isDraggable={g.skillMode === 'none' && !g.isProcessing}
                        isSelected={
                          g.mulliganSelection.includes(card.id) ||
                          g.pendingWildcard?.cardId === card.id
                        }
                        onClick={() => g.handleCardClick(card.id)}
                        onDoubleClick={() => g.handleCardDoubleClick(card.id)}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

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

            {/* Card Inspector (Premium Overlay) */}
            <AnimatePresence>
              {g.inspectedCard && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, x: 50 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 50 }}
                  className="hud-glass rounded-[40px] p-10 border-2 border-white/50 shadow-2xl relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                  <div className="text-center space-y-8">
                    <h3 className="text-[10px] font-black text-primary/40 uppercase tracking-[0.3em]">CHI TIẾT THỰC THỂ</h3>
                    <div className="flex justify-center">
                      <motion.div 
                        animate={{ rotateY: [0, 15, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="drop-shadow-[0_35px_35px_rgba(139,80,0,0.25)]"
                      >
                        <Card {...g.inspectedCard} id={`inspector-${g.inspectedCard.id}`} isDraggable={false} />
                      </motion.div>
                    </div>
                    <div className="bg-primary/5 rounded-3xl p-6 border border-primary/10">
                      <span className="text-[10px] font-black text-primary uppercase tracking-widest block mb-3">NỘI TẠI ĐẶC BIỆT</span>
                      <p className="text-sm font-black text-primary mb-2 italic tracking-tight uppercase">{g.inspectedCard.abilityName || 'THÔNG THƯỜNG'}</p>
                      <p className="text-[13px] font-medium text-primary/70 leading-relaxed italic">
                        "{g.inspectedCard.abilityDesc || 'Lá bài này chưa được khai phá sức mạnh đặc biệt.'}"
                      </p>
                    </div>
                    <button 
                      onClick={() => g.setInspectedCard(null)}
                      className="w-full py-4 bg-primary/5 hover:bg-primary/10 text-primary rounded-2xl font-black text-[10px] uppercase tracking-widest transition-colors"
                    >
                      ĐÓNG CHI TIẾT
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
        </main>

        {/* ── Overlays ── */}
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

        {/* Floating Emote Picker */}
        <div className="fixed bottom-10 left-10 z-50">
          <EmotePicker />
        </div>

        <DragOverlay />
      </div>
    </DndContext>
  );
};

export default DesktopGamePage;
