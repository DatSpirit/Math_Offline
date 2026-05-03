import type { Quest } from '../types/player.types';

export const QUEST_POOL: Quest[] = [
  { id: 'q1', title: 'Chiến Thắng Đầu Tay', description: 'Thắng 1 trận đấu bất kỳ', goal: 1, current: 0, reward: 100, claimed: false, completed: false },
  { id: 'q2', title: 'Bậc Thầy Tính Toán', description: 'Đạt trên 50 điểm trong một ván', goal: 1, current: 0, reward: 150, claimed: false, completed: false },
  { id: 'q3', title: 'Thợ Săn Combo', description: 'Tạo 3 combo trong một trận', goal: 3, current: 0, reward: 200, claimed: false, completed: false },
  { id: 'q4', title: 'Chuyên Gia Nhân Chia', description: 'Sử dụng 5 thẻ phép tính Nhân hoặc Chia', goal: 5, current: 0, reward: 150, claimed: false, completed: false },
  { id: 'q5', title: 'Kiên Trì Công Thành', description: 'Chơi đủ 5 trận đấu', goal: 5, current: 0, reward: 300, claimed: false, completed: false },
  { id: 'q6', title: 'Nhà Sưu Tầm', description: 'Mở 2 gói bài trong cửa hàng', goal: 2, current: 0, reward: 100, claimed: false, completed: false },
  { id: 'q7', title: 'Chuỗi Thắng', description: 'Thắng 2 trận liên tiếp', goal: 2, current: 0, reward: 250, claimed: false, completed: false },
  { id: 'q8', title: 'Đại Lễ Phép Cộng', description: 'Sử dụng 10 thẻ phép tính Cộng', goal: 10, current: 0, reward: 100, claimed: false, completed: false },
  { id: 'q9', title: 'Chiến Binh Chăm Chỉ', description: 'Đăng nhập vào game', goal: 1, current: 1, reward: 50, claimed: false, completed: false },
  { id: 'q10', title: 'Bứt Phá Giới Hạn', description: 'Thắng AI cấp độ Khó', goal: 1, current: 0, reward: 500, claimed: false, completed: false },
];
