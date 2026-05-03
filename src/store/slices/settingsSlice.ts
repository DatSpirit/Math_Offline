import type { PlayerState } from './types';
import type { StoreApi } from 'zustand';

export const createSettingsSlice = (
  set: StoreApi<PlayerState>['setState']
) => ({
  isLiteMode: false,
  isMuted: false,

  toggleLiteMode: () => set((state) => ({ isLiteMode: !state.isLiteMode })),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  // Profile updates are handled via authStore for the name/avatar, 
  // but we can add more offline settings here if needed later.
});
