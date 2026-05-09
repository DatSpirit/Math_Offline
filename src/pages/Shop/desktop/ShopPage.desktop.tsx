/**
 * PAGE: Game Shop (Desktop Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useShopLogic } from '../../../hooks/useShopLogic';
import { usePlayerStore } from '../../../store/playerStore';
import type { ShopItem } from '../../../types/shop.types';
import { 
  GemIcon, CoinIcon, ClockIcon, StarIcon
} from '../../../components/shared/Icons';
import GachaRevealOverlay from '../../../components/modals/GachaRevealOverlay';
import RewardClaimModal from '../../../components/modals/RewardClaimModal';
import '../Shop.css';

// Images
import diamondBanner from '../../../assets/images/shop/diamond_vault.webp';
import goldBanner from '../../../assets/images/shop/gold_treasury.webp';

const DesktopShop: React.FC = () => {
  const s = useShopLogic();
  const { shopDailyLimits } = usePlayerStore();
  const items = s.filteredItems;
  const currencySwaps = items.filter((i: ShopItem) => i.rewardType === 'coins');
  const gemPacks = items.filter((i: ShopItem) => i.rewardType === 'gems');

  return (
    <div className="flex flex-col h-full overflow-hidden px-10 pt-0 pb-20 relative font-body selection:bg-primary-container">
      {/* Background Decor */}
      <div className="math-particle-shop text-8xl top-20 left-1/4 select-none">Σ</div>
      <div className="math-particle-shop text-6xl top-60 right-1/4 select-none">√π</div>
      <div className="math-particle-shop text-9xl bottom-40 left-20 select-none">∞</div>
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>

      <div className="flex-1 flex flex-col gap-6 overflow-hidden relative">
        {/* Top HUD Area */}
        <header className="flex justify-between items-center mb-6 relative z-20 mt-10">
          <div>
            <h1 className="text-5xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">Đại Lộ Giao Thương</h1>
            <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.4em] mt-3">Kinh đô ánh sáng & tri thức</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex gap-4">
               <div className="px-4 py-2 hud-glass rounded-2xl flex items-center gap-3">
                  <CoinIcon size={20} className="text-amber-500" />
                  <span className="font-black text-primary">{s.coins.toLocaleString()}</span>
               </div>
               <div className="px-4 py-2 hud-glass rounded-2xl flex items-center gap-3">
                  <GemIcon size={20} className="text-sky-500" />
                  <span className="font-black text-primary">{s.gems.toLocaleString()}</span>
               </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => s.setShowHistory(true)}
              className="size-12 glass-panel text-primary rounded-xl border border-primary/10 flex items-center justify-center shadow-lg"
            >
              <ClockIcon size={20} />
            </motion.button>
          </div>
        </header>

        {/* Shop Categories (Horizontal) */}
        <div className="flex flex-col gap-2 mb-4 relative z-20">
           <div className="flex flex-wrap hud-glass p-1 rounded-[22px] gap-1 w-fit">
              {[
                 { id: 'all', name: 'Tất Cả', icon: <StarIcon size={14}/> },
                 { id: 'gems', name: 'Nạp Kim Cương', icon: <GemIcon size={14}/> },
                 { id: 'coins', name: 'Trao Đổi Vàng', icon: <CoinIcon size={14}/> },
              ].map((tab) => (
                 <button 
                    key={tab.id}
                    onClick={() => s.setFilter(tab.id as 'all' | 'gems' | 'coins')}
                    className={`px-6 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 ${s.filter === tab.id ? 'bg-primary text-white shadow-xl' : 'text-primary/40 hover:text-primary hover:bg-primary/5'}`}
                 >
                    {tab.icon}
                    {tab.name}
                 </button>
              ))}
           </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar pb-20 px-2">
           
           {(s.filter === 'all' || s.filter === 'gems') && gemPacks.length > 0 && (
             <section className="mb-16">
               <div className="relative w-full h-48 rounded-[40px] overflow-hidden mb-10 shadow-2xl group">
                 <img src={diamondBanner} alt="Diamond Vault" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                 <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/20 to-transparent flex flex-col justify-center px-12">
                   <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-2">Kho Kim Cương</h2>
                   <p className="text-sky-300/80 font-black text-[10px] uppercase tracking-[0.5em]">Nguồn năng lượng tối thượng cho mọi phù thủy</p>
                 </div>
               </div>

               <div className="flex items-center gap-4 mb-8">
                 <h2 className="text-xl font-black text-primary uppercase tracking-widest italic">Gói Nạp Ưu Đãi</h2>
                 <div className="h-px flex-1 bg-primary/10"></div>
               </div>
               <div className="flex flex-col gap-3">
                 {gemPacks.map((item: ShopItem) => {
                    const discount = item.originalPrice ? Math.round((1 - item.price / item.originalPrice) * 100) : 0;
                    const currentLimit = shopDailyLimits[item.id] || 0;
                    const isLimited = item.dailyLimit !== undefined;
                    const isSoldOut = isLimited && currentLimit >= (item.dailyLimit || 0);

                    // Base rate calculation (10k = 200 gems -> 1đ = 0.02 gems)
                    const baseReward = Math.floor(item.price * 0.02);

                    return (
                      <motion.div
                        key={item.id}
                        whileHover={!isSoldOut ? { x: 10, scale: 1.01 } : {}}
                        animate={isLimited && !isSoldOut ? { y: [0, -4, 0] } : {}}
                        transition={isLimited ? { repeat: Infinity, duration: 3, ease: "easeInOut" } : {}}
                        onClick={() => !isSoldOut && s.handlePurchase(item)}
                        className={`shop-item-compact group relative ${isLimited ? 'border-2 border-amber-400! bg-amber-50/20 shadow-xl shadow-amber-400/10' : ''} ${isSoldOut ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
                      >
                        {item.tag && <div className={`compact-tag ${isLimited ? 'bg-amber-500! shadow-lg shadow-amber-500/30' : ''}`}>{item.tag}</div>}
                        {discount > 0 && (
                          <div className="absolute -left-3 top-1/2 -translate-y-1/2 bg-rose-600 text-white font-black text-xs px-3 py-1.5 rounded-xl -rotate-12 shadow-2xl z-20 flex flex-col items-center leading-none">
                            <span className="text-[8px] uppercase opacity-80 mb-0.5">Tiết kiệm</span>
                            {discount}%
                          </div>
                        )}
                        
                        <div className="compact-icon-box" style={{ background: item.color }}>
                           {isLimited ? <StarIcon size={24} className="text-white" /> : <GemIcon size={24} className="text-white" />}
                        </div>

                        <div className="compact-info">
                           <div className="flex items-baseline gap-2">
                             <h3 className="font-black text-primary uppercase tracking-tighter text-lg leading-none">{item.name}</h3>
                             {isLimited && (
                               <span className="text-[10px] font-black text-amber-600 uppercase">Hạn mức: {(item.dailyLimit || 0) - currentLimit}/{(item.dailyLimit || 0)}</span>
                             )}
                           </div>
                           <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest mt-1">{item.description}</p>
                        </div>

                        <div className="flex flex-col items-end mr-6">
                           <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-primary/30 line-through tracking-tighter">{baseReward.toLocaleString()}</span>
                              <span className="text-3xl font-black text-primary tracking-tighter drop-shadow-sm">{(item.rewardValue as number).toLocaleString()}</span>
                           </div>
                           <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.2em]">KIM CƯƠNG NHẬN ĐƯỢC</span>
                        </div>
                        
                        <div className={`compact-price-btn ${isSoldOut ? 'bg-gray-400' : 'group-hover:bg-primary group-hover:scale-105'} ${isLimited ? 'bg-amber-500!' : ''} transition-all`}>
                           {isSoldOut ? 'HẾT HÀNG' : `${item.price.toLocaleString()}đ`}
                        </div>
                      </motion.div>
                    );
                  })}
               </div>
             </section>
           )}

           {/* Section: Gold (Gems) */}
           {(s.filter === 'all' || s.filter === 'coins') && currencySwaps.length > 0 && (
             <section className="mb-16">
               <div className="relative w-full h-48 rounded-[40px] overflow-hidden mb-10 shadow-2xl group">
                 <img src={goldBanner} alt="Gold Treasury" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                 <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/20 to-transparent flex flex-col justify-center px-12">
                   <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-2">Đại Lộ Vàng</h2>
                   <p className="text-amber-400/80 font-black text-[10px] uppercase tracking-[0.5em]">Tài nguyên vô tận để thăng hoa sức mạnh</p>
                 </div>
               </div>

               <div className="flex items-center gap-4 mb-8">
                 <h2 className="text-xl font-black text-primary uppercase tracking-widest italic">Trao Đổi Vàng</h2>
                 <div className="h-px flex-1 bg-primary/10"></div>
               </div>
               <div className="flex flex-col gap-3">
                 {currencySwaps.map((item: ShopItem) => (
                   <motion.div
                     key={item.id}
                     whileHover={{ x: 10 }}
                     onClick={() => s.handlePurchase(item)}
                     className="shop-item-compact group relative"
                   >
                     {item.tag && <div className="compact-tag bg-amber-500! shadow-amber-500/30">{item.tag}</div>}
                     
                     <div className="compact-icon-box" style={{ background: item.color }}>
                        <CoinIcon size={24} className="text-white" />
                     </div>

                     <div className="compact-info">
                        <h3 className="font-black text-primary uppercase tracking-tighter text-lg leading-none mb-1">{item.name}</h3>
                        <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest">{item.description}</p>
                     </div>

                     <div className="flex flex-col items-end mr-6">
                        <span className="text-2xl font-black text-primary tracking-tighter">{(item.rewardValue as number).toLocaleString()}</span>
                        <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.2em]">VÀNG</span>
                     </div>
                     
                     <div className="compact-price-btn group-hover:bg-amber-500 group-hover:scale-105 transition-all flex items-center justify-center gap-2">
                        {item.price.toLocaleString()} <GemIcon size={14} />
                     </div>
                   </motion.div>
                 ))}
               </div>
             </section>
           )}

        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {s.isOpening && (
          <GachaRevealOverlay 
            cards={s.openedCards} 
            onClose={() => s.setIsOpening(false)} 
          />
        )}
        {s.rewardModal?.isOpen && (
           <RewardClaimModal 
             rewards={s.rewardModal.rewards} 
             onComplete={() => s.setRewardModal(null)} 
           />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DesktopShop;
