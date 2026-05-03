import type { ShopItem } from '../types/shop.types';

export const SHOP_PRODUCTS: ShopItem[] = [
  // Gems (Cash)
  { id: 'gems_1', name: 'Gói Kim Cương', description: '50 Kim Cương lấp lánh', price: 25000, currency: 'cash', rewardType: 'gems', rewardValue: 50, color: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)', icon: 'gem' },
  { id: 'gems_2', name: 'Rương Kim Cương', description: '250 Kim Cương cao cấp', price: 100000, currency: 'cash', rewardType: 'gems', rewardValue: 250, color: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)', icon: 'gem' },
  { id: 'gems_3', name: 'Kho Báu Kim Cương', description: '1000 Kim Cương huyền thoại', price: 350000, currency: 'cash', rewardType: 'gems', rewardValue: 1000, color: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)', icon: 'gem' },
  
  // Coins (Gems)
  { id: 'coins_1', name: 'Túi Vàng', description: '2000 Vàng để nâng cấp bài', price: 20, currency: 'gems', rewardType: 'coins', rewardValue: 2000, color: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)', icon: 'coin' },
  { id: 'coins_2', name: 'Rương Vàng', description: '10000 Vàng cực hời', price: 80, currency: 'gems', rewardType: 'coins', rewardValue: 10000, color: 'linear-gradient(135deg, #fcd34d 0%, #b45309 100%)', icon: 'coin' },

  // Card Packs (Coins/Gems)
  { id: 'pack_standard', name: 'Gói Thường', description: '10 lá bài ngẫu nhiên (80% N)', price: 2000, currency: 'coins', rewardType: 'card_pack', rewardValue: { cards: 10, rarity: 'normal' }, color: 'linear-gradient(135deg, #94a3b8 0%, #475569 100%)', icon: 'pack' },
  { id: 'pack_rare', name: 'Gói Hiếm', description: '10 lá bài — 60% Hiếm, có UR', price: 100, currency: 'gems', rewardType: 'card_pack', rewardValue: { cards: 10, rarity: 'rare' }, color: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)', icon: 'pack' },
  { id: 'pack_super', name: 'Gói Siêu Hiếm', description: '10 lá bài — 25% Ultra Rare!', price: 250, currency: 'gems', rewardType: 'card_pack', rewardValue: { cards: 10, rarity: 'super' }, color: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)', icon: 'pack' },
];
