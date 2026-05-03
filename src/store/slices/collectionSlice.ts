import type { PlayerState } from './types';
import type { Rarity } from '../../types/game';
import { CARD_METADATA } from '../../data/cardMetadata';
import type { StoreApi } from 'zustand';
import type { CollectionCard } from '../../types/player.types';
import { REWARD_SETS } from '../../data/rewardSets';
import { RESONANCE_COMBOS, type ResonanceCombo } from '../../data/resonanceData';

/**
 * Dữ liệu thẻ bài khởi đầu cho người chơi mới.
 * Bao gồm các thẻ số từ 0-9 và các phép tính cơ bản ở phẩm chất Thường (Normal).
 */
export const STARTER_COLLECTION: Record<string, CollectionCard> = {
  // Thẻ số khởi đầu 0-9 (N)
  ...Array.from({ length: 10 }, (_, i) => {
    const val = String(i);
    const meta = CARD_METADATA[val];
    return {
      [`number_${val}_normal`]: { 
        value: val, 
        type: 'number' as const, 
        rarity: 'normal' as const, 
        count: 10, 
        level: 1, 
        stars: 0, 
        evoPoints: 0, 
        name: meta.name, 
        flavorText: meta.flavorText, 
        abilityName: '', 
        abilityDesc: 'Thẻ thường: Không có nội tại.', 
        activationCond: '' 
      }
    };
  }).reduce((acc, curr) => ({ ...acc, ...curr }), {}),
  
  // Thẻ phép tính khởi đầu (N)
  ...['+', '-', '*', '/'].map(val => {
    const meta = CARD_METADATA[val];
    return {
      [`operator_${val}_normal`]: { 
        value: val, 
        type: 'operator' as const, 
        rarity: 'normal' as const, 
        count: 10, 
        level: 1, 
        stars: 0, 
        evoPoints: 0, 
        name: meta.name, 
        abilityName: '', 
        abilityDesc: 'Thẻ thường: Không có nội tại.', 
        activationCond: '' 
      }
    };
  }).reduce((acc, curr) => ({ ...acc, ...curr }), {}),
};

/**
 * SLICE: Bộ sưu tập (Collection)
 * Quản lý kho thẻ bài của người chơi, nâng cấp thẻ, cộng hưởng và hệ thống phần thưởng bộ sưu tập.
 */
export const createCollectionSlice = (
  set: StoreApi<PlayerState>['setState'],
  get: StoreApi<PlayerState>['getState']
) => ({
  /** Kho lưu trữ toàn bộ thẻ bài người chơi sở hữu */
  collection: STARTER_COLLECTION,
  /** Danh sách các bộ sưu tập đã hoàn thành nhận thưởng */
  completedRewardSets: [] as string[],
  /** Danh sách các thẻ đã nhận thưởng lần đầu trong Thư viện */
  libraryRewardsClaimed: [] as string[],
  /** Danh sách các thẻ mới mở khóa chưa xem (hiện chấm đỏ notification) */
  newlyUnlockedCards: [] as string[],
  /** Danh sách các mốc cộng hưởng đã nhận thưởng */
  resonanceRewardsClaimed: [] as string[],
  /** Dữ liệu thông thạo thẻ bài (số trận chơi, số trận thắng...) */
  cardMastery: {} as Record<string, {
    matchesPlayed: number;
    starsReached: number;
    matchesWon: number;
    completedLevels: number[];
  }>,

  /** Đảm bảo người chơi luôn có đủ thẻ bài khởi đầu (trường hợp reset hoặc lỗi dữ liệu) */
  ensureStarterCollection: () => {
    set((state: PlayerState) => {
      const current = { ...state.collection };
      let updated = false;
      Object.entries(STARTER_COLLECTION).forEach(([key, card]) => {
        if (!current[key]) {
          current[key] = card;
          updated = true;
        }
      });
      return (updated ? { collection: current } : {}) as Partial<PlayerState>;
    });
  },

  /** 
   * Xử lý khi mở gói thẻ bài (Gacha).
   * Thêm thẻ mới vào bộ sưu tập hoặc tăng số lượng (Count) nếu đã sở hữu.
   */
  buyPack: (newCards: { value: string; type: 'number' | 'operator'; rarity: Rarity }[]) => {
    set((state: PlayerState) => {
      const nextCollection = { ...state.collection };
      const newlyUnlocked = [...state.newlyUnlockedCards];
      
      newCards.forEach(c => {
        const key = `${c.type}_${c.value}_${c.rarity}`;
        const meta = CARD_METADATA[c.value] || {};
        if (nextCollection[key]) {
          nextCollection[key].count += 1;
        } else {
          // Nếu là thẻ bài lần đầu tiên xuất hiện trong kho
          nextCollection[key] = { ...c, ...meta, count: 1, level: 1, stars: 0, evoPoints: 0 } as CollectionCard;
          if (!newlyUnlocked.includes(key)) {
            newlyUnlocked.push(key);
          }
        }
      });
      return { 
        collection: nextCollection,
        newlyUnlockedCards: newlyUnlocked
      } as Partial<PlayerState>;
    });
    // Kiểm tra xem việc thêm thẻ mới có giúp hoàn thành bộ sưu tập nào không
    get().checkRewardSets();
  },

  /** Đánh dấu thẻ đã được xem trong Thư viện để xóa thông báo "Mới" */
  viewCardInLibrary: (cardId: string) => {
    set((state: PlayerState) => ({
      newlyUnlockedCards: state.newlyUnlockedCards.filter(id => id !== cardId)
    }) as Partial<PlayerState>);
  },

  /** Nhận thưởng lần đầu khi mở khóa một thẻ bài mới trong Thư viện */
  claimLibraryReward: (cardId: string) => {
    const state = get();
    if (state.libraryRewardsClaimed.includes(cardId)) return { success: false, coins: 0, gems: 0 };
    
    set((s: PlayerState) => ({
      libraryRewardsClaimed: [...s.libraryRewardsClaimed, cardId],
      coins: s.coins + 10000,
      gems: s.gems + 100
    }) as Partial<PlayerState>);
    return { success: true, coins: 10000, gems: 100 };
  },

  /** Nhận thưởng khi đạt mốc cộng hưởng thẻ bài (kết hợp các thẻ bài có liên quan) */
  claimResonanceReward: (resId: string) => {
    const state = get();
    const combo = (RESONANCE_COMBOS as ResonanceCombo[]).find(c => c.id === resId);
    if (!combo || state.resonanceRewardsClaimed.includes(resId)) return { success: false, coins: 0, gems: 0 };
    
    set((s: PlayerState) => ({
      resonanceRewardsClaimed: [...s.resonanceRewardsClaimed, resId],
      coins: s.coins + combo.rewards.coins,
      gems: s.gems + combo.rewards.gems
    }) as Partial<PlayerState>);
    return { success: true, coins: combo.rewards.coins, gems: combo.rewards.gems };
  },

  /** Nhận thưởng thông thạo thẻ bài khi chơi đủ số trận quy định */
  claimMasteryReward: (cardId: string, level: number) => {
    const state = get();
    const mastery = state.cardMastery[cardId];
    if (!mastery || mastery.completedLevels.includes(level)) return { success: false, coins: 0, gems: 0 };

    // Thưởng tăng dần theo cấp độ thông thạo
    const rewardCoins = 100000 * Math.pow(2, level - 1);
    const rewardGems = 200 * Math.pow(2, level - 1);
    
    set((s: PlayerState) => {
      const nextCollection = { ...s.collection };
      if (nextCollection[cardId]) {
        nextCollection[cardId].count += 1; // Tặng thêm 1 thẻ cùng loại làm quà
      }
      return {
        coins: s.coins + rewardCoins,
        gems: s.gems + rewardGems,
        collection: nextCollection,
        cardMastery: {
          ...s.cardMastery,
          [cardId]: {
            ...mastery,
            completedLevels: [...mastery.completedLevels, level]
          }
        }
      } as Partial<PlayerState>;
    });
    return { success: true, coins: rewardCoins, gems: rewardGems, card: cardId };
  },

  /** 
   * Nâng cấp cấp độ (Level) của thẻ bài bằng Vàng.
   * Cấp độ tăng giúp chỉ số cơ bản của thẻ mạnh hơn trong trận đấu.
   */
  upgradeCardLevel: (cardKey: string, cost: number) => {
    const { coins, collection } = get();
    if (coins < cost) return false;
    const card = collection[cardKey];
    // Chỉ thẻ bài hiếm (Rare trở lên) mới có thể nâng cấp, giới hạn cấp 50
    if (!card || card.rarity === 'normal' || card.level >= 50) return false;

    set((state: PlayerState) => ({
      coins: state.coins - cost,
      collection: {
        ...state.collection,
        [cardKey]: { ...card, level: card.level + 1 }
      }
    }) as Partial<PlayerState>);
    return true;
  },

  /** 
   * Tiêm điểm thăng hoa (Evolution Points) vào thẻ bài bằng cách tiêu thụ thẻ thừa và Vàng.
   * Khi điểm tích lũy đủ, thẻ bài sẽ thăng hạng Sao (Star Rank Up).
   */
  injectEvoPoints: (cardKey: string, materials: Record<string, number>, coinCost: number, pointsToAdd: number) => {
    const { collection, coins } = get();
    const targetCard = collection[cardKey];
    if (!targetCard || coins < coinCost) return false;

    set((state: PlayerState) => {
      const nextCollection = { ...state.collection };
      
      // Tiêu thụ các thẻ bài nguyên liệu
      Object.entries(materials).forEach(([mKey, count]) => {
        if (nextCollection[mKey]) {
          nextCollection[mKey] = {
            ...nextCollection[mKey],
            count: Math.max(0, nextCollection[mKey].count - count)
          };
        }
      });

      // Tăng điểm thăng hoa
      let newEvoPoints = (nextCollection[cardKey].evoPoints || 0) + pointsToAdd;
      let newStars = nextCollection[cardKey].stars;

      // Xử lý thăng hạng Sao nếu điểm vượt ngưỡng (Star Overflow)
      while (newStars < 5) {
        const needed = [1, 2, 4, 8, 16][newStars];
        if (newEvoPoints >= needed) {
          newEvoPoints -= needed;
          newStars += 1;
        } else {
          break;
        }
      }

      nextCollection[cardKey] = {
        ...nextCollection[cardKey],
        stars: newStars,
        evoPoints: newEvoPoints
      };

      return { 
        collection: nextCollection,
        coins: state.coins - coinCost
      } as Partial<PlayerState>;
    });

    // Sau khi thăng hoa, kiểm tra lại bộ sưu tập
    get().checkRewardSets();
    return true;
  },

  /** 
   * Tự động kiểm tra toàn bộ các bộ sưu tập (Reward Sets).
   * Nếu người chơi sở hữu đủ các thẻ bài theo yêu cầu của bộ sưu tập, trao thưởng Vàng và Kim cương.
   */
  checkRewardSets: () => {
    const state = get();
    const newlyCompleted: string[] = [];
    
    REWARD_SETS.forEach(setInfo => {
      if (!state.completedRewardSets.includes(setInfo.id) && setInfo.requirement(state.collection)) {
        newlyCompleted.push(setInfo.id);
      }
    });

    if (newlyCompleted.length > 0) {
      newlyCompleted.forEach(id => {
        const setInfo = REWARD_SETS.find(s => s.id === id)!;
        set((s: PlayerState) => ({
          completedRewardSets: [...s.completedRewardSets, id],
          coins: s.coins + (setInfo.reward.coins || 0),
          gems: s.gems + (setInfo.reward.gems || 0),
          pendingUnlocks: [...s.pendingUnlocks, `Bộ Sưu Tập: ${setInfo.name}`]
        }) as Partial<PlayerState>);
      });
    }
  }
});
