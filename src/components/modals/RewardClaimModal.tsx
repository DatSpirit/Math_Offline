import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, Zap, Sparkles } from 'lucide-react';
import GachaRevealOverlay from './GachaRevealOverlay';
import type { GachaCard } from './GachaRevealOverlay';
import './RewardClaimModal.css';

interface RewardClaimModalProps {
  rewards: {
    coins: number;
    gems: number;
    cards?: GachaCard[];
  };
  onComplete: () => void;
}

const RewardClaimModal: React.FC<RewardClaimModalProps> = ({ rewards, onComplete }) => {
  const [step, setStep] = useState<'preview' | 'collecting' | 'gacha' | 'done'>('preview');

  const cardCount = rewards.cards?.length || 0;

  const handleTap = () => {
    if (step === 'preview') {
      setStep('collecting');
      setTimeout(() => {
        if (cardCount > 0) setStep('gacha');
        else { setStep('done'); onComplete(); }
      }, 1500);
    }
  };

  return (
    <motion.div 
      className="rc-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={handleTap}
    >
      <div className="rc-content">
        <AnimatePresence mode="wait">
          {(step === 'preview' || step === 'collecting') ? (
             <motion.div 
               key="rewards"
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 1.2, opacity: 0 }}
               className="rc-rewards-grid"
             >
               <h2 className="rc-title">PHẦN THƯỞNG CHIẾN TÍCH</h2>
               <div className="rc-items">
                 <motion.div className="rc-item" animate={step === 'collecting' ? { y: -500, x: -500, opacity: 0, scale: 0.5 } : {}}>
                   <div className="rc-icon-box gold"><Coins size={48} /></div>
                   <span className="rc-val">+{rewards.coins.toLocaleString()}</span>
                 </motion.div>
                 <motion.div className="rc-item" animate={step === 'collecting' ? { y: -500, x: 500, opacity: 0, scale: 0.5 } : {}}>
                   <div className="rc-icon-box gems"><Zap size={48} /></div>
                   <span className="rc-val">+{rewards.gems}</span>
                 </motion.div>
                 {cardCount > 0 && (
                   <motion.div className="rc-item" animate={step === 'collecting' ? { scale: 1.5, opacity: 0 } : {}}>
                     <div className="rc-icon-box pack"><Sparkles size={48} /></div>
                     <span className="rc-val">GÓI BÀI HIẾM</span>
                   </motion.div>
                 )}
               </div>
               <motion.p className="rc-hint" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>CHẠM ĐỂ NHẬN THƯỞNG</motion.p>
             </motion.div>
          ) : step === 'gacha' ? (
            <GachaRevealOverlay 
                cards={rewards.cards || []} 
                onClose={onComplete}
                title="KẾT QUẢ KHAI PHÁ"
            />
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default RewardClaimModal;
