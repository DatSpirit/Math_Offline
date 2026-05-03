import type { Rarity } from '../types/game';

export interface ResonanceCombo {
  id: string;
  name: string;
  description: string;
  requiredCards: string[]; // Values like '1', '2', '+', etc.
  requiredRarity?: Rarity;
  difficulty: 'normal' | 'hard' | 'very_hard';
  rewards: {
    coins: number;
    gems: number;
  };
}

export const RESONANCE_COMBOS: ResonanceCombo[] = [
  {
    id: 'odd_trio',
    name: 'Lẻ Sơ Cấp',
    description: 'Sở hữu các thẻ số lẻ cơ bản: 1, 3, 5',
    requiredCards: ['1', '3', '5'],
    difficulty: 'normal',
    rewards: { coins: 10000, gems: 100 }
  },
  {
    id: 'even_trio',
    name: 'Chẵn Sơ Cấp',
    description: 'Sở hữu các thẻ số chẵn cơ bản: 2, 4, 6',
    requiredCards: ['2', '4', '6'],
    difficulty: 'normal',
    rewards: { coins: 10000, gems: 100 }
  },
  {
    id: 'low_stretch',
    name: 'Số Nhỏ',
    description: 'Sở hữu bộ ba số nhỏ nhất: 0, 1, 2',
    requiredCards: ['0', '1', '2'],
    difficulty: 'normal',
    rewards: { coins: 10000, gems: 100 }
  },
  {
    id: 'mid_stretch',
    name: 'Số Trung',
    description: 'Sở hữu bộ ba số trung tâm: 4, 5, 6',
    requiredCards: ['4', '5', '6'],
    difficulty: 'normal',
    rewards: { coins: 10000, gems: 100 }
  },
  {
    id: 'high_stretch',
    name: 'Số Lớn',
    description: 'Sở hữu bộ ba số lớn nhất: 7, 8, 9',
    requiredCards: ['7', '8', '9'],
    difficulty: 'normal',
    rewards: { coins: 10000, gems: 100 }
  },
  {
    id: 'op_trio',
    name: 'Bộ Ba Phép Tính',
    description: 'Sở hữu các phép tính cơ bản: +, -, *',
    requiredCards: ['+', '-', '*'],
    difficulty: 'normal',
    rewards: { coins: 10000, gems: 100 }
  },
  {
    id: 'evo_odd',
    name: 'Tiến Hóa Lẻ',
    description: 'Sở hữu 3, 5, 7 cùng phẩm chất Rare trở lên',
    requiredCards: ['3', '5', '7'],
    requiredRarity: 'rare',
    difficulty: 'hard',
    rewards: { coins: 20000, gems: 200 }
  },
  {
    id: 'evo_even',
    name: 'Tiến Hóa Chẵn',
    description: 'Sở hữu 4, 6, 8 cùng phẩm chất Rare trở lên',
    requiredCards: ['4', '6', '8'],
    requiredRarity: 'rare',
    difficulty: 'hard',
    rewards: { coins: 20000, gems: 200 }
  },
  {
    id: 'prime_trio',
    name: 'Số Nguyên Tố',
    description: 'Sở hữu bộ ba số nguyên tố: 2, 3, 7',
    requiredCards: ['2', '3', '7'],
    difficulty: 'hard',
    rewards: { coins: 20000, gems: 200 }
  },
  {
    id: 'square_trio',
    name: 'Bình Phương',
    description: 'Sở hữu bộ ba số chính phương: 1, 4, 9',
    requiredCards: ['1', '4', '9'],
    difficulty: 'hard',
    rewards: { coins: 20000, gems: 200 }
  },
  {
    id: 'rare_trio',
    name: 'Tam Hoa Rare',
    description: 'Sở hữu 3 lá bài bất kỳ phẩm chất Rare',
    requiredCards: [], // Logic handled specially
    requiredRarity: 'rare',
    difficulty: 'hard',
    rewards: { coins: 20000, gems: 200 }
  },
  {
    id: 'fibonacci',
    name: 'Dãy Fibonacci',
    description: 'Sở hữu bộ ba số Fibonacci: 1, 2, 3',
    requiredCards: ['1', '2', '3'],
    difficulty: 'hard',
    rewards: { coins: 20000, gems: 200 }
  },
  {
    id: 'super_trio',
    name: 'Tam Hoa Super',
    description: 'Sở hữu 3 lá bài bất kỳ phẩm chất Super Rare',
    requiredCards: [],
    requiredRarity: 'super',
    difficulty: 'very_hard',
    rewards: { coins: 50000, gems: 500 }
  },
  {
    id: 'ultra_trio',
    name: 'Tam Hoa Ultra',
    description: 'Sở hữu 3 lá bài bất kỳ phẩm chất Ultra Rare',
    requiredCards: [],
    requiredRarity: 'ultra',
    difficulty: 'very_hard',
    rewards: { coins: 50000, gems: 500 }
  },
  {
    id: 'perfect_ten',
    name: 'Bộ Ba Hoàn Hảo',
    description: 'Sở hữu tổ hợp 1, 2, 7 (Cùng phẩm chất Super trở lên)',
    requiredCards: ['1', '2', '7'],
    requiredRarity: 'super',
    difficulty: 'very_hard',
    rewards: { coins: 50000, gems: 500 }
  }
];
