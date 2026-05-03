import type { Achievement } from '../types/player.types';

export const ACHIEVEMENTS_DATA: Achievement[] = [
  // ── Combat ──
  {
    id: 'first_blood',   title: 'Chiến Thắng Đầu Tiên',  emoji: '⚔️',
    description: 'Thắng trận đầu tiên trong sự nghiệp.',
    category: 'combat',  rarity: 'bronze',  goal: 1,  progress: 0, isUnlocked: false, reward: 500,
  },
  {
    id: 'win_5',         title: 'Chiến Binh Đang Lên',    emoji: '🏅',
    description: 'Thắng 5 trận tổng cộng.',
    category: 'combat',  rarity: 'bronze',  goal: 5,  progress: 0, isUnlocked: false, reward: 1000,
  },
  {
    id: 'win_20',        title: 'Dũng Sĩ Toán Học',       emoji: '🥈',
    description: 'Thắng 20 trận tổng cộng.',
    category: 'combat',  rarity: 'silver',  goal: 20, progress: 0, isUnlocked: false, reward: 3000,
  },
  {
    id: 'win_50',        title: 'Huyền Thoại Số Học',      emoji: '🏆',
    description: 'Thắng 50 trận tổng cộng.',
    category: 'combat',  rarity: 'gold',   goal: 50, progress: 0, isUnlocked: false, reward: 8000,
  },
  {
    id: 'streak_3',      title: 'Chuỗi Không Dừng',        emoji: '🔥',
    description: 'Thắng 3 trận liên tiếp.',
    category: 'combat',  rarity: 'bronze',  goal: 3,  progress: 0, isUnlocked: false, reward: 1500,
  },
  {
    id: 'streak_5',      title: 'Bất Khả Chiến Bại',       emoji: '💥',
    description: 'Thắng 5 trận liên tiếp.',
    category: 'combat',  rarity: 'silver',  goal: 5,  progress: 0, isUnlocked: false, reward: 4000,
  },
  {
    id: 'perfect_round', title: 'Biểu Thức Hoàn Hảo',      emoji: '✨',
    description: 'Ghi được kết quả cao nhất trong 1 lượt đấu.',
    category: 'combat',  rarity: 'silver',  goal: 1,  progress: 0, isUnlocked: false, reward: 2000,
  },
  // ── Collection ──
  {
    id: 'first_pack',    title: 'Nhà Sưu Tập Tập Sự',     emoji: '🎁',
    description: 'Mở gói bài đầu tiên.',
    category: 'collection', rarity: 'bronze', goal: 1, progress: 0, isUnlocked: false, reward: 500,
  },
  {
    id: 'pack_5',        title: 'Bậc Thầy Gacha',          emoji: '🎰',
    description: 'Mở 5 gói bài trong cửa hàng.',
    category: 'collection', rarity: 'silver', goal: 5, progress: 0, isUnlocked: false, reward: 2500,
  },
  {
    id: 'first_super',   title: 'Thẻ Huyền Thoại',         emoji: '💎',
    description: 'Sở hữu thẻ bài Siêu Cấp đầu tiên.',
    category: 'collection', rarity: 'gold',  goal: 1, progress: 0, isUnlocked: false, reward: 5000,
  },
  {
    id: 'cards_20',      title: 'Thư Viện Toán Học',        emoji: '📚',
    description: 'Sở hữu 20 loại thẻ khác nhau trong bộ sưu tập.',
    category: 'collection', rarity: 'silver', goal: 20, progress: 0, isUnlocked: false, reward: 3000,
  },
  // ── Social ──
  {
    id: 'first_friend',  title: 'Có Người Đồng Hành',       emoji: '🤝',
    description: 'Kết bạn với người chơi đầu tiên.',
    category: 'social',  rarity: 'bronze',  goal: 1,  progress: 0, isUnlocked: false, reward: 500,
  },
  {
    id: 'friends_3',     title: 'Người Bạn Quốc Dân',       emoji: '👥',
    description: 'Kết bạn với 3 người chơi.',
    category: 'social',  rarity: 'bronze',  goal: 3,  progress: 0, isUnlocked: false, reward: 1200,
  },
  {
    id: 'pvp_first',     title: 'Chiến Binh PvP',            emoji: '🌐',
    description: 'Tham gia trận Online PvP đầu tiên.',
    category: 'social',  rarity: 'bronze',  goal: 1,  progress: 0, isUnlocked: false, reward: 800,
  },
  // ── Economy ──
  {
    id: 'coins_1000',    title: 'Tiền Bạc Rủng Rỉnh',        emoji: '🪙',
    description: 'Tích lũy 1,000 Vàng.',
    category: 'economy', rarity: 'bronze',  goal: 1000,  progress: 0, isUnlocked: false, reward: 200,
  },
  {
    id: 'coins_10000',   title: 'Đại Thương Gia',             emoji: '💰',
    description: 'Tích lũy 10,000 Vàng.',
    category: 'economy', rarity: 'silver',  goal: 10000, progress: 0, isUnlocked: false, reward: 1000,
  },
  {
    id: 'first_gem',     title: 'Đá Quý Đầu Tiên',            emoji: '💎',
    description: 'Sở hữu viên Kim Cương đầu tiên.',
    category: 'economy', rarity: 'bronze',  goal: 1,     progress: 0, isUnlocked: false, reward: 500,
  },
  // ── Mastery ──
  {
    id: 'level_5',       title: 'Học Viên Siêng Năng',        emoji: '📖',
    description: 'Đạt cấp độ 5.',
    category: 'mastery', rarity: 'bronze',  goal: 5,  progress: 0, isUnlocked: false, reward: 1500,
  },
  {
    id: 'level_10',      title: 'Thủ Lĩnh Khoa Học',          emoji: '🔬',
    description: 'Đạt cấp độ 10.',
    category: 'mastery', rarity: 'silver',  goal: 10, progress: 0, isUnlocked: false, reward: 4000,
  },
  {
    id: 'mulligan_used', title: 'Chiến Thuật Gia',             emoji: '🔄',
    description: 'Sử dụng kỹ năng Mulligan lần đầu tiên.',
    category: 'mastery', rarity: 'bronze',  goal: 1,  progress: 0, isUnlocked: false, reward: 300,
  },
];
