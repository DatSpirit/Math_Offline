import React from 'react';
import { motion } from 'framer-motion';
import type { TurnResult } from '../../types/game';
import { fmtExpression, fmtResult } from '../../core/game/matchEngine';
import { useGameStore } from '../../store/gameStore';
import './RoundResultModal.css';

interface RoundResultProps {
  result: TurnResult;
  onNext: () => void;
}

const RoundResult: React.FC<RoundResultProps> = ({ result, onNext }) => {
  const {
    turn, winner,
    playerCards, playerValue,
    aiCards, aiValue,
    playerPointsEarned, aiPointsEarned,
    specialEffect
  } = result;

  const gameMode = useGameStore(s => s.gameMode);
  const isPassPlay = gameMode === 'pass_play';
  const oppName = isPassPlay ? 'NGƯỜI CHƠI 2' : 'MÁY (AI)';
  const playerName = isPassPlay ? 'NGƯỜI CHƠI 1' : 'BẠN';

  const winnerLabel: Record<'player' | 'ai' | 'tie', string> = {
    player: isPassPlay ? 'NGƯỜI CHƠI 1 THẮNG!' : 'BẠN THẮNG!',
    ai: isPassPlay ? 'NGƯỜI CHƠI 2 THẮNG!' : `${oppName} THẮNG`,
    tie: 'HÒA',
  };

  const winnerClass: Record<'player' | 'ai' | 'tie', string> = {
    player: 'winner-player',
    ai: 'winner-ai',
    tie: 'winner-tie',
  };

  return (
    <motion.div
      className="rr-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="rr-card glass"
        initial={{ y: 60, scale: 0.92 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 40, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      >
        {/* Header */}
        <div className="rr-header">
          <span className="rr-turn-badge">VÒNG {turn}</span>
          <span className={`rr-winner-label ${winnerClass[winner]}`}>
            {winnerLabel[winner]}
          </span>
        </div>

        {/* Special Ability Banner */}
        {specialEffect && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="rr-special-effect-banner"
          >
            ✨ {specialEffect.toUpperCase()} ✨
          </motion.div>
        )}

        {/* Side-by-side comparison */}
        <div className="rr-comparison">
          {/* Player side */}
          <div className={`rr-side ${winner === 'player' ? 'rr-side--win' : ''}`}>
            <p className="rr-side-label">{playerName}</p>
            <div className="rr-mini-cards">
              {playerCards.map((c, idx) => (
                <span key={`${c.id}-${idx}`} className={`rr-mini-card rr-mini-card--${c.type} rr-mini-card--${c.rarity}`}>
                  {c.value === '*' ? '×' : c.value === '/' ? '÷' : c.value}
                </span>
              ))}
            </div>
            <p className="rr-expression">{fmtExpression(playerCards)}</p>
            <p className="rr-result-val">
              = <strong>{fmtResult(playerValue)}</strong>
            </p>
            {playerPointsEarned > 0 && (
              <motion.span
                className="rr-pts-badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: 'spring' }}
              >
                +{playerPointsEarned.toLocaleString()}
              </motion.span>
            )}
          </div>

          <div className="rr-vs">VS</div>

          {/* AI / Player 2 side */}
          <div className={`rr-side ${winner === 'ai' ? 'rr-side--win' : ''}`}>
            <p className="rr-side-label">{oppName}</p>
            <div className="rr-mini-cards">
              {aiCards.map((c, idx) => (
                <span key={`${c.id}-${idx}`} className={`rr-mini-card rr-mini-card--${c.type} rr-mini-card--${c.rarity}`}>
                  {c.value === '*' ? '×' : c.value === '/' ? '÷' : c.value}
                </span>
              ))}
            </div>
            <p className="rr-expression">{fmtExpression(aiCards)}</p>
            <p className="rr-result-val">
              = <strong>{fmtResult(aiValue)}</strong>
            </p>
            {aiPointsEarned > 0 && (
              <motion.span
                className="rr-pts-badge rr-pts-badge--ai"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: 'spring' }}
              >
                +{aiPointsEarned.toLocaleString()}
              </motion.span>
            )}
          </div>
        </div>

        {/* Next button */}
        <motion.button
          className="rr-next-btn"
          onClick={onNext}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          {turn === 6 ? 'XEM KẾT QUẢ CUỐI →' : `LƯỢT TIẾP THEO (${turn + 1}/6) →`}
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default RoundResult;
