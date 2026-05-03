import type { PlayerState } from './types';
import type { Transaction, ShopItem } from '../../types/shop.types';
import { SHOP_PRODUCTS } from '../../data/shopData';
import { generatePackCards } from '../../core/shop/gachaService';
import type { StoreApi } from 'zustand';

/**
 * SLICE: Cửa hàng (Shop)
 * Quản lý logic mua sắm bằng tiền tệ (Vàng/Kim cương) hoặc nạp tiền qua các cổng thanh toán.
 */
export const createShopSlice = (
  set: StoreApi<PlayerState>['setState'],
  get: StoreApi<PlayerState>['getState']
) => ({
  /** Danh sách lịch sử giao dịch của người chơi */
  transactions: [] as Transaction[],
  /** Danh sách các sản phẩm đang được bán trong shop (lấy từ dữ liệu mẫu) */
  shopProducts: SHOP_PRODUCTS as ShopItem[],

  /**
   * Khởi tạo quá trình thanh toán (thường dùng cho nạp tiền thật/kim cương).
   * @param itemId ID của sản phẩm trong shopData
   * @returns ID giao dịch (Transaction ID) được tạo ra
   */
  initiatePayment: (itemId: string) => {
    const product = SHOP_PRODUCTS.find((p: ShopItem) => p.id === itemId);
    if (!product) return '';
    
    const txId = `tx_${Date.now()}`;
    const newTx: Transaction = {
      id: txId,
      itemId,
      amount: product.price,
      currency: product.currency,
      status: 'pending',
      timestamp: new Date().toISOString()
    };

    set((s: PlayerState) => ({ 
      transactions: [newTx, ...(s.transactions || [])] 
    }) as Partial<PlayerState>);
    return txId;
  },

  /**
   * Xác nhận thanh toán thành công và trao thưởng cho người chơi.
   * @param txId ID giao dịch cần hoàn tất
   */
  completePayment: (txId: string) => {
    const state = get();
    const tx = state.transactions?.find((t: Transaction) => t.id === txId);
    if (!tx || tx.status !== 'pending') return;

    const product = SHOP_PRODUCTS.find((p: ShopItem) => p.id === tx.itemId);
    if (!product) return;

    // Trao thưởng dựa trên loại sản phẩm (Kim cương hoặc Vàng)
    if (product.rewardType === 'gems') {
        set((s: PlayerState) => ({ gems: s.gems + (product.rewardValue as number) }) as Partial<PlayerState>);
    } else if (product.rewardType === 'coins') {
        set((s: PlayerState) => ({ coins: s.coins + (product.rewardValue as number) }) as Partial<PlayerState>);
    }

    // Cập nhật trạng thái giao dịch thành hoàn thành
    set((s: PlayerState) => ({
      transactions: s.transactions.map((t: Transaction) => t.id === txId ? { ...t, status: 'completed' } : t)
    }) as Partial<PlayerState>);
  },

  /**
   * Thực hiện mua hàng bằng tiền tệ trong game (Vàng/Kim cương).
   * @param itemId ID của sản phẩm
   * @returns Kết quả giao dịch (thành công/thất bại và thông báo)
   */
  buyWithCurrency: (itemId: string) => {
    const state = get();
    const product = SHOP_PRODUCTS.find((p: ShopItem) => p.id === itemId);
    if (!product) return { success: false, msg: 'Sản phẩm không tồn tại' };

    // Kiểm tra số dư tài khoản
    if (product.currency === 'coins') {
      if (state.coins < product.price) return { success: false, msg: 'Không đủ Vàng' };
      set((s: PlayerState) => ({ coins: s.coins - product.price }) as Partial<PlayerState>);
    } else if (product.currency === 'gems') {
      if (state.gems < product.price) return { success: false, msg: 'Không đủ Kim Cương' };
      set((s: PlayerState) => ({ gems: s.gems - product.price }) as Partial<PlayerState>);
    }

    // Xử lý phần thưởng nhận được
    if (product.rewardType === 'gems') {
      set((s: PlayerState) => ({ gems: s.gems + (product.rewardValue as number) }) as Partial<PlayerState>);
    } else if (product.rewardType === 'coins') {
      set((s: PlayerState) => ({ coins: s.coins + (product.rewardValue as number) }) as Partial<PlayerState>);
    } else if (product.rewardType === 'card_pack') {
      // Mở gói thẻ bài (Gacha)
      const { buyPack } = get();
      const packReward = product.rewardValue as { cards: number; rarity: string };
      const newCards = generatePackCards(product.id, packReward.cards);
      buyPack(newCards);
    }

    // Ghi lại lịch sử giao dịch thành công
    const txId = `tx_${Date.now()}`;
    const newTx: Transaction = {
      id: txId,
      itemId,
      amount: product.price,
      currency: product.currency,
      status: 'completed',
      timestamp: new Date().toISOString()
    };
    set((s: PlayerState) => ({ 
      transactions: [newTx, ...(s.transactions || [])] 
    }) as Partial<PlayerState>);

    return { success: true, msg: 'Mua hàng thành công!' };
  }
});
