import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { UserProfile } from '../types/auth.types';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  
  // Actions
  enterName: (name: string, avatar: string) => void;
  logout: () => void;
  updateProfile: (name: string, avatar: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      enterName: (name, avatar) => {
        const newUser: UserProfile = {
          name,
          avatar,
          joinedAt: new Date().toISOString(),
        };
        set({ user: newUser, isAuthenticated: true });
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      updateProfile: (name, avatar) => set((state) => ({
        user: state.user ? { ...state.user, name, avatar } : null
      })),
    }),
    {
      name: 'math-battle-auth-offline', // Changed key to avoid conflict with old data
    }
  )
);

