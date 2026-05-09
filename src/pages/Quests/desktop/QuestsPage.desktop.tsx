/**
 * PAGE: Quests (Desktop Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuestsLogic } from '../../../hooks/useQuestsLogic';
import type { Quest } from '../../../types/player.types';
import { 
  CheckCircleIcon, TimerIcon, 
  ZapIcon, SparklesIcon, TrophyIcon, CoinsIcon, GemIcon
} from '../../../components/shared/Icons';
import RewardClaimModal from '../../../components/modals/RewardClaimModal';
import '../Quests.css';

const DesktopQuests: React.FC = () => {
  const q = useQuestsLogic();
  const [activeTab, setActiveTab] = React.useState<'daily' | 'weekly'>('daily');

  const currentQuests = activeTab === 'daily' ? q.dailyQuests : q.weeklyQuests;
  const timeLeft = activeTab === 'daily' ? q.dailyTimeLeft : q.weeklyTimeLeft;
  
  const completedCount = currentQuests.filter((qu: Quest) => qu.completed).length;
  const totalCount = currentQuests.length;
  const overallProgress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const strokeDashoffset = 339.292 * (1 - overallProgress / 100);

  return (
    <div className="flex flex-col h-full overflow-hidden px-10 pt-4 pb-12 relative font-body selection:bg-primary-container bg-[#fcf9f2]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>
      
      <header className="flex justify-between items-center mb-8 mt-0 relative z-20">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex flex-col gap-1"
        >
           <div className="flex items-center gap-4">
              <h1 className="text-5xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">NHIỆM VỤ</h1>
              <div className="h-1 w-20 bg-primary/20 rounded-full mt-2"></div>
           </div>
           <p className="text-primary/40 font-black text-xs uppercase tracking-[0.3em] ml-1">Mission Command Center</p>
        </motion.div>

        <div className="flex items-center gap-4">
           <div className="flex bg-white/60 p-2 rounded-[24px] border-4 border-white shadow-xl backdrop-blur-md">
              <button 
                onClick={() => setActiveTab('daily')}
                className={`px-8 py-3 rounded-2xl text-xs font-black transition-all flex items-center gap-2 ${activeTab === 'daily' ? 'bg-primary text-white shadow-lg' : 'text-primary/40 hover:bg-primary/5'}`}
              >
                 <ZapIcon size={14} fill={activeTab === 'daily' ? 'white' : 'transparent'} />
                 HÀNG NGÀY
              </button>
              <button 
                onClick={() => setActiveTab('weekly')}
                className={`px-8 py-3 rounded-2xl text-xs font-black transition-all flex items-center gap-2 ${activeTab === 'weekly' ? 'bg-primary text-white shadow-lg' : 'text-primary/40 hover:bg-primary/5'}`}
              >
                 <TrophyIcon size={14} fill={activeTab === 'weekly' ? 'white' : 'transparent'} />
                 HÀNG TUẦN
              </button>
           </div>
        </div>
      </header>

      <div className="flex-1 flex gap-8 min-h-0">
        {/* Main Quest List (Left) */}
        <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar space-y-4 pb-10">
           {currentQuests.map((quest: Quest, i: number) => {
              const isCompleted = quest.completed;
              const progress = Math.min(quest.current / quest.goal, 1);

              return (
                <motion.div 
                  key={quest.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`group p-5 rounded-[32px] border-4 flex items-center gap-6 transition-all bg-white/60 backdrop-blur-md hover:bg-white/80 ${isCompleted ? 'border-green-400/50 bg-green-50/20' : 'border-white shadow-lg shadow-black/5'}`}
                >
                   {/* Quest Icon */}
                   <div className={`shrink-0 size-14 rounded-2xl flex items-center justify-center border-2 ${isCompleted ? 'bg-green-500 text-white border-green-400' : 'bg-white text-primary/20 border-primary/5'}`}>
                      {isCompleted ? <CheckCircleIcon size={28} /> : <span className="text-lg font-black italic">{i + 1}</span>}
                   </div>

                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2">
                         <div>
                            <h4 className="text-lg font-black text-primary italic uppercase tracking-tighter leading-none mb-1">{quest.title}</h4>
                            <p className="text-xs text-primary/50 font-bold italic line-clamp-1">{quest.description}</p>
                         </div>
                         <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 bg-amber-400/10 px-3 py-1.5 rounded-xl border border-amber-400/20">
                               <CoinsIcon size={14} className="text-amber-500" />
                               <span className="text-sm font-black text-amber-600">+{quest.reward}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-blue-400/10 px-3 py-1.5 rounded-xl border border-blue-400/20">
                               <GemIcon size={14} className="text-blue-500" />
                               <span className="text-sm font-black text-blue-600">+{quest.rewardGems}</span>
                            </div>
                         </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                         <div className="flex-1 h-2 bg-primary/5 rounded-full overflow-hidden border border-primary/5">
                            <motion.div 
                              initial={{ width: 0 }} 
                              animate={{ width: `${progress * 100}%` }} 
                              className={`h-full ${isCompleted ? 'bg-green-500' : 'bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.3)]'}`} 
                            />
                         </div>
                         <span className={`text-sm font-black italic shrink-0 ${isCompleted ? 'text-green-600' : 'text-primary/40'}`}>
                            {quest.current} <span className="opacity-30">/ {quest.goal}</span>
                         </span>
                      </div>
                   </div>

                   {/* Action */}
                   <div className="w-40 shrink-0 flex justify-end">
                      <AnimatePresence mode="wait">
                         {quest.claimed ? (
                            <div className="px-6 py-3 bg-green-100 text-green-600 rounded-2xl border-2 border-green-200 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                               <CheckCircleIcon size={14} />
                               HOÀN THÀNH
                            </div>
                         ) : isCompleted ? (
                            <motion.button 
                              key="claim-btn"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => q.handleClaim(quest.id)}
                              className="px-8 py-3 bg-green-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-green-500/20"
                            >
                                NHẬN THƯỞNG
                            </motion.button>
                         ) : (
                            <div className="text-[10px] font-black text-primary/20 uppercase tracking-[0.2em] italic">Đang thực hiện...</div>
                         )}
                      </AnimatePresence>
                   </div>
                </motion.div>
              );
           })}
        </div>

        {/* Sidebar (Right) */}
        <aside className="w-[320px] flex flex-col gap-6 shrink-0">
           {/* Status Card */}
           <div className="bg-white/60 p-8 rounded-[40px] border-4 border-white shadow-2xl flex flex-col items-center backdrop-blur-2xl">
              <div className="relative size-40 mb-6 flex items-center justify-center">
                 <svg className="absolute inset-0 -rotate-90 scale-110" viewBox="0 0 120 120">
                    <circle className="stroke-primary/5 fill-none" strokeWidth="8" cx="60" cy="60" r="54" />
                    <motion.circle 
                      className="stroke-primary fill-none" strokeWidth="8" cx="60" cy="60" r="54" 
                      strokeDasharray="339.292"
                      initial={{ strokeDashoffset: 339.292 }}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                 </svg>
                 <div className="flex flex-col items-center">
                    <span className="text-4xl font-black text-primary italic leading-none">{Math.round(overallProgress)}%</span>
                    <span className="text-[9px] font-black text-primary/30 uppercase tracking-widest mt-2">Tổng thể</span>
                 </div>
              </div>

              <div className="w-full space-y-3">
                 <div className="flex justify-between items-center bg-white/80 p-4 rounded-2xl border-2 border-white">
                    <span className="text-[10px] font-black text-primary/40 uppercase">Đã xong</span>
                    <span className="text-xl font-black text-primary italic">{completedCount}/{totalCount}</span>
                 </div>
              </div>
           </div>

           {/* Timer HUD */}
           <div className="bg-primary p-8 rounded-[40px] border-4 border-white shadow-2xl text-white relative overflow-hidden">
              <TimerIcon className="absolute -bottom-4 -right-4 opacity-10" size={120} />
              <div className="relative z-10">
                 <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.3em] mb-4 block">
                    {activeTab === 'daily' ? 'LÀM MỚI HÀNG NGÀY' : 'KẾT THÚC TUẦN'}
                 </span>
                 <div className="text-5xl font-black italic font-mono tracking-tighter mb-2">
                    {timeLeft}
                 </div>
                 <div className="h-1 w-full bg-white/20 rounded-full">
                    <motion.div 
                      className="h-full bg-amber-400" 
                      animate={{ width: activeTab === 'daily' ? '100%' : '60%' }} 
                    />
                 </div>
              </div>
           </div>

           {/* Intel */}
           <div className="bg-amber-400 p-8 rounded-[40px] border-4 border-white shadow-2xl text-amber-950 relative overflow-hidden flex-1">
              <SparklesIcon className="absolute -top-4 -left-4 opacity-20" size={100} />
              <div className="relative z-10 h-full flex flex-col">
                 <h4 className="text-lg font-black uppercase italic mb-4">Chiến Lược</h4>
                 <p className="text-sm font-bold italic leading-relaxed opacity-80 flex-1">
                    {activeTab === 'daily' 
                      ? "Nhiệm vụ hàng ngày giúp bạn duy trì lượng vàng ổn định để mua các thẻ số cơ bản trong shop."
                      : "Nhiệm vụ tuần là nguồn thu nhập chính để bạn sở hữu các thẻ bài hiếm và nâng cấp kỹ năng tối thượng."}
                 </p>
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
