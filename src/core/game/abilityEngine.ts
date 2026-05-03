import type { GameCard, TurnResult, Rarity } from '../../types/game';
import { 
  RARITY_POWER_MAP, 
  STAR_MULTIPLIER_MODS, 
  LEVEL_BONUS_MOD,
  SYNERGY_SEQUENCE_MOD,
  SYNERGY_PARITY_MOD,
  SYNERGY_OPERATOR_MASTER_MOD,
  SYNERGY_OPERATOR_GRANDMASTER_MOD
} from '../../data/mechanicsData';

/**
 * Ability Engine — Math Card Battle
 * Handles special card effects, rarities, levels, and synergies.
 */

export interface AbilityContext {
  currentTurn: number;
  playerCards: GameCard[];
  aiCards: GameCard[];
  playerScore: number;
  aiScore: number;
  history: TurnResult[];
}

export interface AbilityResult {
  multiplierMod: number; 
  valueMod: number; 
  opponentMultiplierMod: number; 
  shouldEqualizePoints?: boolean;
  specialEffect: string[]; 
}

const RARITY_ORDER: Record<Rarity, number> = {
  'normal': 0,
  'rare': 1,
  'super': 2,
  'ultra': 3
};

/**
 * Tính toán tất cả các chỉ số cộng thêm từ thẻ bài
 */
export const applyAbilities = (
  cards: GameCard[],
  context: AbilityContext,
  isAI: boolean
): AbilityResult => {
  let multiplierMod = 0;
  let valueMod = 0;
  let opponentMultiplierMod = 0;
  let shouldEqualizePoints = false;
  const effects: string[] = [];

  const { playerScore, aiScore, history } = context;
  const myScore = isAI ? aiScore : playerScore;
  const oppScore = isAI ? playerScore : aiScore;

  cards.forEach((card) => {
    const val = card.value;
    const rarity = card.rarity || 'normal';
    const stars = card.stars || 0;
    const level = card.level || 0;
    const power = RARITY_POWER_MAP[rarity];

    // --- 1. BONUS MẶC ĐỊNH (SAO & LEVEL) ---
    if (rarity !== 'normal') {
      let currentMod = STAR_MULTIPLIER_MODS[stars] || 0;
      
      if (card.hasHalfStar && stars < 5) {
        const nextMod = STAR_MULTIPLIER_MODS[stars + 1] || currentMod;
        currentMod = (currentMod + nextMod) / 2;
      }
      
      multiplierMod += currentMod;
      if (level > 0) multiplierMod += (level * LEVEL_BONUS_MOD);
    }

    // --- 2. KỸ NĂNG ĐẶC BIỆT ---
    if (power <= 0) return; 
    
    if (val === '0') {
      const reduction = (RARITY_ORDER[rarity] + 1) * 0.2 * power;
      opponentMultiplierMod -= reduction;
      effects.push(`Số 0: Giảm sức mạnh đối thủ ${Math.round(reduction * 100)}%`);
    }

    if (val === '1') {
       effects.push('Số 1: Kích hoạt hiệu ứng lẻ');
    }

    if (val === '2') {
      if (Math.random() < power) {
        shouldEqualizePoints = true;
        effects.push('Số 2: San sẻ điểm số');
      } else {
        effects.push('Số 2: Kích hoạt thất bại');
      }
    }

    if (val === '3' && context.currentTurn === 3) {
      const bonus = 15 * power;
      valueMod += bonus;
      effects.push(`Số 3: +${Math.round(bonus)} điểm gốc`);
    }

    if (val === '4') {
      const lastRound = history[history.length - 1];
      const oppWonLast = lastRound && (isAI ? lastRound.winner === 'player' : lastRound.winner === 'ai');
      if (oppWonLast) {
        const bonus = 0.2 * power;
        multiplierMod += bonus;
        effects.push(`Số 4: Phản đòn +${Math.round(bonus * 100)}%`);
      }
    }

    if (val === '5') {
      if (myScore < oppScore) {
        const bonus = 0.5 * power;
        multiplierMod += bonus;
        effects.push(`Số 5: Lật kèo +${Math.round(bonus * 100)}%`);
      }
    }

    if (val === '6' && context.currentTurn === 6) {
      const bonus = 0.3 * power;
      multiplierMod += bonus;
      effects.push(`Số 6: Lượt cuối rực rỡ +${Math.round(bonus * 100)}%`);
    }

    if (val === '+') multiplierMod += (0.05 * power);
  });

  // --- 3. TỔ HỢP (SYNERGY) ---
  const numCards = cards.filter(c => c.type === 'number');
  const numValues = numCards.map(c => parseInt(c.value)).sort((a,b) => a-b);

  if (numValues.length >= 3) {
    let isSequence = true;
    for (let i = 0; i < numValues.length - 1; i++) {
      if (numValues[i+1] !== numValues[i] + 1) {
        isSequence = false;
        break;
      }
    }
    if (isSequence) {
      multiplierMod += SYNERGY_SEQUENCE_MOD;
      effects.push('Hào quang: Chuỗi số liên tiếp!');
    }

    const allEven = numValues.every(v => v % 2 === 0);
    const allOdd = numValues.every(v => v % 2 !== 0);
    if (allEven || allOdd) {
      multiplierMod += SYNERGY_PARITY_MOD;
      effects.push(allEven ? 'Thế trận Chẵn: +10% điểm' : 'Thế trận Lẻ: +10% điểm');
    }
  }

  const uniqueOps = new Set(cards.filter(c => c.type === 'operator').map(c => c.value));
  if (uniqueOps.size === 2) {
    multiplierMod += SYNERGY_OPERATOR_MASTER_MOD;
    effects.push('Bậc thầy toán tử: +10% điểm');
  } else if (uniqueOps.size >= 3) {
    multiplierMod += SYNERGY_OPERATOR_GRANDMASTER_MOD;
    effects.push('Đại sư toán tử: +30% điểm');
  }

  return { multiplierMod, valueMod, opponentMultiplierMod, shouldEqualizePoints, specialEffect: effects };
};
