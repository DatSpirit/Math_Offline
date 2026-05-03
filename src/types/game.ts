// ============================================================
// Game Types — Math Card Battle
// ============================================================

export type CardType = 'number' | 'operator';
export type Rarity = 'normal' | 'rare' | 'super' | 'ultra';

export type GameMode = 'vs_ai' | 'pass_play' | 'campaign';
export type AIDifficulty = 'easy' | 'medium' | 'hard' | 'boss';
export type PlayerRole = 'player1' | 'player2';

export type GamePhase =
  | 'start_screen'
  | 'player1_placing'
  | 'player2_placing'
  | 'round_result'
  | 'game_over';


export interface GameCard {
  id: string;
  value: string; // '0'-'9' | '+' | '-' | '*' | '/'
  type: CardType;
  rarity: Rarity;
  stars?: number;
  level?: number;
  hasHalfStar?: boolean;
  name?: string;
  flavorText?: string;
  abilityName?: string;
  abilityDesc?: string;
  activationCond?: string;
}

export interface TurnResult {
  turn: number;
  playerCards: GameCard[];
  playerExpression: string;
  playerValue: number | null;
  playerLogicScore: number;
  playerTacticalScore: number;
  aiCards: GameCard[];
  aiExpression: string;
  aiValue: number | null;
  aiLogicScore: number;
  aiTacticalScore: number;
  winner: 'player' | 'ai' | 'tie';
  playerPointsEarned: number;
  aiPointsEarned: number;
  specialEffect?: string;
  isCritical?: boolean;
  attacker?: 'player' | 'ai' | null;
}

// Per-turn requirements (index = turn - 1)
export const TURN_INFO: {
  slotsCount: number;
  description: string;
  mode: 'single' | 'concat' | 'expression';
}[] = [
  { slotsCount: 1, description: 'Đặt 1 thẻ số',              mode: 'single'     },
  { slotsCount: 2, description: 'Ghép 2 số thành 1 số lớn',   mode: 'concat'     },
  { slotsCount: 3, description: '2 số + 1 phép tính',          mode: 'expression' },
  { slotsCount: 4, description: '4 thẻ — Phương trình mạnh',   mode: 'expression' },
  { slotsCount: 5, description: '5 thẻ — Chuỗi phức tạp',     mode: 'expression' },
  { slotsCount: 6, description: '6 thẻ — Tổng lực cuối cùng', mode: 'expression' },
];

export interface CardMetadata {
  name: string;
  flavorText?: string;
  abilityName?: string;
  abilityDesc?: string;
  activationCond?: string;
}
