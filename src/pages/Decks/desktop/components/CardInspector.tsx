import React from 'react';
import { motion } from 'framer-motion';
import { InfoIcon, ZapIcon, StarIcon, ShieldIcon, PackageIcon, ZapIcon as BoltIcon, CoinIcon, GemIcon } from '../../../../components/shared/Icons';
import Card from '../../../../components/shared/Card';
import type { LibraryCard } from '../../../../hooks/useDecksLogic';
import { resolveAbilityDesc } from '../../../../data/cardMetadata';
import { usePlayerStore } from '../../../../store/playerStore';

interface CardInspectorProps {
  card: LibraryCard;
  cardKey: string;
  activeTab: string;
  onLevelUp: () => void;
  onEvolve: () => void;
  onClaimLibraryReward: () => void;
  isLibraryRewardClaimed: boolean;
}

const CardInspector: React.FC<CardInspectorProps> = ({
  card,
  cardKey,
  activeTab,
  onLevelUp,
  onEvolve,
  onClaimLibraryReward,
  isLibraryRewardClaimed,
}) => {
  const { coins } = usePlayerStore();

  // --- LÓGIC NÂNG CẤP TỰ ĐỘNG (LONG PRESS) ---
  
  // Tính toán các điều kiện nâng cấp ngay từ đầu để dùng trong hooks
  const levelUpCost = card.level * 100; // Chi phí nâng cấp cơ bản
  const hasEnoughCoins = coins >= levelUpCost; // Kiểm tra đủ tiền
  const isMaxLevel = card.level >= 50; // Kiểm tra đạt cấp tối đa chưa

  // Refs để quản lý vòng lặp thời gian
  const upgradeIntervalRef = React.useRef<ReturnType<typeof setTimeout> | null>(null); // Lưu ID của setInterval
  const upgradeTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null); // Lưu ID của setTimeout ban đầu

  /**
   * Hàm dừng hoàn toàn việc nâng cấp tự động
   */
  const stopAutoUpgrade = React.useCallback(() => {
    if (upgradeTimeoutRef.current) clearTimeout(upgradeTimeoutRef.current);
    if (upgradeIntervalRef.current) clearInterval(upgradeIntervalRef.current);
    upgradeTimeoutRef.current = null;
    upgradeIntervalRef.current = null;
  }, []);

  /**
   * Hàm bắt đầu nâng cấp khi nhấn giữ
   */
  const startAutoUpgrade = React.useCallback(() => {
    // Nếu đạt cấp tối đa hoặc không đủ tiền thì không làm gì
    if (isMaxLevel || !hasEnoughCoins) return;
    
    // Thực hiện nâng cấp phát đầu tiên ngay lập tức
    onLevelUp();

    // Thiết lập độ trễ 500ms trước khi bắt đầu nâng cấp hàng loạt
    upgradeTimeoutRef.current = setTimeout(() => {
      // Sau 500ms, cứ mỗi 100ms lại nâng 1 cấp
      upgradeIntervalRef.current = setInterval(() => {
        onLevelUp();
      }, 100);
    }, 500);
  }, [onLevelUp, isMaxLevel, hasEnoughCoins]);

  /**
   * Đảm bảo dọn dẹp các timer khi component bị đóng (unmount) để tránh rò rỉ bộ nhớ
   */
  React.useEffect(() => {
    return () => stopAutoUpgrade();
  }, [stopAutoUpgrade]);

  // Các cờ logic khác
  const canClaimLibrary = activeTab === 'library' && card.isOwned && !isLibraryRewardClaimed;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar p-8 space-y-8">
        
        {/* 
            THANH TIÊU ĐỀ PHỤ (Leaner Header)
        */}
        <div className="flex items-center justify-between mb-2 pb-3 border-b border-primary/10">
           <div className="flex items-center gap-2">
              <InfoIcon size={12} className="text-primary/40" />
              <span className="text-[9px] font-black text-primary/60 uppercase tracking-widest">Data Confirmed</span>
           </div>
           <div className="flex items-center gap-1.5 px-2.5 py-1 bg-black text-white rounded-full border border-white/20">
              <span className="text-[8px] font-black text-white/40 uppercase">UID</span>
              <span className="text-[9px] font-mono font-bold">{cardKey.substring(0, 8).toUpperCase()}</span>
           </div>
        </div>

        {/* 
            KHU VỰC TRƯNG BÀY (Premium Preview Zone)
        */}
        <div className="relative flex flex-col items-center py-12">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--color-primary)_0%,transparent_75%)] opacity-[0.07]"></div>
           
           <motion.div 
              layoutId={`card-${cardKey}`}
              className="relative z-10 perspective-1000 flex items-center justify-center"
              style={{ height: '280px' }}
           >
              {/* Phóng lớn thẻ bài - Tỷ lệ 1.75 cực đại */}
              <div className="scale-[1.75] origin-center hover:scale-[1.8] transition-transform duration-500 drop-shadow-[0_30px_70px_rgba(0,0,0,0.45)]">
                 <Card id={cardKey + "_inspect"} {...card} isDraggable={false} />
              </div>

              {/* Badge số lượng */}
              <div className="absolute bottom-2 right-10 bg-black text-white px-4 py-1.5 rounded-xl border-2 border-white/20 font-black text-sm shadow-2xl z-30">
                 x{card.count}
              </div>
           </motion.div>

           {/* 
               THANH TƯƠNG TÁC (Compact Interaction Bar)
           */}
           {activeTab === 'owned' && (
               <div className="flex gap-3 w-full">
                  <motion.button 
                     whileHover={!isMaxLevel ? { scale: 1.02, y: -2 } : {}}
                     whileTap={!isMaxLevel ? { scale: 0.98 } : {}}
                     onMouseDown={startAutoUpgrade} onMouseUp={stopAutoUpgrade} onMouseLeave={stopAutoUpgrade}
                     disabled={isMaxLevel}
                     className={`flex-1 h-16 rounded-[20px] border-2 border-black shadow-[0_6px_0_rgba(0,0,0,1)] flex items-center justify-center gap-3 transition-all ${
                       card.rarity === 'normal' || isMaxLevel
                        ? 'grayscale opacity-50 bg-primary text-white' 
                        : (hasEnoughCoins ? 'bg-green-600 text-white shadow-green-900 border-green-400' : 'bg-primary text-white')
                     }`}
                  >
                     <ShieldIcon size={18} />
                     <div className="text-left leading-tight">
                        <span className="block text-[8px] font-black opacity-60 uppercase tracking-widest">
                          {isMaxLevel ? 'MAX LEVEL' : `Cần ${levelUpCost.toLocaleString()} Gold`}
                        </span>
                        <span className="block text-sm font-black uppercase italic">LEVEL UP ({card.level}/{50 + (card.redStars || 0) * 10})</span>
                     </div>
                  </motion.button>

                  {(() => {
                    const isRedAscension = card.stars === 5;
                    const nextRequiredLevel = isRedAscension 
                      ? (50 + (card.redStars || 0) * 10) 
                      : (card.stars + 1) * 10;
                    const isReady = card.rarity !== 'normal' && card.level >= nextRequiredLevel;
                    
                    return (
                      <motion.button 
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onEvolve}
                        className={`flex-1 h-16 rounded-[20px] border-2 border-black shadow-[0_6px_0_rgba(0,0,0,1)] flex items-center justify-center gap-3 transition-all ${
                          card.rarity === 'normal' 
                            ? 'grayscale opacity-50 bg-white text-primary' 
                            : isReady 
                              ? (isRedAscension ? 'bg-red-600 text-white red-glow-pulse border-red-400' : 'bg-amber-500 text-white reward-glow-pulse') 
                              : 'bg-white text-primary opacity-50'
                        }`}
                      >
                        <StarIcon size={18} className={isReady ? "text-white" : "text-primary/40"} />
                        <div className="text-left leading-tight">
                            <span className="block text-[8px] font-black opacity-60 uppercase tracking-widest">
                              {card.rarity === 'normal' ? 'Tiến hóa' : `Cần Cấp ${nextRequiredLevel}`}
                            </span>
                            <span className="block text-sm font-black uppercase italic">
                              {isRedAscension ? `RED STAR (${card.redStars || 0}/5)` : `EVOLVE (${card.stars}/5)`}
                            </span>
                        </div>
                      </motion.button>
                    );
                  })()}
               </div>
           )}
        </div>

        {/* 
            CHI TIẾT NĂNG LỰC (Tight Content Sections)
        */}
        <div className="space-y-6 pb-6">
           
           {/* THƯỞNG THƯ VIỆN */}
           {canClaimLibrary && (
             <motion.div 
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               className="bg-linear-to-r from-amber-500 to-orange-600 p-5 rounded-[28px] border-2 border-black shadow-[0_8px_0_rgba(0,0,0,1)] flex items-center justify-between group cursor-pointer hover:translate-y-[-2px] active:translate-y-0 transition-all"
               onClick={onClaimLibraryReward}
             >
               <div className="flex items-center gap-4">
                 <div className="size-12 bg-white/20 rounded-xl flex items-center justify-center border border-white/30">
                   <PackageIcon size={24} className="text-white" />
                 </div>
                 <div>
                   <span className="block text-[10px] font-black text-white/70 uppercase tracking-widest">Khám phá mới</span>
                   <span className="block text-base font-black text-white italic tracking-tight">NHẬN THƯỞNG THƯ VIỆN</span>
                 </div>
               </div>
               <div className="bg-black/20 px-3 py-1.5 rounded-xl border border-white/10 flex flex-col items-end gap-1">
                 <div className="flex items-center gap-1.5 text-white font-black text-xs">
                   <span>10,000</span>
                   <CoinIcon size={12} className="text-amber-500" />
                 </div>
                 <div className="flex items-center gap-1.5 text-amber-200 font-black text-xs">
                   <span>100</span>
                   <GemIcon size={12} className="text-sky-400" />
                 </div>
               </div>
             </motion.div>
           )}

           {/* KHỐI KỸ NĂNG */}
           <div className="bg-black p-6 rounded-[32px] border-2 border-black shadow-[0_12px_0_rgba(0,0,0,1)] relative overflow-hidden group/skill">
              <div className="absolute top-0 right-0 size-24 bg-white/5 rounded-bl-[48px] flex items-center justify-center transition-transform group-hover/skill:scale-110">
                 <ZapIcon size={48} className="text-white/10 translate-x-4 -translate-y-4" />
              </div>

              <div className="flex items-center gap-2.5 mb-4 relative z-10">
                 <div className="size-6 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30">
                    <ZapIcon size={12} className="text-primary" />
                 </div>
                 <span className="text-[10px] font-black text-primary/60 uppercase tracking-[0.2em]">Năng lực thực thể</span>
              </div>

              <h4 className="text-2xl font-black text-white uppercase tracking-tighter mb-3 italic relative z-10 leading-none">
                 {card.abilityName || "Cơ Bản"}
              </h4>
              
              <div className="p-4.5 bg-white/5 rounded-[20px] border border-white/10 relative z-10 backdrop-blur-sm">
                 <p className="text-sm text-white/90 leading-relaxed font-medium italic">
                    "{resolveAbilityDesc(card.value, card.rarity)}"
                 </p>
              </div>
           </div>

           {/* KHỐI ĐIỀU KIỆN */}
           <div className="bg-white p-6 rounded-[32px] border-2 border-black shadow-[0_12px_0_rgba(0,0,0,1)] relative overflow-hidden">
              <div className="flex items-center gap-2.5 mb-4 relative z-10">
                 <div className="size-6 bg-amber-500/10 rounded-lg flex items-center justify-center border border-amber-500/30">
                    <BoltIcon size={12} className="text-amber-600" />
                 </div>
                 <span className="text-[10px] font-black text-primary/40 uppercase tracking-[0.2em]">Điều kiện kích hoạt</span>
              </div>

              <h4 className="text-lg font-black text-primary uppercase tracking-tighter mb-3 italic relative z-10">Giao thức kích hoạt</h4>
              
              <div className="p-4.5 bg-primary/5 rounded-[20px] border border-primary/10 flex items-start gap-3.5">
                  <div className="mt-1.5 size-2.5 shrink-0 bg-amber-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
                  <p className="text-xs text-primary/70 leading-relaxed font-bold italic">
                     {card.rarity === 'normal' ? "Không có điều kiện" : (card.activationCond || "Tự động: Kích hoạt khi xuất hiện trong biểu thức.")}
                  </p>
               </div>
           </div>

           {/* TIẾN TRÌNH THĂNG HOA */}
           {card.rarity !== 'normal' && activeTab === 'owned' && (() => {
                const isRedAscension = card.stars === 5;
                const nextRequiredLevel = isRedAscension 
                  ? (50 + (card.redStars || 0) * 10) 
                  : (card.stars + 1) * 10;
                const progress = Math.min((card.level / nextRequiredLevel) * 100, 100);
                const isReady = card.level >= nextRequiredLevel;

                return (
                  <div className="bg-[#FDFCF8] p-6 rounded-[32px] border-2 border-black shadow-[0_8px_0_rgba(0,0,0,0.1)] relative overflow-hidden">
                    <div className="flex justify-between items-end mb-4">
                        <div className="space-y-1">
                          <span className="block text-[10px] font-black text-primary/40 uppercase tracking-widest">Tiến trình Thăng hoa</span>
                          <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <StarIcon key={i} size={14} className={i < card.stars ? "text-amber-500 fill-amber-500" : "text-primary/10"} />
                              ))}
                              {isRedAscension && [...Array(5)].map((_, i) => (
                                <StarIcon key={i} size={14} className={i < (card.redStars || 0) ? "text-red-500 fill-red-500" : "text-red-500/10"} />
                              ))}
                          </div>
                        </div>
                        <div className={`px-3 py-1.5 rounded-xl border-2 border-black shadow-[3px_3px_0_rgba(0,0,0,1)] ${isReady ? 'bg-green-500 text-white' : 'bg-primary text-white'}`}>
                          <span className="text-[10px] font-black uppercase tracking-tighter">
                            {isReady ? 'READY TO EVOLVE' : `LV.${card.level} / ${nextRequiredLevel}`}
                          </span>
                        </div>
                    </div>
                    
                    <div className="relative h-5 bg-white rounded-full border-2 border-black overflow-hidden shadow-inner p-1">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 1.5, ease: "circOut" }}
                          className={`h-full rounded-full relative transition-colors duration-500 ${isReady ? 'bg-green-500' : 'bg-linear-to-r from-primary via-amber-500 to-primary-fixed-dim'}`}
                        >
                          <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.2)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0.2)_75%,transparent_75%,transparent)] bg-size-[30px_30px] animate-[shimmer_2s_linear_infinite]"></div>
                        </motion.div>
                    </div>
                  </div>
                );
            })()}
        </div>
      </div>
    </div>
  );
};

export default CardInspector;
