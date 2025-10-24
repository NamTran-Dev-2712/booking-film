import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export interface LayoutState {
  isCollapsed: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
}

// Create Zustand store
export const useLayoutState = create<LayoutState>()(
  devtools(
    persist(
      immer(set => ({
        isCollapsed: false,
        toggleCollapsed: () => set(state => ({ isCollapsed: !state.isCollapsed })),
        setCollapsed: (collapsed: boolean) => set({ isCollapsed: collapsed }),
      })),
      {
        // name trong dev tool redux extensions
        name: 'LayoutStore',
      }
    )
  )
);
