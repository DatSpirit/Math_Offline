/**
 * PAGE: Game Shop (Desktop Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useShopLogic } from '../../../hooks/useShopLogic';
import type { ShopItem } from '../../../types/shop.types';
import { 
  GemIcon, CoinIcon, ScrollIcon, ClockIcon, PackageIcon, LayersIcon, StarIcon, CartIcon, ZapIcon
} from '../../../components/shared/Icons';
import GachaRevealOverlay from '../../../components/modals/GachaRevealOverlay';
import '../Shop.css';

const DesktopShop: React.FC = () => {
  const s = useShopLogic();
  const items = s.filteredItems;

  // Group items for Bento
  const featuredPack = items.find((i: ShopItem) => i.rewardType === 'card_pack');
  const otherPacks = items.filter((i: ShopItem) => i.rewardType === 'card_pack' && i.id !== featuredPack?.id);
  const currencySwaps = items.filter((i: ShopItem) => i.rewardType === 'coins');
  const gemPacks = items.filter((i: ShopItem) => i.rewardType === 'gems');

  return (
    <div className="flex flex-col h-full overflow-hidden px-10 pt-0 pb-20 relative font-body selection:bg-primary-container">
      {/* Background Decor */}
      <div className="math-particle-shop text-8xl top-20 left-1/4 select-none">Σ</div>
      <div className="math-particle-shop text-6xl top-60 right-1/4 select-none">√π</div>
      <div className="math-particle-shop text-9xl bottom-40 left-20 select-none">∞</div>
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>

      {s.showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={500}
          gravity={0.15}
          style={{ zIndex: 1200 }}
        />
      )}

      <div className="flex-1 flex flex-col gap-6 overflow-hidden relative">
        {/* Top HUD Area */}
        <header className="flex justify-between items-center mb-6 relative z-20 mt-10">
          <div>
            <h1 className="text-5xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">Đại Lộ Giao Thương</h1>
          </div>

          <div className="flex items-center gap-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => s.setShowHistory(true)}
              className="size-14 glass-panel text-primary rounded-2xl border-2 border-white flex items-center justify-center shadow-lg"
            >
              <ClockIcon size={24} />
            </motion.button>
          </div>
        </header>

        {/* Shop Categories (Horizontal) */}
        <div className="flex flex-col gap-2 mb-8 relative z-20">
           <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.3em] ml-4">Danh mục hàng hóa</span>
           <div className="flex flex-wrap bg-white/60 backdrop-blur-md p-1.5 rounded-[26px] border-2 border-black shadow-sm gap-1 w-fit">
              {[
                 { id: 'all', name: 'Hot Deals', icon: <StarIcon size={16}/> },
                 { id: 'packs', name: 'Gói Thẻ Bài', icon: <PackageIcon size={16}/> },
                 { id: 'coins', name: 'Trao Đổi Vàng', icon: <LayersIcon size={16}/> },
                 { id: 'gems', name: 'Nạp Kim Cương', icon: <GemIcon size={16}/> }
              ].map((tab) => (
                 <button 
                    key={tab.id}
                    onClick={() => s.setFilter(tab.id as 'all' | 'packs' | 'coins' | 'gems')}
                    className={`px-6 py-3 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 border-2 ${s.filter === tab.id ? 'bg-primary text-white border-black shadow-xl scale-105' : 'text-primary/40 border-transparent hover:text-primary hover:bg-primary/5 hover:border-primary/20'}`}
                 >
                    {tab.icon}
                    {tab.name}
                 </button>
              ))}
           </div>
        </div>

        {/* Main Bento Grid */}
        <div className="flex-1 overflow-y-auto no-scrollbar pb-10">
           <div className="shop-bento-grid">
              
              {/* Featured Pack (2x4) */}
              {featuredPack && (
                 <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="shop-card-featured rounded-3xl p-6 flex gap-8 group cursor-pointer shadow-xl"
                    onClick={() => s.handlePurchase(featuredPack)}
                 >
                    <div className="w-1/3 aspect-square bg-surface-container-highest rounded-3xl overflow-hidden relative shadow-lg transition-transform duration-500 group-hover:scale-105">
                       <div className="absolute inset-0 bg-linear-to-br from-primary/20 to-transparent"></div>
                       <div className="absolute inset-0 flex items-center justify-center">
                          <ScrollIcon size={64} className="text-primary/20 absolute rotate-12" />
                          <div className="relative z-10 scale-[1.5]">
                             <ScrollIcon size={40} className="text-primary" />
                          </div>
                       </div>
                       <div className="absolute top-4 left-4 bg-primary text-white px-4 py-1 rounded-full text-[8px] font-black tracking-widest uppercase shadow-lg">Bản giới hạn</div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                       <h2 className="text-3xl font-display font-black text-primary italic uppercase leading-none mb-2">{featuredPack.name}</h2>
                       <p className="text-on-surface-variant text-sm font-medium leading-relaxed mb-6 max-w-md">"{featuredPack.description}"</p>
                       <div className="flex items-center gap-4">
                          <button className="btn-buy-shimmer py-3 px-8 rounded-xl text-xs font-black flex items-center gap-2 shadow-xl shadow-primary/20">
                             <CartIcon size={16} />
                             MUA NGAY — {featuredPack.price.toLocaleString()} Gems
                          </button>
                       </div>
                    </div>
                 </motion.div>
              )}

              {/* Currency Swap Bento (1x2) */}
              <div className="shop-card-exchange rounded-3xl p-4 flex flex-col justify-between">
                 <div>
                    <h3 className="text-xl font-display font-black text-primary italic uppercase leading-none mb-1">Đổi Vàng</h3>
                    <p className="text-primary/40 text-[8px] font-black uppercase tracking-widest leading-relaxed">Nâng cấp thẻ bài</p>
                 </div>
                 <div className="space-y-4">
                    {currencySwaps.slice(0, 3).map((swap: ShopItem) => (
                       <motion.div 
                          key={swap.id}
                          whileHover={{ x: 6, backgroundColor: 'rgba(255,255,255,0.8)' }}
                          onClick={(e) => { e.stopPropagation(); s.handlePurchase(swap); }}
                          className="bg-white/40 p-2 rounded-xl flex justify-between items-center cursor-pointer transition-all border border-white/50"
                       >
                          <div className="flex items-center gap-3">
                             <CoinIcon size={20} className="text-amber-600" />
                             <span className="font-black text-sm text-primary">{(swap.rewardValue as number).toLocaleString()} Vàng</span>
                          </div>
                          <span className="font-black text-xs text-primary/40">{swap.price} 💎</span>
                       </motion.div>
                    ))}
                 </div>
              </div>

              {/* Individual Products (1x2) */}
              {gemPacks.map((item: ShopItem) => (
                 <motion.div
                    key={item.id}
                    whileHover={{ y: -8 }}
                    onClick={() => s.handlePurchase(item)}
                    className="shop-card-standard rounded-3xl p-5 flex flex-col items-center justify-between text-center group relative overflow-hidden"
                 >
                    <div className="absolute top-4 right-4 text-primary/5 select-none">
                       <ZapIcon size={80} />
                    </div>
                    <div className="size-16 bg-primary/5 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 border border-primary/5">
                       <GemIcon size={32} className="text-primary" />
                    </div>
                    <div className="mt-4">
                       <h4 className="text-lg font-display font-black text-primary italic uppercase leading-none mb-1">{item.name}</h4>
                       <p className="text-[9px] font-black text-primary/30 uppercase tracking-widest">{item.description}</p>
                    </div>
                    <div className="w-full bg-primary text-white py-3 rounded-xl font-black text-[10px] shadow-lg shadow-primary/20 group-hover:bg-primary-fixed-dim transition-colors mt-4">
                       {item.price.toLocaleString()} đ
                    </div>
                 </motion.div>
              ))}

              {/* Other Packs */}
              {otherPacks.map((item: ShopItem) => (
                 <motion.div
                    key={item.id}
                    whileHover={{ y: -8 }}
                    onClick={() => s.handlePurchase(item)}
                    className="shop-card-standard rounded-3xl p-5 flex flex-col items-center justify-between text-center group relative overflow-hidden border-secondary"
                    style={{ borderColor: 'rgba(158, 215, 91, 0.3)' }}
                 >
                    <div className="size-16 bg-secondary/5 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110">
                       <ScrollIcon size={32} className="text-secondary" />
                    </div>
                    <div className="mt-4">
                       <h4 className="text-lg font-display font-black text-secondary italic uppercase leading-none mb-1">{item.name}</h4>
                       <p className="text-[9px] font-black text-secondary/40 uppercase tracking-widest">{item.description}</p>
                    </div>
                    <div className="w-full bg-secondary text-white py-3 rounded-xl font-black text-[10px] shadow-lg shadow-secondary/20 transition-colors mt-4">
                       {item.price.toLocaleString()} 🪙
                    </div>
                 </motion.div>
              ))}
           </div>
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
      </AnimatePresence>
    </div>
  );
};

export default DesktopShop;
