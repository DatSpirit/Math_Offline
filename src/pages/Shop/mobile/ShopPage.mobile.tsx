/**
 * PAGE: Game Shop (Mobile Premium Bento)
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useShopLogic } from '../../../hooks/useShopLogic';
import { 
  CoinIcon, GemIcon, ClockIcon, PackageIcon, TrendingUpIcon, ScrollIcon, ZapIcon, LayersIcon
} from '../../../components/shared/Icons';
import MomoPaymentModal from '../../../components/features/MomoPaymentModal';
import TransactionHistory from '../../../components/features/TransactionHistory';
import GachaRevealOverlay from '../../../components/modals/GachaRevealOverlay';
import type { ShopItem } from '../../../types/shop.types';
import '../Shop.css';

const MobileShop: React.FC = () => {
  const s = useShopLogic();

  return (
    <div className="flex flex-col h-full bg-[#fcf9f2] pb-28 relative font-body overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] hologram-grid"></div>
      <div className="math-particle-shop text-4xl top-40 right-10 opacity-[0.05]">Σ</div>
      <div className="math-particle-shop text-6xl bottom-60 left-10 opacity-[0.05]">√π</div>

      {s.showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={200} gravity={0.2} style={{ zIndex: 200 }} />}

      {/* Premium HUD Header */}
      <div className="sticky top-0 z-40 bg-[#fcf9f2]/80 backdrop-blur-xl px-5 pt-10 pb-4 border-b border-primary/5 shadow-sm">
        <div className="flex justify-between items-center mb-4">
           <div>
              <h1 className="text-2xl font-black text-primary italic uppercase tracking-tighter m-0 leading-none">CỬA HÀNG</h1>
              <p className="text-[8px] font-black text-primary/30 uppercase tracking-[0.3em] mt-1.5">Đại lộ giao thương</p>
           </div>
           <motion.button 
             whileTap={{ scale: 0.9 }}
             onClick={() => s.setShowHistory(true)} 
             className="p-2.5 bg-white rounded-xl shadow-sm text-primary/40 border border-primary/5"
           >
             <ClockIcon size={18}/>
           </motion.button>
        </div>
        <div className="flex gap-2">
           <div className="flex-1 bg-white p-2.5 rounded-xl flex items-center justify-between px-3 border-2 border-white shadow-sm">
              <div className="size-7 bg-amber-50 rounded-lg flex items-center justify-center">
                 <CoinIcon size={14} className="text-amber-600" />
              </div>
              <span className="font-black text-xs text-primary font-mono">{s.coins.toLocaleString()}</span>
           </div>
           <div className="flex-1 bg-white p-2.5 rounded-xl flex items-center justify-between px-3 border-2 border-white shadow-sm">
              <div className="size-7 bg-blue-50 rounded-lg flex items-center justify-center">
                 <GemIcon size={14} className="text-blue-600" />
              </div>
              <span className="font-black text-xs text-primary font-mono">{s.gems.toLocaleString()}</span>
           </div>
        </div>
      </div>

      <div className="p-6">
        {/* Category Navigation */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 pb-2">
           {[ 
              { id: 'all', l: 'TẤT CẢ', i: <TrendingUpIcon size={12}/> }, 
              { id: 'packs', l: 'GÓI BÀI', i: <PackageIcon size={12}/> }, 
              { id: 'coins', l: 'VÀNG', i: <LayersIcon size={12}/> },
              { id: 'gems', l: 'K.CƯƠNG', i: <GemIcon size={12}/> }
           ].map(t => (
             <button 
                key={t.id} 
                onClick={() => s.setFilter(t.id as 'all' | 'gems' | 'packs' | 'coins')} 
                className={`flex items-center gap-1.5 px-4 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest whitespace-nowrap transition-all border-2 ${s.filter === t.id ? 'bg-primary text-white border-primary shadow-lg scale-105' : 'bg-white text-primary/40 border-white shadow-sm'}`}
             >
                {t.i}
                {t.l}
             </button>
           ))}
        </div>

        {/* Bento List */}
        <div className="space-y-3">
            {s.filteredItems.map((item: ShopItem, idx: number) => {
              const isFeatured = item.rewardType === 'card_pack' && idx === 0;
              
              return (
                <motion.div 
                   key={item.id} 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: idx * 0.05 }}
                   onClick={() => s.handlePurchase(item)} 
                   className={`relative rounded-[24px] overflow-hidden border-2 border-white shadow-lg transition-all active:scale-[0.98] ${isFeatured ? 'p-5 bg-white' : 'p-4 bg-white flex items-center justify-between gap-3'}`}
                >
                   {isFeatured && (
                      <div className="absolute top-6 right-6 bg-primary text-white px-4 py-1 rounded-full text-[8px] font-black tracking-widest uppercase">HOT</div>
                   )}
                   
                   <div className={`flex items-center gap-4 ${isFeatured ? 'flex-col items-start mb-4' : 'flex-1 min-w-0'}`}>
                      <div className={`rounded-xl flex items-center justify-center shrink-0 border border-primary/5 ${isFeatured ? 'size-20 bg-primary/5' : 'size-12 bg-gray-50'}`}>
                         {item.icon === 'gem' ? <GemIcon size={isFeatured ? 40 : 24} className="text-blue-500" /> : 
                          item.icon === 'coin' ? <CoinIcon size={isFeatured ? 40 : 24} className="text-amber-500" /> : 
                          <ScrollIcon size={isFeatured ? 40 : 24} className="text-primary" />}
                      </div>
                      <div className="min-w-0">
                         <h4 className={`font-black text-primary italic uppercase tracking-tighter leading-none truncate ${isFeatured ? 'text-xl mt-3' : 'text-xs'}`}>{item.name}</h4>
                         <p className={`text-primary/50 font-bold tracking-tight mt-1 truncate ${isFeatured ? 'text-xs leading-relaxed' : 'text-[8px]'}`}>{item.description}</p>
                      </div>
                   </div>

                   <div className={`${isFeatured ? 'w-full' : 'shrink-0'}`}>
                      <button className={`btn-buy-shimmer rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg ${isFeatured ? 'w-full py-4 text-xs' : 'px-4 py-3'}`}>
                         {item.price.toLocaleString()}{item.currency === 'cash' ? 'đ' : item.currency === 'gems' ? ' 💎' : ' 🪙'}
                      </button>
                   </div>

                   {/* Hologram Accent */}
                   <div className="absolute -bottom-6 -right-6 opacity-[0.03] select-none pointer-events-none">
                      <ZapIcon size={120} />
                   </div>
                </motion.div>
              );
           })}
        </div>
      </div>

      <AnimatePresence>
        {s.selectedCashItem && <MomoPaymentModal itemId={s.selectedCashItem} onClose={() => s.setSelectedCashItem(null)} onSuccess={() => {}} />}
        {s.showHistory && (
           <div className="fixed inset-0 z-50 flex items-end">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => s.setShowHistory(false)} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
              <TransactionHistory onClose={() => s.setShowHistory(false)} />
           </div>
        )}
        {s.isOpening && (
           <GachaRevealOverlay 
             cards={s.openedCards} 
             onClose={() => s.setIsOpening(false)} 
             title="KẾT QUẢ KHAI PHÁ"
           />
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileShop;
