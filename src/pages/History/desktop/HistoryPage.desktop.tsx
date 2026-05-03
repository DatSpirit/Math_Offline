/**
 * PAGE: History (Desktop Premium Bento)
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistoryStore } from '../../../store/historyStore';
import { usePlayerStore } from '../../../store/playerStore';
import type { MatchRecord } from '../../../types/history.types';
import { 
  TrophyIcon, ClockIcon, TargetIcon, 
  ChevronRightIcon, ActivityIcon
} from '../../../components/shared/Icons';
import DetailedHistory from '../../../components/game/DetailedHistory';
import LoadingScreen from '../../../components/shared/LoadingScreen.tsx';
import '../History.css';

const DesktopHistory: React.FC = () => {
  const { matches, stats } = useHistoryStore();
  const hasHydrated = usePlayerStore(s => s.hasHydrated);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'high_score' | 'low_score'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  if (!hasHydrated) return <LoadingScreen message="Đang nạp lịch sử đấu..." />;

  // Sort logic
  const sortedMatches = [...matches].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortBy === 'oldest') return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sortBy === 'high_score') return Math.max(b.player1.score, b.player2.score) - Math.max(a.player1.score, a.player2.score);
    if (sortBy === 'low_score') return Math.min(a.player1.score, a.player2.score) - Math.min(b.player1.score, b.player2.score);
    return 0;
  });

  // Pagination logic
  const totalPages = Math.ceil(sortedMatches.length / itemsPerPage);
  const paginatedMatches = sortedMatches.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const newestMatchId = matches.length > 0 ? [...matches].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].id : null;

  return (
    <div className="flex flex-col h-full overflow-hidden px-10 pt-0 pb-20 relative font-body selection:bg-primary-container bg-[#fcf9f2]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>
      
      <header className="flex justify-between items-end mb-8 mt-0 relative z-20">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-panel p-6 rounded-[32px] border-4 border-white shadow-xl flex flex-col gap-2 bg-white/40 backdrop-blur-2xl"
        >
           <h1 className="text-5xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">LỊCH SỬ CHIẾN ĐẤU</h1>
        </motion.div>

        <div className="flex bg-white/60 backdrop-blur-md p-1.5 rounded-[22px] border-2 border-white shadow-sm gap-1 mb-4">
            {(['newest', 'oldest', 'high_score', 'low_score'] as const).map((s) => (
               <button 
                  key={s}
                  onClick={() => { setSortBy(s); setCurrentPage(1); }}
                  className={`px-5 py-2.5 rounded-[16px] text-[9px] font-black uppercase tracking-widest transition-all ${sortBy === s ? 'bg-primary text-white shadow-lg scale-105' : 'text-primary/40 hover:text-primary hover:bg-primary/5'}`}
               >
                  {s === 'newest' ? 'Mới nhất' : s === 'oldest' ? 'Cũ nhất' : s === 'high_score' ? 'Điểm cao' : 'Điểm thấp'}
               </button>
            ))}
         </div>
      </header>

      <div className="flex flex-col gap-6 min-h-0">
        {/* Stats Bento Grid */}
        <div className="grid grid-cols-4 gap-4 shrink-0">
           <StatTile icon={<ActivityIcon size={24} />} label="Total Ops" value={stats.totalGames || 0} color="indigo" />
           <StatTile icon={<TrophyIcon size={24} />} label="Victories" value={stats.wins || 0} color="emerald" />
           <StatTile icon={<TargetIcon size={24} />} label="Win Efficiency" value={`${(stats.winRate || 0).toFixed(1)}%`} color="amber" />
           <StatTile icon={<ClockIcon size={24} />} label="Max Streak" value={stats.longestWinStreak || 0} color="sky" />
        </div>

        {/* Matches List Container */}
        <div className="flex-1 flex flex-col min-h-0">
           {matches.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel p-32 text-center border-4 border-white rounded-[64px] shadow-2xl bg-white/40"
              >
                 <div className="text-8xl mb-8 opacity-20 filter grayscale">📜</div>
                 <h3 className="text-2xl font-black text-primary/20 uppercase tracking-[0.3em]">No Combat Records Detected</h3>
              </motion.div>
           ) : (
              <>
                <div className="flex-1 overflow-y-auto pr-6 custom-scrollbar history-list-scroll pb-4">
                   <div className="grid grid-cols-2 gap-4">
                      {paginatedMatches.map((match, i) => (
                        <MatchRow 
                          key={match.id} 
                          match={match} 
                          index={i} 
                          displayIndex={(currentPage - 1) * itemsPerPage + i + 1}
                          isNew={match.id === newestMatchId}
                        />
                      ))}
                   </div>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                   <div className="flex justify-center items-center gap-4 py-4 border-t border-primary/5">
                      <button 
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                        className="px-6 py-2 rounded-xl bg-white border border-primary/10 text-primary font-black text-[10px] uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed hover:bg-primary hover:text-white transition-colors"
                      >
                        Trước
                      </button>
                      <span className="text-xs font-black text-primary/40 uppercase tracking-widest">Trang {currentPage} / {totalPages}</span>
                      <button 
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        className="px-6 py-2 rounded-xl bg-white border border-primary/10 text-primary font-black text-[10px] uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed hover:bg-primary hover:text-white transition-colors"
                      >
                        Sau
                      </button>
                   </div>
                )}
              </>
           )}
        </div>
      </div>
    </div>
  );
};

const StatTile: React.FC<{ icon: React.ReactNode, label: string, value: string | number, color: string }> = ({ icon, label, value, color }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="stat-tile bg-white/40 backdrop-blur-3xl group"
  >
    <div className={`mb-3 p-3 rounded-xl bg-${color}-500/10 text-${color}-600 w-fit group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
       {icon}
    </div>
    <p className="text-[9px] font-black uppercase tracking-widest text-primary/30 mb-1">{label}</p>
    <p className="text-3xl font-black text-primary italic leading-none">{value}</p>
  </motion.div>
);

const MatchRow: React.FC<{ match: MatchRecord, index: number, displayIndex: number, isNew: boolean }> = ({ match, index, displayIndex, isNew }) => {
  const [showDetail, setShowDetail] = useState(false);
  const isWin = match.winner === 'player1';
  const isLoss = match.winner === 'player2';
  
  return (
    <>
      <motion.div 
        layout 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        className="flex flex-col gap-2 relative"
      >
        <motion.div 
          layout
          onClick={() => setShowDetail(true)}
          className="history-card p-4 flex items-center gap-4 cursor-pointer group relative z-10 bg-white/40 backdrop-blur-2xl"
        >
          {isNew && <div className="badge-new">NEW</div>}

          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-6 h-6 bg-white border-2 border-primary/20 rounded-full flex items-center justify-center text-[10px] font-black text-primary/40 shadow-sm z-20">
             {displayIndex}
          </div>

          <div className={`result-badge shrink-0 ${isWin ? 'win' : isLoss ? 'loss' : 'draw'}`}>
             {isWin ? 'W' : isLoss ? 'L' : 'D'}
          </div>

          <div className="flex-1 flex flex-col gap-2">
             <div className="flex items-center justify-between">
                <div className="w-[120px]">
                   <h4 className="text-sm font-black text-primary italic uppercase tracking-tighter truncate">{match.player1.name}</h4>
                </div>
                <div className="text-xl font-black text-primary font-display w-12 text-center">{match.player1.score}</div>
                <div className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest">VS</div>
                <div className="text-xl font-black text-primary font-display w-12 text-center">{match.player2.score}</div>
                <div className="w-[120px] text-right">
                   <h4 className="text-sm font-black text-primary italic uppercase tracking-tighter truncate">{match.player2.name}</h4>
                </div>
             </div>

             <div className="flex justify-between items-center pt-2 border-t border-primary/5">
                <span className="text-[8px] font-black uppercase tracking-widest text-amber-600">
                   {match.mode === 'vs_ai' ? `AI UNIT [${match.difficulty}]` : 'LOCAL COMBAT'}
                </span>
                <span className="text-[8px] text-primary/40 font-bold uppercase tracking-widest">
                   {new Date(match.date).toLocaleDateString('vi-VN')} {new Date(match.date).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </span>
             </div>
          </div>

          <div className="shrink-0 text-primary/10 group-hover:text-primary transition-colors">
             <ChevronRightIcon size={16} />
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showDetail && (
          <MatchDetailModal match={match} onClose={() => setShowDetail(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

const MatchDetailModal: React.FC<{ match: MatchRecord, onClose: () => void }> = ({ match, onClose }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-2000 flex items-center justify-center p-12 bg-primary/10 backdrop-blur-md"
    onClick={onClose}
  >
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 30 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.95, opacity: 0, y: 30 }}
      className="glass-panel w-full max-w-6xl h-fit max-h-[90vh] overflow-hidden flex flex-col relative bg-white/90 shadow-[0_40px_100px_rgba(139,80,0,0.15)] border-4 border-white rounded-[40px]"
      onClick={e => e.stopPropagation()}
    >
      {/* Premium Header */}
      <div className="px-8 py-5 flex justify-between items-start border-b border-primary/5 bg-linear-to-b from-primary/5 to-transparent">
        <div className="flex gap-5 items-center">
           <div className="size-12 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <ActivityIcon size={24} />
           </div>
           <div>
              <h2 className="text-xl font-black text-primary italic uppercase tracking-tighter leading-none mb-1">BÁO CÁO CHIẾN THUẬT</h2>
              <div className="flex items-center gap-3">
                 <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.3em]">{match.mode === 'vs_ai' ? 'Combat Analysis Protocol' : 'Local Engagement Log'}</span>
                 <div className="w-1 h-1 rounded-full bg-primary/20"></div>
                 <span className="text-[8px] font-bold text-amber-600 uppercase tracking-widest">{new Date(match.date).toLocaleString('vi-VN')}</span>
              </div>
           </div>
        </div>
        <button 
          onClick={onClose}
          className="size-10 bg-white/50 hover:bg-red-500 hover:text-white transition-all rounded-lg flex items-center justify-center text-primary/20 border-2 border-white shadow-sm group"
        >
          <span className="text-lg font-black group-hover:scale-110 transition-transform">✕</span>
        </button>
      </div>
      
      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-8 py-4 custom-scrollbar">
         <div className="mb-4 flex items-center justify-center gap-16 bg-primary/5 p-4 rounded-3xl border border-primary/10">
            <div className="text-center">
               <p className="text-[8px] font-black text-primary/30 uppercase tracking-widest mb-1">PLAYER 1</p>
               <h3 className="text-lg font-black text-primary uppercase italic leading-none mb-1">{match.player1.name}</h3>
               <span className="text-3xl font-black text-primary font-display">{match.player1.score}</span>
            </div>
            <div className="flex flex-col items-center">
               <div className="text-xs font-black text-primary/10 italic mb-1">VS</div>
               <div className="w-12 h-0.5 bg-primary/5 rounded-full"></div>
            </div>
            <div className="text-center">
               <p className="text-[8px] font-black text-primary/30 uppercase tracking-widest mb-1">PLAYER 2</p>
               <h3 className="text-lg font-black text-primary uppercase italic leading-none mb-1">{match.player2.name}</h3>
               <span className="text-3xl font-black text-primary font-display">{match.player2.score}</span>
            </div>
         </div>

        <DetailedHistory history={match.turns} />
      </div>

      {/* Action Footer */}
      <div className="p-4 bg-white border-t border-primary/5 flex justify-center">
        <button 
          onClick={onClose}
          className="px-10 py-2 bg-primary text-white rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-primary/20 active:scale-95 transition-all hover:px-14"
        >
          ĐÓNG BÁO CÁO
        </button>
      </div>
    </motion.div>
  </motion.div>
);

export default DesktopHistory;
