/**
 * MOLECULE: Battle Arena
 */
import React from 'react';
import { motion } from 'framer-motion';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import ArenaSlot from './ArenaSlot';
import Card from '../shared/Card';
import type { GameCard } from '../../types/game';
import { TURN_INFO } from '../../types/game';
import { fmtResult } from '../../core/game/matchEngine';
import './BattleArena.css';

interface BattleArenaProps {
  currentTurn: number;
  playerSlots: (GameCard | null)[];
  onRemoveCard: (index: number) => void;
  liveResult: number | null;
  liveError: string | null;
  history: { winner: 'player' | 'ai' | 'tie' }[];
  shakeClass?: string;
  onCardClick?: (cardId: string) => void;
  onOpenRules?: () => void;
}

const ArenaDraggableCard: React.FC<{
  card: GameCard;
  slotIndex: number;
  onRemove: () => void;
  onCardClick?: (cardId: string) => void;
}> = ({ card, slotIndex, onRemove, onCardClick }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `arena-card-${slotIndex}`,
    data: { cardId: card.id, sourceSlot: slotIndex },
  });

  return (
    <motion.div
      ref={setNodeRef}
      layoutId={card.id}
      className="arena-card-wrap-fix"
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.3 : 1,
        zIndex: isDragging ? 999 : undefined,
      }}
      {...listeners}
      {...attributes}
      onClick={(e) => { 
        if (!transform) {
          e.stopPropagation();
          if (onCardClick) {
            onCardClick(card.id);
          } else {
            onRemove();
          }
        }
      }}
      whileTap={{ scale: 0.94 }}
    >
      <div className="scale-[0.6] sm:scale-100">
        <Card {...card} id={`arena-visual-${card.id}-${slotIndex}`} isDraggable={false} />
      </div>
    </motion.div>
  );
};

const BattleArena: React.FC<BattleArenaProps> = ({
  currentTurn,
  playerSlots,
  onRemoveCard,
  liveResult,
  liveError,
  history,
  shakeClass = '',
  onCardClick,
  onOpenRules,
}) => {
  const turnInfo = TURN_INFO[Math.max(0, Math.min(currentTurn - 1, 5))];
  const { slotsCount, description } = turnInfo;

  return (
    <div className={`battle-arena ${shakeClass} h-full flex flex-col justify-between`}>

      {/* Progress Pips */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-1.5">
          {Array.from({ length: 6 }, (_, i) => {
            const r = history[i];
            let dotColor = 'bg-primary/20';
            if (r) {
                if (r.winner === 'player') dotColor = 'bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]';
                else if (r.winner === 'ai') dotColor = 'bg-red-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]';
                else dotColor = 'bg-amber-500';
            }
            return <div key={i} className={`w-2 h-2 rounded-full ${dotColor}`} />;
          })}
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/40">
          Vòng {currentTurn} / 6
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        {/* Live Result Display */}
        <motion.div
          layout
          className={`live-preview-box px-6 py-3 rounded-[24px] flex items-center gap-4 border-2 transition-all shadow-inner ${
            liveError ? 'border-red-200 bg-red-50 text-red-600' : 
            liveResult !== null ? 'border-primary/20 bg-primary/5 text-primary' : 
            'border-primary/10 bg-white text-primary/40'
          }`}
        >
          <span className="text-xl font-bold">{liveError ? '⚠️' : '='}</span>
          <span className="text-2xl font-black italic tracking-tight">
            {liveError ? liveError : liveResult !== null ? fmtResult(liveResult) : 'Đang chờ...'}
          </span>
        </motion.div>

        {/* Arena Slots */}
        <div
          className="slots-container grid gap-4 items-center justify-center"
          style={{ 
              gridTemplateColumns: `repeat(${slotsCount}, 1fr)`,
              width: '100%',
              maxWidth: slotsCount * 120
          }}
        >
          {Array.from({ length: slotsCount }, (_, i) => (
            <ArenaSlot key={`slot-${i}`} id={`slot-${i}`} isOccupied={!!playerSlots[i]}>
              {playerSlots[i] ? (
                <ArenaDraggableCard
                  card={playerSlots[i]!}
                  slotIndex={i}
                  onRemove={() => onRemoveCard(i)}
                  onCardClick={onCardClick}
                />
              ) : null}
            </ArenaSlot>
          ))}
        </div>
      </div>

      {/* Turn Hint */}
      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="bg-white border-4 border-white px-6 py-3 rounded-[24px] flex items-center gap-4 max-w-lg shadow-[0_20px_40px_rgba(139,80,0,0.08)]">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="font-black">!</span>
            </div>
            {onOpenRules && (
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onOpenRules}
                className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-lg"
              >
                <span className="font-black">?</span>
              </motion.button>
            )}
          </div>
          <p className="text-sm font-bold text-primary/70 leading-relaxed italic">
            {description}
          </p>
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/30">
          Kéo thẻ vào ô · Nhấn thẻ để gỡ ra
        </p>
      </div>
    </div>
  );
};

export default React.memo(BattleArena);
