/**
 * PAGE: Campaign Map (Desktop Premium Bento)
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../../store/gameStore';
import { usePlayerStore } from '../../../store/playerStore';
import { 
  StarIcon, TrophyIcon, LockIcon, 
  ChevronLeftIcon, ChevronRightIcon,
  ShieldIcon, SparklesIcon, CheckIcon,
  CoinIcon, GemIcon, ScrollIcon
} from '../../../components/shared/Icons';
import '../Campaign.css';

const DesktopCampaign: React.FC = () => {
  const navigate = useNavigate();
  // stages từ gameStore (static config)
  const { stages, setCurrentStage, startGame } = useGameStore();
  // progress từ playerStore (persisted)
  const { progress, setCurrentStage: setPlayerStage, updateProgress } = usePlayerStore();

  const [currentPage, setCurrentPage] = useState(0);
  const [selectedPreviewStageId, setSelectedPreviewStageId] = useState<number | null>(null);

  const STAGES_PER_PAGE = 5;
  const mainStages = stages.filter(s => !s.isSideBranch);
  const mainStagesOnPage = mainStages.slice(currentPage * STAGES_PER_PAGE, (currentPage + 1) * STAGES_PER_PAGE);
  const totalPages = Math.ceil(mainStages.length / STAGES_PER_PAGE);

  const POSITIONS = [
    { x: '12%', y: '25%' },
    { x: '35%', y: '65%' },
    { x: '55%', y: '20%' },
    { x: '78%', y: '70%' },
    { x: '92%', y: '35%' },
  ];

  // Mặc định chọn ải đầu tiên chưa hoàn thành, hoặc ải đầu tiên trên trang
  const currentPreviewStage = selectedPreviewStageId
    ? stages.find(s => s.id === selectedPreviewStageId)
    : mainStagesOnPage.find(s => progress[s.id]?.isUnlocked && (progress[s.id]?.stars || 0) === 0)
      || mainStagesOnPage[0];

  const handleSelectStage = (stageId: number) => {
    const stageProgress = progress[stageId];
    if (!stageProgress?.isUnlocked) return;
    setSelectedPreviewStageId(stageId);
  };

  const handleStartGame = () => {
    if (!currentPreviewStage) return;
    
    // Kiểm tra lượt chơi đối với ải Boss
    const isBoss = currentPreviewStage.type === 'boss';
    const attempts = stageProgress?.dailyAttempts || 0;
    const today = new Date().toISOString().split('T')[0];
    const isSameDay = stageProgress?.lastAttemptDate === today;
    const remainingAttempts = isBoss ? (isSameDay ? 3 - attempts : 3) : Infinity;

    if (isBoss && remainingAttempts <= 0) {
      alert("Bạn đã hết lượt chơi Boss hôm nay! Hãy quay lại vào ngày mai.");
      return;
    }

    // Ghi ID ải vào cả 2 store (gameStore dùng trong trận, playerStore persist)
    setCurrentStage(currentPreviewStage.id);
    setPlayerStage?.(currentPreviewStage.id);
    startGame('campaign', 'medium');
    navigate('/battle/arena');
  };

  // Phần thưởng của ải đang chọn
  const stageReward = currentPreviewStage?.rewards;
  const stageProgress = currentPreviewStage ? progress[currentPreviewStage.id] : null;
  const totalStars = Object.values(progress).reduce((acc, p) => acc + (p.stars || 0), 0);
  const isUnlocked = currentPreviewStage ? progress[currentPreviewStage.id]?.isUnlocked : false;

  const nextPage = () => { if (currentPage < totalPages - 1) setCurrentPage(v => v + 1); };
  const prevPage = () => { if (currentPage > 0) setCurrentPage(v => v - 1); };

  // Debug: unlock ngay ải 1 nếu chưa có (edge case khi store chưa hydrate)
  React.useEffect(() => {
    if (!progress[1]) {
      updateProgress(1, 0, 0);
    }
  }, [progress, updateProgress]);

  return (
    <div className="flex flex-col h-screen overflow-hidden px-10 pt-10 pb-20 relative font-body selection:bg-primary-container bg-[#fcf9f2]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>
      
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
                    {totalStars}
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
        {/* Main Strategic Map (Left) */}
        <div className="flex-[2.5] relative overflow-hidden rounded-[64px] border-4 border-white shadow-2xl bg-white/30 backdrop-blur-sm">
           <div className="scanline-map"></div>
           <div className="hud-corner hud-corner-tl top-10! left-10!"></div>
           <div className="hud-corner hud-corner-tr top-10! right-10!"></div>
           <div className="hud-corner hud-corner-bl bottom-10! left-10!"></div>
           <div className="hud-corner hud-corner-br bottom-10! right-10!"></div>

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
                       fill="none" stroke="#8b5000" strokeWidth="1" 
                       className="map-path-glow"
                       initial={{ pathLength: 0 }}
                       animate={{ pathLength: 1 }}
                       transition={{ duration: 2 }}
                    />
                 </svg>

                 {/* Stage Nodes */}
                 {mainStagesOnPage.map((stage, idx) => {
                    const prog = progress[stage.id];
                    const isStageUnlocked = prog?.isUnlocked;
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
                           onClick={(e) => { e.stopPropagation(); handleSelectStage(stage.id); }}
                           className={`stage-node ${isBoss ? 'boss-node' : ''} ${isStageUnlocked ? 'unlocked' : 'locked'} ${isSelected ? 'active' : ''} ${!isStageUnlocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                         >
                            {isBoss ? (
                               <TrophyIcon size={isBoss ? 48 : 32} className={isStageUnlocked ? 'text-primary' : 'text-primary/20'} />
                            ) : isStageUnlocked ? (
                               <span className="text-3xl font-black text-primary italic leading-none">{stage.id}</span>
                            ) : (
                               <LockIcon size={24} className="text-primary/20" />
                            )}

                             {/* Star Indicators */}
                             {isStageUnlocked && (
                                <div className="absolute -bottom-4 flex gap-0.5 z-20">
                                   {[1, 2, 3].map((s) => (
                                      <StarIcon 
                                        key={s} size={14} 
                                        fill={(prog?.stars || 0) >= s ? "#f59e0b" : "transparent"} 
                                        className={(prog?.stars || 0) >= s ? "text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" : "text-primary/10"} 
                                      />
                                   ))}
                                </div>
                             )}

                             {/* Completed Check */}
                             {isCompleted && (
                                <div className="absolute -top-3 -right-3 size-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center text-white shadow-xl z-30">
                                   <CheckIcon size={14} />
                                </div>
                             )}
                         </div>

                         {/* Label */}
                         <div className="absolute top-full mt-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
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
                onClick={prevPage} disabled={currentPage === 0}
                className="size-16 bg-white rounded-2xl flex items-center justify-center shadow-xl border-4 border-white active:scale-90 transition-all disabled:opacity-20"
              >
                 <ChevronLeftIcon size={28} />
              </button>
              
              <div className="pagination-dial px-6 py-4">
                 {Array.from({ length: totalPages }).map((_, i) => (
                    <div 
                      key={i} 
                      onClick={() => setCurrentPage(i)}
                      className={`size-2.5 rounded-full transition-all duration-500 cursor-pointer ${currentPage === i ? 'w-10 bg-primary shadow-[0_0_15px_rgba(139,80,0,0.4)]' : 'bg-primary/20'}`}
                    />
                 ))}
              </div>

              <button 
                onClick={nextPage} disabled={currentPage === totalPages - 1}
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
                       
                       <div className="mb-10 pt-4 text-center relative">
                          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full opacity-30 -z-10"></div>
                          <h3 className="text-5xl font-black text-primary italic uppercase tracking-tighter leading-tight mb-4 px-4 drop-shadow-sm">{currentPreviewStage.theme}</h3>
                          <div className="flex items-center justify-center gap-4 text-[11px] text-primary/40 font-black uppercase tracking-widest">
                             <span className="w-12 h-px bg-primary/10"></span>
                             <span>Chiến dịch {currentPreviewStage.id}</span>
                             <span className="w-12 h-px bg-primary/10"></span>
                          </div>
                       </div>

                       <div className="flex-1 flex flex-col gap-8">
                          {/* Target Score & Boss Attempts */}
                          <div className="flex gap-4">
                             <div className="flex-1 bg-white/40 p-5 rounded-[28px] border-2 border-white shadow-sm flex flex-col items-center">
                                <span className="text-[9px] font-black text-primary/40 uppercase tracking-widest mb-1">Mục tiêu</span>
                                <span className="text-lg font-black text-primary italic uppercase text-center">
                                  {currentPreviewStage.type === 'boss' ? '💀 BOSS LEVEL' : `${currentPreviewStage.targetScore.toLocaleString()} ĐIỂM`}
                                </span>
                             </div>
                             {currentPreviewStage.type === 'boss' && (
                                <div className="flex-1 bg-primary/5 p-5 rounded-[28px] border-2 border-primary/10 shadow-sm flex flex-col items-center">
                                   <span className="text-[9px] font-black text-primary/40 uppercase tracking-widest mb-1">Lượt chơi Boss</span>
                                   <span className={`text-lg font-black italic ${(stageProgress?.lastAttemptDate === new Date().toISOString().split('T')[0] ? (stageProgress?.dailyAttempts || 0) : 0) >= 3 ? 'text-red-500' : 'text-primary'}`}>
                                     {3 - (stageProgress?.lastAttemptDate === new Date().toISOString().split('T')[0] ? (stageProgress?.dailyAttempts || 0) : 0)} / 3
                                   </span>
                                </div>
                             )}
                          </div>

                          {/* High Score & Stars (Always visible for unlocked stages) */}
                          {isUnlocked && (
                            <div className={`bg-white/60 border-2 ${stageProgress && stageProgress.stars > 0 ? 'border-green-200 bg-green-50/30' : 'border-white'} p-6 rounded-[32px] flex items-center justify-between shadow-sm`}>
                              <div>
                                <span className="text-[10px] font-black text-primary/40 uppercase tracking-widest block mb-2">Thành tích tốt nhất</span>
                                <div className="flex items-baseline gap-2">
                                   <span className={`text-2xl font-black ${stageProgress && stageProgress.stars > 0 ? 'text-green-700' : 'text-primary'}`}>
                                      {stageProgress ? stageProgress.bestScore.toLocaleString() : '0'}
                                   </span>
                                   <span className="text-[10px] font-black text-primary/20 uppercase">Điểm</span>
                                </div>
                              </div>
                              <div className="flex gap-1.5 bg-white/40 p-2 rounded-2xl border border-white/50">
                                {[1, 2, 3].map(s => (
                                  <StarIcon key={s} size={22} fill={(stageProgress?.stars || 0) >= s ? "#f59e0b" : "transparent"} className={(stageProgress?.stars || 0) >= s ? "text-amber-500 shadow-glow" : "text-primary/10"} />
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="bg-white/40 rounded-[36px] border-2 border-white p-8 shadow-sm flex flex-col gap-4">
                             <div className="flex items-center gap-3">
                                <div className="size-8 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                   <SparklesIcon size={16} />
                                </div>
                                <span className="text-[11px] font-black text-primary uppercase tracking-widest">Ghi chú chiến dịch</span>
                             </div>
                             <p className="text-[12px] text-primary/60 font-bold italic leading-relaxed">
                                {stageProgress && stageProgress.stars > 0 
                                   ? "Bạn đã hoàn thành xuất sắc thử thách này. Hãy tiếp tục chinh phục những đỉnh cao mới!" 
                                   : "Thử thách này yêu cầu sự tập trung và tư duy logic sắc bén. Chúc bạn may mắn!"}
                             </p>
                          </div>

                          {/* Reward & Action */}
                          <div className="mt-auto pt-4 flex flex-col gap-4">
                              {/* Red Star Material Tooltip (Boss only) */}
                              {currentPreviewStage.type === 'boss' && (
                                <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-3 flex items-center gap-3">
                                  <div className="size-10 bg-red-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-500/20 group cursor-help relative">
                                    <ScrollIcon size={20} />
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 p-4 bg-slate-900/95 backdrop-blur-xl text-white text-[11px] rounded-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[100] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/20 ring-1 ring-white/10">
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="size-2 bg-red-500 rounded-full animate-ping"></div>
                                        <div className="font-black text-red-500 uppercase tracking-widest text-[12px]">Sách Toán Cổ</div>
                                      </div>
                                      <div className="font-bold italic text-slate-300 leading-relaxed text-[11px]">
                                        "Tri thức cổ xưa được phong ấn, tương truyền có thể phá vỡ giới hạn cuối cùng của thẻ bài..."
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-red-600 uppercase tracking-tighter">SÁCH TOÁN CỔ</span>
                                    <span className="text-[9px] font-bold text-red-900/30 italic">Nguồn năng lượng huyền bí...</span>
                                  </div>
                                </div>
                              )}

                             {/* Rewards Banner - Now above Start Button */}
                             <div className="bg-linear-to-r from-amber-500 to-orange-600 p-6 rounded-[28px] shadow-2xl shadow-orange-500/20 flex flex-col text-white relative overflow-hidden group border-2 border-white/30">
                                <div className="absolute inset-0 bg-white/10 animate-pulse"></div>
                                <div className="flex justify-between items-center relative z-10">
                                   <span className="text-[9px] font-black text-white/60 uppercase tracking-[0.2em]">
                                      {stageProgress && stageProgress.stars >= 3 ? 'Thưởng cày lại (REPLAY)' : 'Phần thưởng màn chơi'}
                                   </span>
                                   <div className="flex items-center gap-4">
                                      {stageReward?.gems && (
                                        <div className="flex items-center gap-2">
                                          <GemIcon size={18} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                                          <span className="text-lg font-black italic">{stageReward.gems}</span>
                                        </div>
                                      )}
                                      {stageProgress && stageProgress.stars >= 3 ? (
                                        <div className="flex items-center gap-2">
                                          <CoinIcon size={18} className="text-white" />
                                          <span className="text-base font-black italic">{currentPreviewStage.type === 'boss' ? '10,000' : '5,000'}</span>
                                        </div>
                                      ) : (
                                        stageReward?.gold && (
                                          <div className="flex items-center gap-2">
                                            <CoinIcon size={18} className="text-white" />
                                            <span className="text-base font-black italic">{stageReward.gold.toLocaleString()}</span>
                                          </div>
                                        )
                                      )}
                                   </div>
                                </div>
                             </div>

                             <motion.button
                               whileHover={{ scale: 1.02 }}
                               whileTap={{ scale: 0.96 }}
                               onClick={handleStartGame}
                               disabled={!isUnlocked}
                               className="w-full py-7 bg-linear-to-r from-primary to-[#a66000] text-white rounded-[28px] font-black text-xl uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(139,80,0,0.4)] border-2 border-white/30 relative overflow-hidden disabled:grayscale disabled:opacity-40 transition-all"
                             >
                                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                {isUnlocked ? 'XUẤT QUÂN NGAY' : '🔒 CHƯA MỞ KHÓA'}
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
                 <span className="text-2xl font-black text-primary italic leading-none">
                   {Object.values(progress).filter(p => p.isUnlocked).length} <span className="text-primary/20">/ {mainStages.length}</span>
                 </span>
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
