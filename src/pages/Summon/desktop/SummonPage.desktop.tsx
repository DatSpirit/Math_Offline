import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSummonLogic, type SummonTier } from '../../../hooks/useSummonLogic';
import { BookOpenIcon, SparklesIcon, CoinIcon, GemIcon, ZapIcon } from '../../../components/shared/Icons';
import GachaRevealOverlay from '../../../components/modals/GachaRevealOverlay';
import RewardClaimModal from '../../../components/modals/RewardClaimModal';
import Confetti from 'react-confetti';
import summonBg from '../../../assets/summon_grand.webp';
import '../Summon.css';

// Hằng số các lá bài bay lơ lửng cho hố giun thay cho các con số
const STATIC_DECOY_CARDS = [...Array(15)].map((_, i) => {
  const rand = Math.random();
  let rarity: 'normal' | 'rare' | 'ultimate' = 'normal';
  if (rand > 0.9) rarity = 'ultimate';
  else if (rand > 0.6) rarity = 'rare';

  return {
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 3}s`,
    scale: 0.5 + Math.random() * 1.0, // Tỷ lệ từ 0.5 đến 1.5
    rarity
  };
});

const SummonPageDesktop: React.FC = () => {
  const s = useSummonLogic();
  const [selectedTier, setSelectedTier] = useState<SummonTier | null>(null);

  return (
    <div className="summon-page desktop flex flex-col h-full overflow-hidden relative">
      {/* Magnificent Library Background (Contained in Main to sync Header) */}
      <div 
        className="library-bg absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${summonBg})` }}
      >
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"></div>
        <div className="floating-dust"></div>
        <div className="hologram-grid-library"></div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8">
        <header className="text-center mb-6">
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-7xl font-black text-amber-100 uppercase italic tracking-tighter leading-none mb-4 drop-shadow-2xl"
          >
            Thư Viện Số Học
          </motion.h1>
        </header>

        <div className="bookshelf-layout relative z-20">
           {/* Normal Tier */}
           <div className="shelf-tier">
              <div className="summon-book" onClick={() => setSelectedTier('summon_normal')}>
                 <div className="aura-container aura-normal"></div>
                 <div className="book-cover book-normal">
                    <div className="absolute top-2 left-2 bg-slate-800 text-white px-2 py-0.5 rounded text-[7px] font-black uppercase">Normal</div>
                    <BookOpenIcon size={60} className="mb-4" />
                    <h3 className="text-lg font-black uppercase italic text-center px-4 leading-tight">Bản Thảo Phổ Thông</h3>
                    <div className="mt-4 flex items-center gap-2">
                       <span className="font-black text-amber-200/60 text-xl">200</span>
                       <CoinIcon size={18} className="text-amber-500" />
                    </div>
                 </div>
                 <div className="book-pages"></div>
                 <div className="book-bottom"></div>
              </div>
           </div>

           {/* Rare Tier */}
           <div className="shelf-tier">
              <div className="summon-book" onClick={() => setSelectedTier('summon_rare')}>
                 <div className="aura-container aura-rare"></div>
                 <div className="book-cover book-rare">
                    <div className="absolute top-2 left-2 bg-sky-600 text-white px-2 py-0.5 rounded text-[7px] font-black uppercase">Rare</div>
                    <SparklesIcon size={60} className="mb-4" />
                    <h3 className="text-lg font-black uppercase italic text-center px-4 leading-tight">Mật Tịch Hiếm</h3>
                    <div className="mt-4 flex items-center gap-2">
                       <span className="font-black text-sky-400 text-xl">100</span>
                       <GemIcon size={18} className="text-sky-400" />
                    </div>
                 </div>
                 <div className="book-pages"></div>
                 <div className="book-bottom"></div>
              </div>
           </div>

           {/* Ultimate Tier */}
           <div className="shelf-tier">
              <div className="summon-book" onClick={() => setSelectedTier('summon_ultimate')}>
                 <div className="aura-container aura-ultimate"></div>
                 <div className="book-cover book-ultimate">
                    <div className="absolute top-2 left-2 bg-orange-600 text-white px-2 py-0.5 rounded text-[7px] font-black uppercase">Ultimate</div>
                    <ZapIcon size={60} className="mb-4" />
                    <h3 className="text-lg font-black uppercase italic text-center px-4 leading-tight">Bản Giao Ước Tối Thượng</h3>
                    <div className="mt-4 flex items-center gap-2">
                       <span className="font-black text-amber-500 text-xl">250</span>
                       <GemIcon size={18} className="text-amber-500" />
                    </div>
                 </div>
                 <div className="book-pages"></div>
                 <div className="book-bottom"></div>
              </div>
           </div>

           {/* Librarian Quote at Bottom */}
           <div className="librarian-message-bottom">
              <p className="librarian-quote">
                "Đây là thư viện kiến thức toán học bạn có thể học được nhiều điều bạn muốn thuê sách nào?"
              </p>
           </div>
        </div>
      </div>

      {/* Centered Premium Modal */}
      <AnimatePresence>
        {selectedTier && !s.isSolving && !s.isWormholeActive && !s.isOpening && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
              onClick={() => setSelectedTier(null)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="summon-selection-modal relative p-10 rounded-[40px] shadow-2xl max-w-lg w-full text-center"
            >
              <h2 className="text-4xl font-black text-amber-100 uppercase italic mb-6 tracking-widest">Triệu Hồi Cổ Thư</h2>
              
              {/* Lời nhắc khảo nghiệm */}
              <div className="mb-8 p-4 bg-red-600/10 border border-red-500/20 rounded-2xl ring-1 ring-red-500/10">
                 <p className="text-red-500 text-[12px] font-black uppercase tracking-widest leading-relaxed">
                    Sách sẽ khảo nghiệm bạn hãy chuẩn bị sẵn sàng !!!<br/>
                    <span className="text-[10px] opacity-70">Bạn chỉ có 5 giây để giải mã phong ấn.</span>
                 </p>
              </div>

              <div className="flex flex-col gap-6">
                 <button 
                   onClick={() => s.initiateSummon(selectedTier, 'x1')}
                   className="summon-option-btn x1 group"
                 >
                    <div className="flex flex-col items-start leading-none">
                       <span className="btn-label">THUÊ 1 QUYỂN</span>
                       <span className="text-[10px] text-amber-200/40 uppercase font-black mt-2 tracking-widest">Khám phá ngẫu nhiên</span>
                    </div>
                    <div className="flex items-center gap-3">
                       {s.freeSummonsUsed[selectedTier] ? (
                         <>
                           <span className="text-3xl font-black text-amber-500 italic leading-none">{selectedTier === 'summon_normal' ? '200' : selectedTier === 'summon_rare' ? '100' : '250'}</span>
                           {selectedTier === 'summon_normal' ? <CoinIcon size={24} /> : <GemIcon size={24} />}
                         </>
                       ) : (
                         <div className="bg-rose-600 px-4 py-2 rounded-xl text-white font-black text-xl animate-pulse shadow-lg shadow-rose-500/20">MIỄN PHÍ</div>
                       )}
                    </div>
                 </button>

                 <button 
                   onClick={() => s.initiateSummon(selectedTier, 'x10')}
                   className="summon-option-btn x10 group"
                 >
                    <div className="flex flex-col items-start leading-none text-left">
                       <span className="btn-label">THUÊ 10 QUYỂN</span>
                       <span className="text-[11px] font-black text-black/60 uppercase tracking-widest mt-2">TIẾT KIỆM 10% CHI PHÍ</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <span className="text-3xl font-black text-black italic leading-none">
                          {selectedTier === 'summon_normal' ? '1,800' : selectedTier === 'summon_rare' ? '900' : '2,250'}
                       </span>
                       {selectedTier === 'summon_normal' ? <CoinIcon size={24} className="text-black" /> : <GemIcon size={24} className="text-black" />}
                    </div>
                 </button>
              </div>

              <p className="mt-8 text-amber-100/30 text-[10px] font-black uppercase tracking-[0.3em]">Nhấn ra ngoài để hủy bỏ</p>
            </motion.div>
          </div>
        )}

        {s.isSolving && s.currentProblem && (
          <div className="fixed inset-0 z-110 flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
            <motion.div 
              initial={{ y: 50, opacity: 0, scale: 0.9 }} 
              animate={{ y: 0, opacity: 1, scale: 1 }}
              className="summon-math-challenge relative p-12 max-w-2xl w-full text-center"
            >
              <div className="math-challenge-header">
                 <div className="mb-6 p-4 bg-red-950/40 border border-red-500/20 rounded-2xl">
                    <span className="text-red-400 text-[14px] font-black uppercase tracking-widest animate-pulse">Sách sẽ khảo nghiệm bạn hãy chuẩn bị sẵn sàng !!!</span>
                 </div>
                 <span className="text-amber-500 text-[10px] font-black uppercase tracking-[0.5em] mb-4 block">Giải mã phong ấn thư viện</span>
                 <h2 className="math-question-text">{s.currentProblem.question}</h2>
              </div>

              <div className="math-timer-container">
                 <div className="math-timer-fill" style={{ width: `${(s.timeLeft / 5) * 100}%` }}></div>
              </div>

              <div className="flex justify-between items-center mb-8 px-4">
                 <span className="text-white/20 font-black text-xs uppercase tracking-widest">Thời gian còn lại</span>
                 <span className={`text-2xl font-black italic ${s.timeLeft <= 2 ? 'text-red-500 animate-pulse' : 'text-amber-500'}`}>{s.timeLeft}S</span>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 {s.currentProblem.options.map((opt, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.02 }} 
                      whileTap={{ scale: 0.95 }}
                      onClick={() => s.handleAnswer(opt.isCorrect)}
                      className="math-option-btn group"
                    >
                       <span className="group-hover:text-white transition-colors">{opt.text}</span>
                    </motion.button>
                 ))}
              </div>
            </motion.div>
          </div>
        )}

        {s.isWormholeActive && (
          <div className="wormhole-container">
            <div className="wormhole-tunnel">
               <div className="wormhole-vortex"></div>
               
               <div className="wormhole-numbers">
                  {STATIC_DECOY_CARDS.map((card) => (
                    <div
                      key={card.id}
                      className={`floating-card-decoy halo-${card.rarity}`}
                      style={{ 
                        left: card.left, 
                        top: card.top,
                        animationDelay: card.delay,
                        transform: `scale(${card.scale})`,
                      }}
                    >
                       <div className="text-[6px] text-white/5 uppercase font-black -rotate-45 select-none">MATH BATTLE</div>
                    </div>
                  ))}
               </div>

               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center z-30">
                     <h2 className="text-5xl font-black text-white italic uppercase tracking-[0.5em] animate-pulse">Triệu Hồi...</h2>
                     <p className="text-amber-500 text-xs mt-4 font-black tracking-[0.3em]">Tri thức đang hội tụ</p>
                  </div>
               </div>

               <button onClick={s.skipWormhole} className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-white/10 hover:bg-white/20 px-10 py-4 rounded-full border border-white/20 text-white font-black uppercase tracking-[0.3em] z-50">Bỏ qua du hành</button>
            </div>
          </div>
        )}

        {s.isOpening && <GachaRevealOverlay cards={s.openedCards} onClose={() => { s.setIsOpening(false); setSelectedTier(null); }} />}
        {s.rewardModal?.isOpen && <RewardClaimModal rewards={s.rewardModal.rewards} onComplete={() => s.setRewardModal(null)} />}
        {s.showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={500} gravity={0.15} style={{ zIndex: 1200 }} />}
      </AnimatePresence>
    </div>
  );
};

export default SummonPageDesktop;
