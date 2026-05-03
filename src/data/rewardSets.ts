import type { CollectionCard } from '../types/player.types';

export interface RewardSet {
  id: string;
  name: string;
  description: string;
  requirement: (collection: Record<string, CollectionCard>) => boolean;
  reward: {
    coins?: number;
    gems?: number;
    exclusiveCard?: string;
  };
}

export const REWARD_SETS: RewardSet[] = [
  {
    id: 'odd_r',
    name: 'Tập Hợp Số Lẻ (Rare)',
    description: 'Sưu tập tất cả các lá số lẻ (1, 3, 5, 7, 9) độ hiếm Rare.',
    requirement: (col) => ['1', '3', '5', '7', '9'].every(v => col[`number_${v}_rare`]?.count > 0),
    reward: { coins: 5000, gems: 50 }
  },
  {
    id: 'even_r',
    name: 'Tập Hợp Số Chẵn (Rare)',
    description: 'Sưu tập tất cả các lá số chẵn (0, 2, 4, 6, 8) độ hiếm Rare.',
    requirement: (col) => ['0', '2', '4', '6', '8'].every(v => col[`number_${v}_rare`]?.count > 0),
    reward: { coins: 5000, gems: 50 }
  },
  {
    id: 'sequence_123',
    name: 'Bộ Ba Khởi Đầu',
    description: 'Sưu tập bộ ba 1, 2, 3 cùng độ hiếm Rare trở lên.',
    requirement: (col) => ['1', '2', '3'].every(v => 
      (col[`number_${v}_rare`]?.count > 0) || 
      (col[`number_${v}_super`]?.count > 0) || 
      (col[`number_${v}_ultra`]?.count > 0)
    ),
    reward: { coins: 2000, gems: 20 }
  },
  {
    id: 'all_ops',
    name: 'Bậc Thầy Toán Tử',
    description: 'Sưu tập tất cả các phép tính (+, -, *, /) độ hiếm Super Rare trở lên.',
    requirement: (col) => ['+', '-', '*', '/'].every(v => 
      (col[`operator_${v}_super`]?.count > 0) || 
      (col[`operator_${v}_ultra`]?.count > 0)
    ),
    reward: { coins: 10000, gems: 100 }
  }
];
