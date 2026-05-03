import type { Rarity } from '../types/game';

export interface GachaTemplate {
  value: string;
  type: 'number' | 'operator';
  rarity: Rarity;
}

export const GACHA_CARD_POOL: GachaTemplate[] = [
  // Numbers 0-9
  ...Array.from({ length: 10 }, (_, i) => ({ value: String(i), type: 'number' as const, rarity: 'normal' as Rarity })),
  // Operators
  { value: '+', type: 'operator' as const, rarity: 'normal' as Rarity },
  { value: '-', type: 'operator' as const, rarity: 'normal' as Rarity },
  { value: '*', type: 'operator' as const, rarity: 'normal' as Rarity },
  { value: '/', type: 'operator' as const, rarity: 'normal' as Rarity },
];

export const GACHA_PACK_CONFIG = {
  pack_standard: { ultra: 0.5, super: 6.0, rare: 100 },
  pack_rare: { ultra: 2.0, super: 22.0, rare: 100 },
  pack_super: { ultra: 7.0, super: 45.0, rare: 100 },
  pack_ur: { ultra: 60, super: 100 },
  pack_operator: { ultra: 10, super: 40, rare: 100 },
};
