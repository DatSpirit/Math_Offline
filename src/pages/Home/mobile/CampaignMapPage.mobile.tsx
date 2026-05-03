/**
 * PAGE: Campaign Map (Mobile Premium Bento)
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../../store/gameStore';
import { 
  StarIcon, TrophyIcon, LockIcon, 
  ChevronLeftIcon, ChevronRightIcon,
  MapIcon, ZapIcon, SparklesIcon
} from '../../../components/shared/Icons';
import '../Campaign.css';

const MobileCampaign: React.FC = () => {
  const navigate = useNavigate();
  const { stages, progress, setCurrentStage, startGame } = useGameStore();
  const [currentPage, setCurrentPage] = useState(0);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState<number | null>(null);

  const STAGES_PER_PAGE = 5;
  const mainStagesOnPage = stages.filter(s => !s.isSideBranch).slice(currentPage * STAGES_PER_PAGE, (currentPage + 1) * STAGES_PER_PAGE);
  const totalPages = Math.ceil(stages.filter(s => !s.isSideBranch).length / STAGES_PER_PAGE);

  // Vertical zig-zag positions for mobile
  const POSITIONS = [
    { x: '25%', y: '10%' },
    { x: '75%', y: '30%' },
    { x: '25%', y: '50%' },
    { x: '75%', y: '70%' },
    { x: '50%', y: '90%' },
  ];

  const currentStage = selectedStageId ? stages.find(s => s.id === selectedStageId) : null;

  const handleSelectStage = (stageId: number) => {
    if (!progress[stageId]?.isUnlocked) return;
    setSelectedStageId(stageId);
    setIsInspectorOpen(true);
  };

  const handleStartGame = () => {
    if (!selectedStageId) return;
    setCurrentStage(selectedStageId);
    startGame('campaign', 'medium');
    navigate('/battle/arena');
  };

  return (
    <div className="flex flex-col h-screen bg-[#fcf9f2] relative font-body overflow-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] hologram-grid"></div>
      
      {/* Premium HUD Header - Positioned below app bar */}
      <header className="z-40 bg-[#fcf9f2]/60 backdrop-blur-2xl px-6 pt-16 pb-8 border-b-4 border-white shadow-lg shrink-0">
        <div className="flex justify-between items-center mb-6">
           <div>
              <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest w-fit mb-2">OPERATIONAL MAP</div>
              <h1 className="text-3xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">HẢI TRÌNH</h1>
           </div>
           <div className="bg-white px-5 py-2.5 rounded-2xl shadow-md text-primary flex items-center gap-3 border-2 border-white">
              <StarIcon size={18} fill="currentColor" />
              <span className="text-sm font-black">{Object.values(progress).reduce((acc, p) => acc + (p.stars || 0), 0)}</span>
           </div>
        </div>

        {/* Chapter Tabs */}
        <div className="flex bg-white/50 p-1.5 rounded-[24px] border-2 border-white shadow-sm gap-2">
           <button 
             onClick={() => currentPage > 0 && setCurrentPage(currentPage - 1)}
             disabled={currentPage === 0}
             className="size-11 bg-white rounded-xl flex items-center justify-center text-primary/40 shadow-sm disabled:opacity-20 active:scale-90 transition-transform"
           >
              <ChevronLeftIcon size={20} />
           </button>
           <div className="flex-1 flex items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">CHƯƠNG {currentPage + 1} <span className="text-primary/20">/ {totalPages}</span></span>
           </div>
           <button 
             onClick={() => currentPage < totalPages - 1 && setCurrentPage(currentPage + 1)}
             disabled={currentPage === totalPages - 1}
             className="size-11 bg-white rounded-xl flex items-center justify-center text-primary/40 shadow-sm disabled:opacity-20 active:scale-90 transition-transform"
           >
              <ChevronRightIcon size={20} />
           </button>
        </div>
      </header>

      {/* Main Strategic Table (Scrollable) */}
      <div className="flex-1 relative overflow-hidden p-4">
         <div className="hologram-table h-full rounded-[48px] border-4 border-white shadow-2xl flex flex-col p-6 overflow-hidden bg-white/20 backdrop-blur-sm">
            <div className="scanline-map"></div>
            
            {/* HUD Decorations */}
            <div className="hud-corner hud-corner-tl top-6! left-6! scale-75 opacity-40"></div>
            <div className="hud-corner hud-corner-tr top-6! right-6! scale-75 opacity-40"></div>
            <div className="hud-corner hud-corner-bl bottom-6! left-6! scale-75 opacity-40"></div>
            <div className="hud-corner hud-corner-br bottom-6! right-6! scale-75 opacity-40"></div>

            <div className="flex-1 relative">
               {/* Vertical Path SVG */}
               <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <motion.path 
                     d="M 25,10 C 50,15 75,25 75,30 C 75,35 25,45 25,50 C 25,55 75,65 75,70 C 75,75 50,85 50,90" 
                     fill="none" 
                     stroke="#8b5000" 
                     strokeWidth="1.5" 
                     className="map-path-glow"
                     initial={{ pathLength: 0 }}
                     animate={{ pathLength: 1 }}
                     transition={{ duration: 2 }}
                  />
               </svg>

               {/* Stage Nodes */}
               {mainStagesOnPage.map((stage, idx) => {
                  const prog = progress[stage.id];
                  const isUnlocked = prog?.isUnlocked;
                  const isBoss = stage.type === 'boss';
                  const pos = POSITIONS[idx];

                  return (
                    <motion.div
                      key={stage.id}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      style={{ left: pos.x, top: pos.y }}
                      onClick={() => handleSelectStage(stage.id)}
                      className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                    >
                       <div className={`stage-node ${isBoss ? 'boss-node' : ''} ${isUnlocked ? 'unlocked' : 'locked'} scale-95`}>
                          {isBoss ? (
                             <TrophyIcon size={40} className={isUnlocked ? 'text-primary' : 'text-primary/20'} />
                          ) : isUnlocked ? (
                             <span className="text-2xl font-black text-primary italic leading-none">{stage.id}</span>
                          ) : (
                             <LockIcon size={20} className="text-primary/20" />
                          )}
                          
                          {/* Stars */}
                          {isUnlocked && (
                             <div className="absolute -bottom-2 flex gap-0.5">
                                {[1, 2, 3].map((s) => (
                                   <StarIcon key={s} size={10} fill={prog.stars >= s ? "#8b5000" : "transparent"} className="text-primary" />
                                ))}
                             </div>
                          )}
                       </div>
                    </motion.div>
                  );
               })}
            </div>
         </div>
      </div>

      {/* Bottom Sheet Inspector */}
      <AnimatePresence>
         {isInspectorOpen && currentStage && (
            <>
               <motion.div 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 onClick={() => setIsInspectorOpen(false)}
                 className="fixed inset-0 bg-black/60 backdrop-blur-md z-50"
               />
               <motion.div
                 initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                 transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                 className="fixed inset-x-0 bottom-0 z-100 bg-white/90 backdrop-blur-3xl rounded-t-[48px] p-10 pb-14 shadow-[0_-20px_60px_rgba(0,0,0,0.2)] border-t-4 border-white"
               >
                  <div className="w-16 h-1.5 bg-gray-200/50 rounded-full mx-auto mb-10 shadow-inner"></div>
                  
                  <div className="mb-10 text-center relative">
                     <div className="absolute -top-4 right-0 opacity-20">
                        <SparklesIcon size={24} />
                     </div>
                     <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.3em] w-fit mx-auto mb-5 border border-primary/10">
                        CHƯƠNG {currentPage + 1} - BÀI TẬP {currentStage.id}
                     </div>
                     <h3 className="text-4xl font-black text-primary italic uppercase tracking-tighter leading-none mb-4">{currentStage.theme}</h3>
                     <p className="text-xs text-primary/40 font-bold italic px-8 leading-relaxed">"{currentStage.quote}"</p>
                  </div>

                  <div className="grid grid-cols-2 gap-5 mb-10">
                     <div className="bg-white/50 p-6 rounded-[32px] flex flex-col items-center border-2 border-white shadow-sm">
                        <span className="text-[8px] font-black text-primary/40 uppercase tracking-widest mb-2">Mục tiêu đạt được</span>
                        <div className="flex gap-1.5">
                           <StarIcon size={16} className="text-amber-500" fill="currentColor" />
                           <StarIcon size={16} className="text-amber-500" fill="currentColor" />
                           <StarIcon size={16} className="text-amber-500" fill="currentColor" />
                        </div>
                     </div>
                     <div className="bg-primary p-6 rounded-[32px] flex flex-col items-center shadow-lg shadow-primary/20 text-white">
                        <span className="text-[8px] font-black text-white/50 uppercase tracking-widest mb-2">Phần thưởng ảo</span>
                        <div className="flex items-center gap-2">
                           <ZapIcon size={16} fill="currentColor" />
                           <span className="text-sm font-black italic">50 GEMS</span>
                        </div>
                     </div>
                  </div>

                  <div className="flex flex-col gap-5">
                     <motion.button
                       whileTap={{ scale: 0.96 }}
                       onClick={handleStartGame}
                       className="w-full py-6 bg-primary text-white rounded-[28px] font-black text-base uppercase tracking-[0.2em] shadow-2xl shadow-primary/30"
                     >
                        XUẤT QUÂN NGAY
                     </motion.button>
                     <div className="flex justify-center items-center gap-3 opacity-20">
                        <MapIcon size={12} />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Sẵn sàng cho trận đấu</span>
                     </div>
                  </div>
               </motion.div>
            </>
         )}
      </AnimatePresence>
    </div>
  );
};

export default MobileCampaign;
