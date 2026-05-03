import type { StoreApi } from 'zustand';
import type { CampaignStage, UserStageProgress, CampaignState } from '../../types/campaign.types';

/**
 * Interface cho các hành động trong chế độ Chiến dịch (Campaign).
 */
export interface CampaignActions {
  /** Mở khóa một màn chơi cụ thể */
  unlockStage: (stageId: number) => void;
  /** Cập nhật tiến độ của một màn chơi (số sao, điểm số cao nhất) */
  updateProgress: (stageId: number, stars: number, score: number) => void;
  /** Thiết lập màn chơi hiện tại mà người chơi đang chọn */
  setCurrentStage: (stageId: number | null) => void;
}

/** Hợp nhất trạng thái và hành động của Campaign */
export type CampaignSlice = CampaignState & CampaignActions;

/** Dữ liệu các màn chơi chính (Thế giới 1) */
const MAIN_STAGES: CampaignStage[] = [
  { id: 1, type: 'regular', theme: 'Cộng Trừ Phối Hợp', quote: 'Mọi hành trình đều bắt đầu từ những con số.', name: 'Tập sự Toán học', targetScore: 1000, rewards: { gold: 2000, gems: 20, packType: null } },
  { id: 2, type: 'regular', theme: 'Phép Trừ Thần Tốc', quote: 'Nhanh hơn, chính xác hơn.', name: 'Phép trừ thần tốc', targetScore: 1500, rewards: { gold: 3000, gems: 30, packType: null } },
  { id: 3, type: 'regular', theme: 'Nhân Chia Khám Phá', quote: 'Nhân đôi sức mạnh, chia sẻ niềm vui.', name: 'Nhân chia khám phá', targetScore: 2000, rewards: { gold: 4000, gems: 40, packType: null } },
  { id: 4, type: 'regular', theme: 'Hỗn hợp sơ cấp', quote: 'Kết hợp linh hoạt các phép tính.', name: 'Hỗn hợp sơ cấp', targetScore: 2500, rewards: { gold: 5000, gems: 50, packType: null } },
  { id: 5, type: 'boss', theme: 'Thử Thách Cuối Cùng', quote: 'Kẻ gác cổng thế giới số đang chờ bạn.', name: 'Thử thách Boss 1', targetScore: 4000, rewards: { gold: 10000, gems: 100, packType: 'R' } },
];

/** Tự động tạo các màn chơi phụ (Side Branches) dựa trên các màn chính */
const SIDE_STAGES: CampaignStage[] = [1, 2, 3, 4, 5].map(parentId => {
  const i = parentId;
  return {
    id: 100 + i,
    type: 'regular',
    theme: 'Thử Thách Phụ',
    quote: 'Khám phá những bí ẩn bên lề.',
    name: `Thử thách phụ ${i}`,
    targetScore: 1500 + (i * 500),
    isSideBranch: true,
    parentStageId: parentId,
    rewards: {
      gold: 20000,
      gems: 200,
      packType: 'OPERATOR',
    }
  };
});

/** Tổng hợp toàn bộ màn chơi khởi tạo cho Campaign */
const INITIAL_STAGES: CampaignStage[] = [...MAIN_STAGES, ...SIDE_STAGES];

/**
 * SLICE: Chế độ Chiến dịch (Campaign)
 * Quản lý danh sách màn chơi và tiến trình vượt ải của người chơi.
 */
export const createCampaignSlice = <T extends CampaignSlice>(
  set: StoreApi<T>['setState']
) => ({
  /** ID màn chơi hiện tại người chơi đang ở trong đó */
  currentStageId: null,
  /** Toàn bộ dữ liệu cấu hình các màn chơi */
  stages: INITIAL_STAGES,
  /** Lưu trữ tiến độ của người chơi (id màn -> thông tin tiến độ) */
  progress: {
    1: { stageId: 1, stars: 0, isUnlocked: true, bestScore: 0 }
  } as Record<number, UserStageProgress>,

  /** Cập nhật màn chơi đang chọn */
  setCurrentStage: (stageId: number | null) => set({ currentStageId: stageId } as Partial<T>),

  /** Mở khóa màn chơi mới nếu chưa được mở */
  unlockStage: (stageId: number) => set((state: T) => {
    const newProgress = { ...state.progress };
    if (!newProgress[stageId]) {
      newProgress[stageId] = { stageId, stars: 0, isUnlocked: true, bestScore: 0 };
    } else {
      newProgress[stageId].isUnlocked = true;
    }
    return { progress: newProgress } as Partial<T>;
  }),

  /** 
   * Cập nhật kết quả sau khi người chơi hoàn thành màn chơi.
   * Đồng thời tự động mở khóa màn chơi kế tiếp hoặc màn chơi phụ nếu đạt điều kiện.
   */
  updateProgress: (stageId: number, stars: number, score: number) => set((state: T) => {
    const current = state.progress[stageId] || { stageId, stars: 0, isUnlocked: true, bestScore: 0 };
    
    const newProgress = {
      ...state.progress,
      [stageId]: {
        ...current,
        stars: Math.max(current.stars, stars),
        bestScore: Math.max(current.bestScore, score)
      }
    };

    // Nếu vượt qua màn chơi (ít nhất 1 sao)
    if (stars > 0) {
      // Tìm màn chơi phụ liên kết với màn này
      const sideBranch = INITIAL_STAGES.find(s => s.isSideBranch && s.parentStageId === stageId);
      if (sideBranch && !newProgress[sideBranch.id]) {
        newProgress[sideBranch.id] = { stageId: sideBranch.id, stars: 0, isUnlocked: true, bestScore: 0 };
      }

      // Tự động mở khóa màn chính kế tiếp (giới hạn tạm thời 25 màn)
      const isMainStage = stageId < 100;
      if (isMainStage && stageId < 25) {
        const nextId = stageId + 1;
        if (!newProgress[nextId]) {
          newProgress[nextId] = { stageId: nextId, stars: 0, isUnlocked: true, bestScore: 0 };
        }
      }
    }

    return { progress: newProgress } as Partial<T>;
  }),
});
