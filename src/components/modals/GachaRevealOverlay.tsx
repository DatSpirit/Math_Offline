import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star } from 'lucide-react';
import type { CardType, Rarity } from '../../types/game';
import Card from '../shared/Card';
import './GachaRevealOverlay.css';

export interface GachaCard {
  value: string;
  type: CardType;
  rarity: Rarity;
  id?: string;
  stars?: number;
  level?: number;
  name?: string;
  flavorText?: string;
  abilityName?: string;
  abilityDesc?: string;
}

interface GachaRevealOverlayProps {
  cards: GachaCard[];
  onClose: () => void;
  title?: string;
}

const GachaCardItem: React.FC<{ card: GachaCard, isRevealed: boolean, onReveal: () => void, index: number }> = ({ card, isRevealed, onReveal, index }) => {
  const isSR = card.rarity === 'super';
  const isUR = card.rarity === 'ultra';

  return (
    <div className="gro-card-wrapper" onClick={onReveal}>
      <AnimatePresence mode="wait">
        {!isRevealed ? (
          <motion.div 
            key="back"
            className={`gro-card-back ${isUR ? 'shake' : ''}`}
            whileHover={{ scale: 1.05 }}
            exit={{ rotateY: 90, opacity: 0 }}
            transition={{ duration: isSR ? 0.6 : isUR ? 0.8 : 0.3 }}
          >
            <Star size={32} className={`text-white ${isUR ? 'text-red-500 opacity-100' : 'opacity-20'}`} />
          </motion.div>
        ) : (
          <motion.div 
            key="front"
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            className={`gro-card-front ${isSR ? 'glow-sr' : isUR ? 'glow-ur' : ''}`}
            style={{ borderRadius: '16px' }}
            transition={{ duration: isSR ? 0.6 : isUR ? 0.8 : 0.3 }}
          >
            <Card {...card} id={`gro-reward-${index}`} isDraggable={false} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const GachaRevealOverlay: React.FC<GachaRevealOverlayProps> = ({ 
  cards, 
  onClose, 
  title = "KHAI PHÁ THẺ BÀI",
}) => {
  const [revealed, setRevealed] = useState<boolean[]>(new Array(cards.length).fill(false));
  const [showcaseCard, setShowcaseCard] = useState<number | null>(null);

  const allRevealed = revealed.every(v => v);

  const handleReveal = (idx: number) => {
    if (revealed[idx]) return;
    
    const next = [...revealed];
    next[idx] = true;
    setRevealed(next);

    const card = cards[idx];
    if (card?.rarity === 'ultra') {
      setShowcaseCard(idx);
    }
  };

  const handleQuickOpen = () => {
    let delay = 0;
    cards.forEach((_, i) => {
      if (!revealed[i]) {
        setTimeout(() => handleReveal(i), delay);
        delay += 200;
      }
    });
  };

  const row1 = cards.slice(0, 3);
  const row2 = cards.slice(3, 7);
  const row3 = cards.slice(7, 10);

  return (
    <motion.div 
      className="gro-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => allRevealed && onClose()}
      style={{ cursor: allRevealed ? 'pointer' : 'default' }}
    >
      <div className="gro-content" onClick={() => allRevealed && onClose()}>
        <h2 className="gro-title">{title}</h2>
        
        <div className="gro-grid-343">
          <div className="gro-row">
            {row1.map((card, i) => <GachaCardItem key={i} card={card} isRevealed={revealed[i]} onReveal={() => handleReveal(i)} index={i} />)}
          </div>
          <div className="gro-row">
            {row2.map((card, i) => <GachaCardItem key={i+3} card={card} isRevealed={revealed[i+3]} onReveal={() => handleReveal(i+3)} index={i+3} />)}
          </div>
          <div className="gro-row">
            {row3.map((card, i) => <GachaCardItem key={i+7} card={card} isRevealed={revealed[i+7]} onReveal={() => handleReveal(i+7)} index={i+7} />)}
          </div>
        </div>

        <div className="gro-footer-actions">
          {!allRevealed && (
            <button className="gro-quick-btn" onClick={handleQuickOpen}>MỞ NHANH</button>
          )}
        </div>

        {allRevealed && (
          <motion.p 
            className="gro-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            CHẠM BẤT KỲ ĐÂU ĐỂ TIẾP TỤC
          </motion.p>
        )}
      </div>

      <AnimatePresence>
        {showcaseCard !== null && (
          <motion.div 
            className="gro-showcase-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowcaseCard(null)}
          >
            <div className="gro-showcase-card">
              <Card {...cards[showcaseCard]} id="gro-showcase" isDraggable={false} />
            </div>
            <motion.p 
              className="gro-hint" 
              style={{ marginTop: '15rem', color: '#fff' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              CHẠM ĐỂ TIẾP TỤC
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default GachaRevealOverlay;
