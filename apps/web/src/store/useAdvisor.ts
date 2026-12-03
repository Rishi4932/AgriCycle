import { create } from 'zustand';
import type { Preset, RecommendationResult } from '@agricycle/engine';

export type AdvisorInput = {
  cropId: string; residueId: string; location: string; quantity: number; unit: 'kg' | 'quintal' | 'tonne';
  moisturePct: number; distanceKm: number; processorsAvailable: boolean; daysToNextSowing: number; preset: Preset;
};

type AdvisorState = {
  step: number; input: AdvisorInput; result: RecommendationResult | null;
  setStep: (step: number) => void; update: (values: Partial<AdvisorInput>) => void;
  setResult: (result: RecommendationResult | null) => void;
};

export const useAdvisor = create<AdvisorState>(set => ({
  step: 0,
  result: null,
  // Avoid prefilled sample farm facts being mistaken for a farmer's real data.
  input: { cropId: 'rice', residueId: 'rice-straw', location: '', quantity: 0, unit: 'tonne', moisturePct: 0, distanceKm: 0, processorsAvailable: false, daysToNextSowing: 45, preset: 'income' },
  setStep: step => set({ step }),
  update: values => set(state => ({ input: { ...state.input, ...values } })),
  setResult: result => set({ result }),
}));
