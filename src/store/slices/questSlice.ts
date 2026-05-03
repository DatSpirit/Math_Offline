import type { PlayerState } from './types';
import { QUEST_POOL } from '../../data/questData';
import type { Quest } from '../../types/player.types';
import type { StoreApi } from 'zustand';

/**
 * SLICE: Nhiệm vụ (Quests)
 * Quản lý hệ thống nhiệm vụ hàng ngày, tiến độ và trao thưởng nhiệm vụ.
 */
export const createQuestSlice = (
  set: StoreApi<PlayerState>['setState'],
  get: StoreApi<PlayerState>['getState']
) => ({
  /** Danh sách 3 nhiệm vụ đang được hiển thị cho người chơi thực hiện */
  activeQuests: [] as Quest[],
  /** Kho lưu trữ toàn bộ các mẫu nhiệm vụ có thể xuất hiện */
  questPool: QUEST_POOL,
  /** Danh sách các ID nhiệm vụ đã hoàn thành trong ngày (nếu cần theo dõi thêm) */
  completedQuests: [] as string[],
  /** Thời điểm cuối cùng làm mới danh sách nhiệm vụ (dùng để reset sau 24h) */
  lastQuestReset: new Date().toISOString(),

  /** 
   * Cập nhật tiến độ của một nhiệm vụ cụ thể.
   * @param id ID của mẫu nhiệm vụ (ví dụ: 'win_match')
   * @param amount Giá trị tiến độ cộng thêm (ví dụ: +1 trận thắng)
   */
  updateQuestProgress: (id: string, amount: number) => set((state: PlayerState) => ({
    activeQuests: state.activeQuests.map((q: Quest) => {
      // Tìm nhiệm vụ có ID khớp và chưa hoàn thành
      if (q.id.startsWith(id) && !q.completed) {
        const nextCurrent = q.current + amount;
        return { ...q, current: nextCurrent, completed: nextCurrent >= q.goal };
      }
      return q;
    })
  }) as Partial<PlayerState>),

  /** Kiểm tra xem đã đến lúc làm mới nhiệm vụ chưa (sau 24 giờ hoặc khi mới vào game lần đầu) */
  checkAndResetQuests: () => {
    const { lastQuestReset, activeQuests } = get();
    const lastDate = new Date(lastQuestReset);
    const now = new Date();
    
    const hoursDiff = (now.getTime() - lastDate.getTime()) / (1000 * 60 * 60);
    
    // Nếu quá 24h hoặc danh sách đang trống thì làm mới
    if (hoursDiff >= 24 || activeQuests.length === 0) {
      get().refreshDailyQuests();
    }
  },

  /** Ngẫu nhiên chọn 3 nhiệm vụ mới từ Pool và thiết lập ID duy nhất theo thời gian */
  refreshDailyQuests: () => {
    const shuffled = [...QUEST_POOL].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3).map((q: Quest) => ({
      ...q,
      id: `${q.id}_${Date.now()}` // Tạo ID duy nhất để không bị trùng lặp khi lưu trữ
    }));
    
    set({ 
      activeQuests: selected,
      lastQuestReset: new Date().toISOString()
    } as Partial<PlayerState>);
    console.log('Nhiệm vụ hàng ngày đã được làm mới!');
  },

  /** Nhận thưởng sau khi hoàn thành nhiệm vụ */
  claimQuestReward: (id: string) => {
    const { activeQuests, coins, xp } = get();
    const quest = activeQuests.find((q: Quest) => q.id === id);
    
    // Chỉ cho phép nhận nếu đã đạt mục tiêu và chưa nhận thưởng lần nào
    if (quest && quest.current >= quest.goal && !quest.claimed) {
      set({
        coins: coins + quest.reward,
        xp: xp + (quest.reward / 2),
        activeQuests: activeQuests.map((q: Quest) => q.id === id ? { ...q, claimed: true } : q)
      } as Partial<PlayerState>);
      return { success: true, reward: quest.reward };
    }
    return { success: false, reward: 0 };
  }
});
