import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { LoginResponse } from '../services/auth/dto/login.response';

// Zustand Auth state
interface AuthState {
  user: LoginResponse | null;
  isAuth: boolean;
  hydrated: boolean;
  setUser: (user: LoginResponse | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      immer(set => ({
        user: null,
        isAuth: false,
        hydrated: false,
        setUser: user =>
          set(state => {
            state.user = user;
            state.isAuth = !!user;
          }),
        logout: () =>
          set(state => {
            state.user = null;
            state.isAuth = false;
          }),
      })),
      {
        name: 'auth',
        partialize: state => ({
          user: state.user,
          isAuth: state.isAuth,
        }),
        // 🔽 callback khi persist rehydrate xong
        onRehydrateStorage: () => state => {
          if (state) state.hydrated = true;
        },
      }
    ),
    { name: 'UserStore' }
  )
);
