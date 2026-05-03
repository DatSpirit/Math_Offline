/**
 * PAGE: Quests (Mobile Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuestsLogic } from '../../../hooks/useQuestsLogic';
import type { Quest } from '../../../types/player.types';
import { 
  CheckCircleIcon, TimerIcon, 
  ZapIcon, SparklesIcon, ShieldIcon, TrophyIcon
} from '../../../components/shared/Icons';
import '../Quests.css';

const MobileQuests: React.FC = () => {
  const q = useQuestsLogic();
  const completedCount = q.quests.filter((qu: Quest) => qu.current >= qu.goal).length;
  const totalCount = q.quests.length;
  const overallProgress = (completedCount / totalCount) * 100;

  return (
    <div className="flex flex-col h-full bg-[#fcf9f2] relative font-body overflow-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] hologram-grid"></div>
      
      {/* Premium HUD Header */}
      <header className="z-40 bg-[#fcf9f2]/40 backdrop-blur-3xl px-5 pt-10 pb-6 border-b-4 border-white shadow-xl shrink-0">
        <div className="flex justify-between items-end mb-6">
           <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-widest w-fit mb-2 border border-primary/5">OPERATIONS</div>
              <h1 className="text-2xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">NHIỆM VỤ</h1>
           </motion.div>
           
           <div className="relative size-16 flex items-center justify-center">
              <svg className="absolute inset-0 -rotate-90 scale-110" viewBox="0 0 40 40">
                 <circle className="stroke-primary/5 fill-none" strokeWidth="4" cx="20" cy="20" r="17" />
                 <motion.circle 
                    className="stroke-primary fill-none" strokeWidth="4" cx="20" cy="20" r="17" 
                    strokeDasharray="106.8"
                    initial={{ strokeDashoffset: 106.8 }}
                    animate={{ strokeDashoffset: 106.8 * (1 - overallProgress / 100) }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                 />
              </svg>
              <span className="text-[10px] font-black text-primary italic">{Math.round(overallProgress)}%</span>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
           <div className="bg-white/60 p-4 rounded-2xl border-2 border-white shadow-sm flex items-center gap-3 backdrop-blur-md">
              <div className="size-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary border border-primary/5">
                 <TrophyIcon size={18} />
              </div>
              <div className="flex flex-col">
                 <span className="text-[7px] font-black text-primary/30 uppercase tracking-widest leading-none mb-1">Done</span>
                 <span className="text-sm font-black text-primary italic leading-none">{completedCount} <span className="text-[9px] text-primary/20">/ {totalCount}</span></span>
              </div>
           </div>
           <div className="bg-primary p-4 rounded-2xl border-2 border-primary/5 shadow-2xl shadow-primary/30 flex items-center gap-3 text-white">
              <div className="size-10 bg-white/10 rounded-xl flex items-center justify-center text-white border border-white/10">
                 <TimerIcon size={18} />
              </div>
              <div className="flex flex-col">
                 <span className="text-[7px] font-black text-white/40 uppercase tracking-widest leading-none mb-1">Reset</span>
                 <span className="text-xs font-black italic font-mono tracking-tighter">{q.timeLeft}</span>
              </div>
           </div>
        </div>
      </header>

      {/* Quest List Container */}
      <div className="flex-1 overflow-y-auto px-5 py-6 custom-scrollbar space-y-4 pb-24">
         {q.quests.map((quest: Quest, i: number) => {
            const isCompleted = quest.current >= quest.goal;
            const progress = Math.min(quest.current / quest.goal, 1);

            return (
              <motion.div 
                key={quest.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`quest-card p-4 flex flex-col gap-5 border-2 ${isCompleted ? 'completed border-green-400' : ''}`}
              >
                 <div className="flex justify-between items-start">
                    <div className="flex gap-4 items-center">
                       <div className={`size-12 rounded-xl flex items-center justify-center text-lg font-black italic border-2 border-white shadow-lg ${isCompleted ? 'bg-green-500 text-white' : 'bg-white text-primary/20'}`}>
                          {isCompleted ? (
                             <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                                <CheckCircleIcon size={20} />
                             </motion.div>
                          ) : <span>{String(i + 1).padStart(2, '0')}</span>}
                       </div>
                       <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-black text-primary italic uppercase tracking-tighter leading-tight mb-1 truncate">{quest.title}</h4>
                          <div className="flex items-center gap-1.5">
                             <div className="size-5 bg-amber-400 rounded-md flex items-center justify-center text-white shadow-md">
                                <ZapIcon size={10} fill="currentColor" />
                             </div>
                             <span className="text-[8px] font-black text-primary/40 uppercase tracking-widest">{quest.reward} Vàng</span>
                          </div>
                       </div>
                    </div>
                    
                    <div className="text-right shrink-0">
                       <span className={`text-sm font-black italic ${isCompleted ? 'text-green-600' : 'text-primary'}`}>
                          {quest.current}<span className="text-primary/10 text-[10px]">/{quest.goal}</span>
                       </span>
                    </div>
                 </div>

                 <div className="quest-progress-bar h-2">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${progress * 100}%` }} className="quest-progress-fill" />
                 </div>

                 <AnimatePresence mode="wait">
                    {isCompleted && !quest.claimed && (
                       <motion.button 
                         key="claim-btn"
                         initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                         whileTap={{ scale: 0.95 }}
                         onClick={() => q.handleClaim(quest.id, quest.title)}
                         className="w-full py-4 bg-green-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-green-500/30 border-2 border-green-400"
                       >
                          CLAIM REWARD
                       </motion.button>
                    )}

                    {quest.claimed && (
                       <motion.div 
                         key="claimed-badge"
                         initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                         className="flex items-center justify-center gap-2 py-3 bg-green-50/50 rounded-xl text-green-600 text-[8px] font-black uppercase tracking-[0.3em] border border-green-500/10"
                       >
                          <ShieldIcon size={12} />
                          COMPLETED
                       </motion.div>
                    )}
                 </AnimatePresence>
              </motion.div>
            );
         })}

         {/* Strategic Intel Mini-Banner */}
         <div className="intel-box p-6 rounded-[32px] mt-2 relative overflow-hidden bg-primary/95">
            <SparklesIcon className="absolute -bottom-2 -right-2 text-white/5" size={80} />
            <div className="relative z-10">
               <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/90 mb-3 flex items-center gap-2 italic">
                  <div className="size-6 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-md">
                     <ZapIcon size={10} fill="currentColor" />
                  </div>
                  Intel Phái
               </h4>
               <p className="text-[9px] text-white/70 font-bold leading-relaxed italic border-l-2 border-white/20 pl-4">
                  Hoàn thành chuỗi nhiệm vụ ngày để nhận đủ vàng nâng cấp đội hình bài UR.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default MobileQuests;
