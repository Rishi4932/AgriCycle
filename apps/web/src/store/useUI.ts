import { create } from 'zustand';

type UIState = { offline: boolean; lowLiteracy: boolean; setOffline: (offline: boolean) => void; toggleLowLiteracy: () => void };

export const useUI = create<UIState>(set => ({
  offline: false,
  lowLiteracy: false,
  setOffline: offline => set({ offline }),
  toggleLowLiteracy: () => set(state => ({ lowLiteracy: !state.lowLiteracy })),
}));