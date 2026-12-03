import { calculateImpact, recommend, type RecommendationInput, type RecommendationResult } from '@agricycle/engine';
import { useUI } from '../store/useUI';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

function runWorker(input: RecommendationInput): Promise<RecommendationResult> {
  if (typeof Worker === 'undefined') return Promise.resolve(recommend(input));
  return new Promise(resolve => {
    try {
      const worker = new Worker(new URL('../workers/engine.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = event => { worker.terminate(); resolve(event.data as RecommendationResult); };
      worker.onerror = () => { worker.terminate(); resolve(recommend(input)); };
      worker.postMessage(input);
    } catch {
      resolve(recommend(input));
    }
  });
}

export async function getRecommendation(input: RecommendationInput): Promise<RecommendationResult> {
  try {
    const response = await fetch(`${API_BASE}/api/recommend`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
    });
    if (!response.ok) throw new Error(`Recommendation API returned ${response.status}.`);
    const result = await response.json() as RecommendationResult;
    useUI.getState().setOffline(false);
    return result;
  } catch {
    useUI.getState().setOffline(true);
    return runWorker(input);
  }
}

export async function getImpact(input: { quantityTonnes: number; residueId: string; pathwayId: string }) {
  try {
    const response = await fetch(`${API_BASE}/api/impact`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
    });
    if (!response.ok) throw new Error(`Impact API returned ${response.status}.`);
    useUI.getState().setOffline(false);
    return await response.json() as ReturnType<typeof calculateImpact>;
  } catch {
    useUI.getState().setOffline(true);
    return calculateImpact(input);
  }
}

export function apiHealth(): Promise<boolean> {
  return fetch(`${API_BASE}/api/health`).then(response => response.ok).catch(() => false);
}