/**
 * PAGE: Quests (Desktop Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuestsLogic } from '../../../hooks/useQuestsLogic';
import type { Quest } from '../../../types/player.types';
import { 
  CheckCircleIcon, LightbulbIcon, TimerIcon, 
  ZapIcon, SparklesIcon, ShieldIcon, TrophyIcon,
  ChevronRightIcon
} from '../../../components/shared/Icons';
import RewardClaimModal from '../../../components/modals/RewardClaimModal';
import '../Quests.css';

const DesktopQuests: React.FC = () => {
  const q = useQuestsLogic();
  const completedCount = q.quests.filter((qu: Quest) => qu.current >= qu.goal).length;
  const totalCount = q.quests.length;
  const overallProgress = (completedCount / totalCount) * 100;
  const strokeDashoffset = 339.292 * (1 - overallProgress / 100);

  return (
    <div className="flex flex-col h-full overflow-hidden px-10 pt-0 pb-20 relative font-body selection:bg-primary-container bg-[#fcf9f2]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>
      
      <header className="flex justify-between items-end mb-12 mt-0 relative z-20">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-panel p-6 rounded-[32px] border-4 border-white shadow-xl flex flex-col gap-2"
        >
           <h1 className="text-5xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">TRUNG TÂM NHIỆM VỤ</h1>
        </motion.div>

        <div className="flex items-center gap-6 mb-4">
           <div className="glass-panel px-6 py-4 rounded-[28px] border-4 border-white shadow-lg flex items-center gap-6 bg-white/40 backdrop-blur-xl">
              <div className="flex flex-col text-right">
                 <span className="text-[8px] font-black text-primary/30 uppercase tracking-widest mb-1">XP Earned</span>
                 <span className="font-display font-black text-2xl text-primary flex items-center gap-2 justify-end">
                    {completedCount * 100}
                    <ZapIcon size={20} fill="#8b5000" className="text-primary" />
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
        {/* Main Quest List (Left - Scrollable) */}
        <div className="flex-2 overflow-y-auto pr-6 custom-scrollbar space-y-8 pb-10">
           {q.quests.map((quest: Quest, i: number) => {
              const isCompleted = quest.current >= quest.goal;
              const progress = Math.min(quest.current / quest.goal, 1);

              return (
                <motion.div 
                  key={quest.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`quest-card p-6 flex items-center gap-8 ${isCompleted ? 'completed border-green-400 shadow-lg shadow-green-500/5' : ''}`}
                >
                   {/* Quest Icon/Index */}
                   <div className={`quest-icon-box shrink-0 size-16 rounded-[20px] ${isCompleted ? 'completed' : ''}`}>
                      {isCompleted ? (
                         <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                            <CheckCircleIcon size={44} className="shadow-glow" />
                         </motion.div>
                      ) : <span className="text-xl">{String(i + 1).padStart(2, '0')}</span>}
                   </div>

                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-end mb-3">
                         <div>
                            <div className="flex items-center gap-3 mb-2">
                               <span className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Active Objective</span>
                               <div className="size-1.5 bg-primary/20 rounded-full"></div>
                               <span className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Sector: {quest.id}</span>
                            </div>
                            <h4 className="text-2xl font-black text-primary italic uppercase tracking-tighter leading-none">{quest.title}</h4>
                         </div>
                         <div className="text-right">
                            <span className={`text-2xl font-black italic ${isCompleted ? 'text-green-600' : 'text-primary'}`}>
                               {quest.current} <span className="text-primary/20 text-base">/ {quest.goal}</span>
                            </span>
                         </div>
                      </div>
                      
                      <p className="text-xs text-primary/60 font-bold italic mb-4 line-clamp-1 opacity-80">
                         {quest.description}
                      </p>
                      
                      <div className="quest-progress-bar h-2">
                         <motion.div 
                           initial={{ width: 0 }} 
                           animate={{ width: `${progress * 100}%` }} 
                           className="quest-progress-fill" 
                         />
                      </div>
                   </div>

                   {/* Rewards/Action Section */}
                   <div className="w-56 shrink-0 flex flex-col items-end">
                      <AnimatePresence mode="wait">
                         {quest.claimed ? (
                            <motion.div 
                               initial={{ opacity: 0, scale: 0.9 }}
                               animate={{ opacity: 1, scale: 1 }}
                               className="px-10 py-4 bg-green-500/10 text-green-600 rounded-[24px] border-2 border-green-500/20 text-[12px] font-black uppercase tracking-widest flex items-center gap-3"
                            >
                               <ShieldIcon size={16} />
                               VERIFIED
                            </motion.div>
                         ) : isCompleted ? (
                            <motion.button 
                               key="claim-btn"
                               initial={{ opacity: 0, scale: 0.9 }}
                               animate={{ opacity: 1, scale: 1 }}
                               whileHover={{ scale: 1.05 }}
                               whileTap={{ scale: 0.95 }}
                               onClick={() => q.handleClaim(quest.id)}
                               className="px-12 py-5 bg-green-500 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-2xl shadow-green-500/30 border-2 border-green-400"
                            >
                                CLAIM {quest.reward}
                               <ZapIcon size={16} fill="white" className="inline ml-2" />
                            </motion.button>
                         ) : (
                            <motion.div 
                               key="reward-info"
                               initial={{ opacity: 0 }}
                               animate={{ opacity: 1 }}
                               className="text-right"
                            >
                               <div className="flex items-center gap-3 justify-end">
                                  <span className="text-2xl font-black text-primary italic tracking-tight leading-none">{quest.reward}</span>
                                  <div className="size-8 bg-amber-400 rounded-lg flex items-center justify-center text-white shadow-lg shadow-amber-400/20">
                                     <ZapIcon size={16} fill="currentColor" />
                                  </div>
                               </div>
                               <p className="text-[9px] font-black text-primary/30 uppercase tracking-[0.2em] mt-2">Objective Reward</p>
                            </motion.div>
                         )}
                      </AnimatePresence>
                   </div>
                </motion.div>
              );
           })}
        </div>

        {/* Sidebar Summary (Right) */}
        <aside className="w-[360px] flex flex-col gap-8 shrink-0">
           {/* Progress Ring Bento */}
           <div className="glass-panel p-8 rounded-[48px] border-4 border-white shadow-2xl flex flex-col items-center relative overflow-hidden bg-white/40 backdrop-blur-2xl">
              <div className="absolute top-10 left-12 text-[10px] font-black text-primary/20 uppercase tracking-[0.4em]">Operational Status</div>
              
              <div className="status-ring-container my-10">
                 <svg className="status-ring-svg scale-110" viewBox="0 0 120 120">
                    <circle className="status-ring-bg" cx="60" cy="60" r="54" />
                    <motion.circle 
                      className="status-ring-fill" 
                      cx="60" cy="60" r="54" 
                      strokeDasharray="339.292"
                      initial={{ strokeDashoffset: 339.292 }}
                      animate={{ strokeDashoffset }}
                    />
                 </svg>
                 <div className="absolute flex flex-col items-center">
                    <span className="text-5xl font-black text-primary italic leading-none">{Math.round(overallProgress)}%</span>
                    <span className="text-[10px] font-black text-primary/30 uppercase tracking-widest mt-3">Progress</span>
                 </div>
              </div>

              <div className="w-full space-y-5">
                 <div className="flex justify-between items-center bg-primary/5 p-6 rounded-[32px] border-2 border-white shadow-sm">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black text-primary/30 uppercase tracking-widest">Verified Tasks</span>
                       <span className="text-2xl font-black text-primary italic">{completedCount} <span className="text-primary/20 text-lg">/ {totalCount}</span></span>
                    </div>
                    <SparklesIcon size={28} className="text-primary/20" />
                 </div>
              </div>
           </div>

           {/* Time Remaining Timer */}
           <div className="timer-hud shadow-2xl shadow-black/30 group bg-black/80">
              <div className="flex justify-between items-center mb-8">
                 <span className="text-[11px] font-black text-white/40 uppercase tracking-[0.4em]">Next Recon Cycle</span>
                 <TimerIcon size={22} className="text-white/30" />
              </div>
              <div className="text-6xl font-black text-white font-mono tracking-tighter italic leading-none flex items-baseline gap-3">
                 {q.timeLeft}
                 <span className="text-xs text-white/30 uppercase tracking-widest font-sans">REMAINING</span>
              </div>
           </div>

           {/* Strategic Intel */}
           <div className="intel-box group bg-primary/90">
              <div className="absolute -bottom-12 -right-12 opacity-10 rotate-12 group-hover:rotate-0 duration-700">
                 <LightbulbIcon size={220} />
              </div>
              <div className="relative z-10">
                 <div className="flex items-center gap-4 mb-8">
                    <div className="size-12 bg-white/20 rounded-[18px] flex items-center justify-center border-2 border-white/20 backdrop-blur-md">
                       <LightbulbIcon size={24} className="text-white" />
                    </div>
                    <h4 className="text-xl font-black uppercase tracking-[0.3em] text-white/90 italic">Strategic Intel</h4>
                 </div>
                 <p className="text-white/80 font-bold leading-relaxed mb-10 italic text-base border-l-4 border-white/20 pl-8">
                    Tập trung hoàn thành các nhiệm vụ rút bài để tích lũy tài nguyên thăng hoa đội hình nhanh nhất.
                 </p>
                 <button className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-white/50 hover:text-white transition-all group/btn">
                    ANALYZE MECHANICS
                    <ChevronRightIcon size={16} className="group-hover/btn:translate-x-2 transition-transform" />
                 </button>
              </div>
           </div>
         </aside>
      </div>

      <AnimatePresence>
        {q.rewardModal?.isOpen && (
           <RewardClaimModal 
             rewards={q.rewardModal.rewards} 
             onComplete={() => q.setRewardModal(null)} 
           />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DesktopQuests;
