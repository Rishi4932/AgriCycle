import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type SavedPlan = { id: string; title: string; residueId: string; pathwayId: string; quantityKg: number; savedAt: string };

const safeStorage = {
  getItem: (key: string) => { try { return localStorage.getItem(key); } catch { return null; } },
  setItem: (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { return; } },
  removeItem: (key: string) => { try { localStorage.removeItem(key); } catch { return; } },
};

type PlanState = { plans: SavedPlan[]; save: (plan: SavedPlan) => void; remove: (id: string) => void };

export const usePlans = create<PlanState>()(persist(
  set => ({
    plans: [],
    save: plan => set(state => ({ plans: [plan, ...state.plans.filter(item => item.id !== plan.id)] })),
    remove: id => set(state => ({ plans: state.plans.filter(plan => plan.id !== id) })),
  }),
  { name: 'agricycle-plans', storage: createJSONStorage(() => safeStorage) },
));