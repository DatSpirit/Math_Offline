/**
 * ATOM: Math Card
 * SKILL_UI: Atomic Design Layer 1
 * 
 * Nhận props (value, type, rarity, stars) và tự render hoàn toàn.
 * KHÔNG phụ thuộc vào context bên ngoài — đây là atom thuần.
 */
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import type { CardType, Rarity } from '../../types/game';
import { CARD_METADATA } from '../../data/cardMetadata';
import './Card.css';

export interface CardProps {
  id: string;
  value: string;
  type?: CardType;
  rarity?: Rarity;
  stars?: number;
  level?: number;
  name?: string;
  flavorText?: string;
  abilityName?: string;
  abilityDesc?: string;
  isDraggable?: boolean;
  isSelected?: boolean;
  isLocked?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
  style?: React.CSSProperties;
  animDelay?: number;
  layoutId?: string;
}

const StarBar: React.FC<{ count: number }> = ({ count }) => {
  return (
    <div className="card-star-bar">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={`mini-star ${s <= count ? 'active' : ''}`}>★</span>
      ))}
    </div>
  );
};

const Card: React.FC<CardProps> = ({
  id,
  value,
  type = 'number',
  rarity = 'normal',
  stars = 0,
  level = 0,
  name: propName,
  flavorText: propFlavor,
  abilityName: propAbilityName,
  abilityDesc: propAbilityDesc,
  isDraggable = true,
  isSelected = false,
  isLocked = false,
  onClick,
  onDoubleClick,
  style: customStyle,
  animDelay = 0,
  layoutId,
}) => {
  // Always use the latest metadata from source of truth
  const meta = CARD_METADATA[value];
  const name = propName ?? meta?.name;
  const flavorText = propFlavor ?? meta?.flavorText;
  
  // Rarity Scaling Logic for Display
  let abilityName = propAbilityName ?? meta?.abilityName;
  let abilityDesc = propAbilityDesc ?? meta?.abilityDesc;

  if (rarity === 'normal') {
    abilityName = '';
    abilityDesc = '';
  } else if (rarity === 'rare' && abilityName) {
    if (!abilityName.includes('10%')) abilityName = `${abilityName} (10%)`;
    if (abilityDesc && !abilityDesc.includes('10%')) abilityDesc = `${abilityDesc} (Hiệu quả: 10%)`;
  } else if (rarity === 'super' && abilityName) {
    if (!abilityName.includes('50%')) abilityName = `${abilityName} (50%)`;
    if (abilityDesc && !abilityDesc.includes('50%')) abilityDesc = `${abilityDesc} (Hiệu quả: 50%)`;
  }
  const canDrag = isDraggable && !isLocked;

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    data: { value, type, rarity, stars },
    disabled: !canDrag,
  });

  const inlineStyle: React.CSSProperties = {
    ...customStyle,
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.3 : isLocked ? 0.45 : 1,
    zIndex: isDragging ? 999 : undefined,
    cursor: isLocked ? 'not-allowed' : canDrag ? 'grab' : 'pointer',
  };

  return (
    <motion.div
      ref={setNodeRef}
      layoutId={layoutId}
      className={[
        'math-card',
        `math-card--${type}`,
        `math-card--${rarity}`,
        isSelected ? 'math-card--selected' : '',
      ].join(' ')}
      onClick={!isLocked ? onClick : undefined}
      onDoubleClick={!isLocked ? onDoubleClick : undefined}
      style={inlineStyle}
      initial={{ opacity: 0, y: 16, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.38, delay: animDelay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={canDrag && !isDragging ? { y: -9, scale: 1.06 } : {}}
      whileTap={canDrag ? { scale: 0.94 } : {}}
      {...(canDrag ? { ...listeners, ...attributes } : {})}
    >
      {rarity !== 'normal' && <div className="card-fx-layer card-shimmer" aria-hidden />}
      
      {/* Ability Tooltip */}
      {abilityDesc && (
        <div className="card-tooltip">
          <span className="tooltip-title">{abilityName || 'Kỹ Năng'}</span>
          <p className="tooltip-text">{abilityDesc}</p>
        </div>
      )}

      <div className="card-inner">
        {/* TOP ROW: Stars & Rarity */}
        <div className="card-header">
          <StarBar count={stars} />
          <div 
            className="card-rarity-badge"
            style={{ 
              background: rarity === 'ultra' ? '#ef4444' : 
                         rarity === 'super' ? '#f97316' : 
                         rarity === 'rare' ? '#22c55e' : '#000000' 
            }}
          >
            {rarity === 'normal' ? 'N' : rarity === 'rare' ? 'R' : rarity === 'super' ? 'SR' : 'UR'}
          </div>
        </div>

        {/* CENTER: Main content */}
        <div className="card-body">
          <span className="card-value">{value === '*' ? '×' : value === '/' ? '÷' : value}</span>
          <div className="card-main-info">
            {name && <span className="card-name-label">{name}</span>}
            {flavorText && <p className="card-flavor-text">{flavorText}</p>}
            {abilityName && <div className="card-ability-chip">⚡ {abilityName}</div>}
          </div>
        </div>

        {/* BOTTOM ROW: Type & Level */}
        <div className="card-footer">
          <span className="card-type-tag">{type === 'operator' ? 'OP' : 'NUM'}</span>
          {level > 0 && <span className="card-lv-tag">Lv.{level}</span>}
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(Card);
