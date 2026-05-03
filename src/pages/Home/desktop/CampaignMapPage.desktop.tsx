/**
 * PAGE: Campaign Map (Desktop Premium Bento)
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../../store/gameStore';
import { 
  StarIcon, TrophyIcon, LockIcon, 
  ChevronLeftIcon, ChevronRightIcon,
  MapIcon, ZapIcon, ShieldIcon, SparklesIcon
} from '../../../components/shared/Icons';
import '../Campaign.css';

const DesktopCampaign: React.FC = () => {
  const navigate = useNavigate();
  const { stages, progress, setCurrentStage, startGame } = useGameStore();
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedPreviewStageId, setSelectedPreviewStageId] = useState<number | null>(null);

  const STAGES_PER_PAGE = 5;
  const mainStagesOnPage = stages.filter(s => !s.isSideBranch).slice(currentPage * STAGES_PER_PAGE, (currentPage + 1) * STAGES_PER_PAGE);
  const totalPages = Math.ceil(stages.filter(s => !s.isSideBranch).length / STAGES_PER_PAGE);

  // Staggered positions for zig-zag (x, y percentages)
  const POSITIONS = [
    { x: '12%', y: '25%' },
    { x: '35%', y: '65%' },
    { x: '55%', y: '20%' },
    { x: '78%', y: '70%' },
    { x: '92%', y: '35%' },
  ];

  const currentPreviewStage = selectedPreviewStageId 
    ? stages.find(s => s.id === selectedPreviewStageId) 
    : mainStagesOnPage.find(s => progress[s.id]?.isUnlocked && (progress[s.id]?.stars || 0) === 0) || mainStagesOnPage[0];

  const handleSelectStage = (stageId: number) => {
    const stageProgress = progress[stageId];
    if (!stageProgress || !stageProgress.isUnlocked) return;
    setSelectedPreviewStageId(stageId);
  };

  const handleStartGame = () => {
    if (!currentPreviewStage) return;
    setCurrentStage(currentPreviewStage.id);
    startGame('campaign', 'medium');
    navigate('/battle/arena');
  };

  const nextPage = () => {
    if (currentPage < totalPages - 1) setCurrentPage(v => v + 1);
  };

  const prevPage = () => {
    if (currentPage > 0) setCurrentPage(v => v - 1);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden px-10 pt-10 pb-20 relative font-body selection:bg-primary-container bg-[#fcf9f2]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>
      
      {/* Premium Glass Header - Positioned below app bar */}
      <header className="flex justify-between items-end mb-12 mt-14 relative z-20">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-panel p-8 rounded-[40px] border-4 border-white shadow-xl flex flex-col gap-2"
        >
           <div className="flex items-center gap-4">
              <div className="chapter-badge">Chương {currentPage + 1}</div>
              <div className="h-0.5 w-12 bg-primary/10"></div>
              <span className="text-[10px] font-black text-primary/40 uppercase tracking-[0.4em]">Strategic Map Phase</span>
           </div>
           <h1 className="text-5xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">HẢI TRÌNH CHINH PHỤC</h1>
        </motion.div>

        <div className="flex items-center gap-6 mb-4">
           <div className="glass-panel px-8 py-5 rounded-[32px] border-4 border-white shadow-lg flex items-center gap-6">
              <div className="flex flex-col text-right">
                 <span className="text-[8px] font-black text-primary/30 uppercase tracking-widest mb-1">Rank Progress</span>
                 <span className="font-display font-black text-2xl text-primary flex items-center gap-2 justify-end">
                    {Object.values(progress).reduce((acc, p) => acc + (p.stars || 0), 0)}
                    <StarIcon size={20} fill="#8b5000" className="text-primary" />
                 </span>
              </div>
              <div className="w-[2px] h-10 bg-primary/5"></div>
              <div className="progress-orb">
                 <TrophyIcon size={24} className="text-primary" />
              </div>
           </div>
        </div>
      </header>

      <div className="flex-1 flex gap-10 min-h-0">
        {/* Main Strategic Map (Left - Draggable) */}
        <div className="flex-[2.5] relative overflow-hidden rounded-[64px] border-4 border-white shadow-2xl bg-white/30 backdrop-blur-sm">
           <div className="scanline-map"></div>
           
           {/* HUD Decorations */}
           <div className="hud-corner hud-corner-tl top-10! left-10!"></div>
           <div className="hud-corner hud-corner-tr top-10! right-10!"></div>
           <div className="hud-corner hud-corner-bl bottom-10! left-10!"></div>
           <div className="hud-corner hud-corner-br bottom-10! right-10!"></div>

           {/* Draggable Table Content */}
           <motion.div 
             drag 
             dragConstraints={{ left: -200, right: 200, top: -100, bottom: 100 }}
             className="w-full h-full p-20 cursor-grab active:cursor-grabbing"
           >
              <div className="relative w-full h-full">
                 {/* Path Connector SVG */}
                 <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <motion.path 
                       d="M 12,25 L 35,65 L 55,20 L 78,70 L 92,35" 
                       fill="none" 
                       stroke="#8b5000" 
                       strokeWidth="1" 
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
                    const isCompleted = (prog?.stars || 0) > 0;
                    const isBoss = stage.type === 'boss';
                    const isSelected = currentPreviewStage?.id === stage.id;
                    const pos = POSITIONS[idx];

                    return (
                      <motion.div
                        key={stage.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        style={{ left: pos.x, top: pos.y }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                      >
                         <div 
                           onClick={(e) => {
                              e.stopPropagation();
                              handleSelectStage(stage.id);
                           }}
                           className={`stage-node ${isBoss ? 'boss-node' : ''} ${isUnlocked ? 'unlocked' : 'locked'} ${isSelected ? 'active' : ''}`}
                         >
                            {isBoss ? (
                               <TrophyIcon size={isBoss ? 48 : 32} className={isUnlocked ? 'text-primary' : 'text-primary/20'} />
                            ) : isUnlocked ? (
                               <span className="text-3xl font-black text-primary italic leading-none">{stage.id}</span>
                            ) : (
                               <LockIcon size={24} className="text-primary/20" />
                            )}

                            {/* Star Indicators */}
                            {isUnlocked && (
                               <div className="absolute -bottom-2 flex gap-0.5">
                                  {[1, 2, 3].map((s) => (
                                     <StarIcon 
                                       key={s} 
                                       size={12} 
                                       fill={prog.stars >= s ? "#8b5000" : "transparent"} 
                                       className={prog.stars >= s ? "text-primary" : "text-primary/10"} 
                                     />
                                  ))}
                               </div>
                            )}

                            {/* Completed Check */}
                            {isCompleted && (
                               <div className="absolute -top-2 -right-2 size-7 bg-green-500 rounded-full border-4 border-white flex items-center justify-center text-white shadow-lg">
                                  <ShieldIcon size={12} />
                               </div>
                            )}
                         </div>

                         {/* Label */}
                         <div className="absolute top-full mt-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                            <span className="text-[11px] font-black text-primary/60 uppercase tracking-[0.2em] italic">{stage.theme}</span>
                         </div>
                      </motion.div>
                    );
                 })}
              </div>
           </motion.div>

           {/* Map Controls */}
           <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-10 z-20">
              <button 
                onClick={prevPage}
                disabled={currentPage === 0}
                className="size-16 bg-white rounded-2xl flex items-center justify-center shadow-xl border-4 border-white active:scale-90 transition-all disabled:opacity-20"
              >
                 <ChevronLeftIcon size={28} />
              </button>
              
              <div className="pagination-dial px-6 py-4">
                 {Array.from({ length: totalPages }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`size-2.5 rounded-full transition-all duration-500 ${currentPage === i ? 'w-10 bg-primary shadow-[0_0_15px_rgba(139,80,0,0.4)]' : 'bg-primary/20'}`}
                    />
                 ))}
              </div>

              <button 
                onClick={nextPage}
                disabled={currentPage === totalPages - 1}
                className="size-16 bg-white rounded-2xl flex items-center justify-center shadow-xl border-4 border-white active:scale-90 transition-all disabled:opacity-20"
              >
                 <ChevronRightIcon size={28} />
              </button>
           </div>
        </div>

        {/* Stage Inspector (Right) */}
        <aside className="w-[440px] flex flex-col gap-8 shrink-0">
           <AnimatePresence mode="wait">
              {currentPreviewStage && (
                 <motion.div
                   key={currentPreviewStage.id}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -20 }}
                   className="flex-1 flex flex-col"
                 >
                    <div className="stage-preview-card flex-1 p-10 flex flex-col relative">
                       <div className="absolute top-8 right-10 flex items-center gap-2">
                          <span className="text-[8px] font-black text-primary/30 uppercase tracking-[0.4em]">Sector Recon</span>
                          <SparklesIcon size={14} className="text-primary/40 font-black" />
                       </div>
                       
                       <div className="mb-10 pt-4">
                          <h3 className="text-5xl font-black text-primary italic uppercase tracking-tighter leading-none mb-6">{currentPreviewStage.theme}</h3>
                          <p className="text-sm text-primary/60 font-bold italic leading-relaxed border-l-4 border-primary/10 pl-6">"{currentPreviewStage.quote}"</p>
                       </div>

                       <div className="flex-1 flex flex-col gap-8">
                          {/* Difficulty & Rewards */}
                          <div className="grid grid-cols-2 gap-6">
                             <div className="bg-white/40 p-6 rounded-[32px] border-2 border-white shadow-sm flex flex-col">
                                <span className="text-[10px] font-black text-primary/40 uppercase tracking-widest mb-2">Độ khó</span>
                                <span className="text-xl font-black text-primary italic uppercase tracking-tighter">PHỨC TẠP</span>
                             </div>
                             <div className="bg-primary p-6 rounded-[32px] shadow-2xl shadow-primary/30 flex flex-col text-white relative overflow-hidden group">
                                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                                <span className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-2 relative z-10">Phần thưởng</span>
                                <div className="flex items-center gap-3 relative z-10">
                                   <ZapIcon size={20} className="text-white shadow-glow" />
                                   <span className="text-xl font-black italic uppercase">50 GEMS</span>
                                </div>
                             </div>
                          </div>

                          {/* Enemy Info */}
                          <div className="bg-white/40 rounded-[36px] border-2 border-white p-8 shadow-sm flex flex-col gap-6">
                             <div className="flex justify-between items-center">
                                <span className="text-[11px] font-black text-primary/40 uppercase tracking-widest">Đội hình thực thể địch</span>
                                <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                   <MapIcon size={20} className="font-black" />
                                </div>
                             </div>
                             <div className="flex -space-x-4">
                                {[1, 2, 3].map(i => (
                                   <div key={i} className="size-14 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center relative group/enemy overflow-hidden">
                                      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/enemy:opacity-100 transition-opacity"></div>
                                      <MapIcon size={24} className="text-primary/20" />
                                   </div>
                                ))}
                             </div>
                             <p className="text-[11px] text-primary/50 font-bold italic leading-relaxed">Màn chơi này mô phỏng các thuật toán logic cấp cao. Hãy chuẩn bị đội hình mạnh nhất.</p>
                          </div>

                          {/* Action */}
                          <div className="mt-auto pt-8 flex flex-col gap-5">
                             <motion.button
                               whileHover={{ scale: 1.02 }}
                               whileTap={{ scale: 0.98 }}
                               onClick={handleStartGame}
                               disabled={!progress[currentPreviewStage.id]?.isUnlocked}
                               className="w-full py-7 bg-primary text-white rounded-[28px] font-black text-lg uppercase tracking-[0.25em] shadow-[0_20px_40px_rgba(139,80,0,0.3)] disabled:grayscale disabled:opacity-40"
                             >
                                XUẤT QUÂN NGAY
                             </motion.button>
                             <div className="flex justify-center items-center gap-3 opacity-30">
                                <ShieldIcon size={14} />
                                <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Năng lượng tiêu hao: 10 AP</span>
                             </div>
                          </div>
                       </div>
                    </div>
                 </motion.div>
              )}
           </AnimatePresence>

           {/* Progress Bento (Bottom) */}
           <div className="bg-white rounded-[36px] p-8 shadow-xl border-4 border-white flex justify-between items-center mt-2">
              <div className="flex flex-col">
                 <span className="text-[10px] font-black text-primary/30 uppercase tracking-widest mb-1">Tiến trình hiện tại</span>
                 <span className="text-2xl font-black text-primary italic leading-none">{currentPreviewStage?.id || 1} <span className="text-primary/20">/ 25</span></span>
              </div>
              <div className="flex gap-4">
                 <div className="size-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary/40 border border-primary/5">
                    <StarIcon size={20} fill="currentColor" />
                 </div>
                 <div className="size-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary/40 border border-primary/5">
                    <SparklesIcon size={20} fill="currentColor" />
                 </div>
              </div>
           </div>
        </aside>
      </div>
    </div>
  );
};

export default DesktopCampaign;
