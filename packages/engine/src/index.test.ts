import { describe, expect, it } from 'vitest';
import { pathways, residues } from '@agricycle/data/knowledge';
import { calculateImpact, recommend, type RecommendationInput } from './index';

const baseInput: RecommendationInput = {
  residueId: 'rice-straw', quantityKg: 5000, moisturePct: 12, distanceKm: 18, processorsAvailable: true,
};

describe('recommend', () => {
  it('loads a broad crop-linked residue catalog', () => {
    expect(residues.length).toBeGreaterThanOrEqual(40);
  });

  it.each(residues)('returns a safe ranked option for $id', (residue) => {
    const result = recommend({ ...baseInput, residueId: residue.id });
    expect(result.ranked.length).toBeGreaterThan(0);
    expect(result.ranked[0]!.score).toBeGreaterThanOrEqual(0);
  });

  it('keeps the result deterministic for identical input', () => {
    expect(recommend(baseInput)).toEqual(recommend(baseInput));
  });

  it('reports unknown residue profiles without throwing', () => {
    expect(recommend({ ...baseInput, residueId: 'unknown' })).toMatchObject({ ranked: [], profile: null });
  });

  it('returns a clear message when quantity is zero', () => {
    expect(recommend({ ...baseInput, quantityKg: 0 })).toMatchObject({ ranked: [], message: expect.any(String) });
  });

  it('filters every pathway when moisture exceeds all planning limits', () => {
    const result = recommend({ ...baseInput, moisturePct: 100 });
    expect(result.ranked).toEqual([]);
    expect(result.filtered.length).toBeGreaterThan(0);
    expect(result.message).toContain('No safe or practical option');
  });

  it('filters processor routes when no processor is available', () => {
    const result = recommend({ ...baseInput, processorsAvailable: false });
    expect(result.filtered.some(item => item.pathwayId === 'processor-sale')).toBe(true);
    expect(result.ranked.some(item => item.pathwayId === 'mulching')).toBe(true);
  });

  it('filters processor routes outside the planning radius', () => {
    const result = recommend({ ...baseInput, distanceKm: 80 });
    expect(result.filtered.some(item => item.reason.includes('50 km'))).toBe(true);
  });

  it('never recommends unsafe fodder for rice straw', () => {
    const result = recommend(baseInput);
    expect(result.ranked.some(item => item.pathwayId === 'fodder')).toBe(false);
    expect(result.filtered.find(item => item.pathwayId === 'fodder')?.reason).toContain('not marked safe');
  });

  it('applies each preference preset and keeps results sorted', () => {
    for (const preset of ['income', 'effort', 'climate'] as const) {
      const ranked = recommend({ ...baseInput, preset }).ranked;
      expect(ranked.length).toBeGreaterThan(0);
      expect(ranked).toEqual([...ranked].sort((left, right) => right.score - left.score || left.pathwayId.localeCompare(right.pathwayId)));
    }
  });

  it('keeps scores, values and emissions finite and bounded', () => {
    const result = recommend({ ...baseInput, quantityKg: Number.MAX_SAFE_INTEGER });
    for (const item of result.ranked) {
      expect(item.score).toBeGreaterThanOrEqual(0);
      expect(item.score).toBeLessThanOrEqual(1);
      expect(item.circularityScore).toBeGreaterThanOrEqual(0);
      expect(item.circularityScore).toBeLessThanOrEqual(100);
      expect(item.suitabilityPct).toBeGreaterThanOrEqual(0);
      expect(item.suitabilityPct).toBeLessThanOrEqual(100);
      expect(Number.isFinite(item.estimatedValueInr.max)).toBe(true);
      expect(Number.isFinite(item.co2eAvoidedT.max)).toBe(true);
    }
  });

  it('uses a photo hint only as confidence metadata, not to replace selected residue', () => {
    const result = recommend({ ...baseInput, photoHint: 'maize stalk' });
    expect(result.residue?.id).toBe('rice-straw');
    expect(result.profile?.confidence.photoHint).toBe(0.2);
  });

  it('filters pathways that cannot finish before the next sowing window', () => {
    const result = recommend({ ...baseInput, daysToNextSowing: 5 });
    expect(result.ranked).toEqual([]);
    expect(result.filtered.some(item => item.reason.includes('next sowing'))).toBe(true);
  });
});

describe('calculateImpact', () => {
  it('returns non-negative value and CO2e planning ranges', () => {
    const result = calculateImpact({ quantityTonnes: 2.5, residueId: 'rice-straw', pathwayId: 'biochar' });
    expect(result.valueInr.min).toBeGreaterThanOrEqual(0);
    expect(result.valueInr.max).toBeGreaterThanOrEqual(result.valueInr.min);
    expect(result.co2eAvoidedT.max).toBeGreaterThanOrEqual(result.co2eAvoidedT.min);
  });

  it('derives avoided emissions from burn minus pathway factors', () => {
    const result = calculateImpact({ quantityTonnes: 1, residueId: 'rice-straw', pathwayId: 'biochar' });
    const burnFactor = result.assumptions.burnFactorKgPerTonne;
    const pathwayFactor = result.assumptions.pathwayFactorKgPerTonne;
    expect(result.co2eAvoidedT.min).toBeCloseTo(Math.max(0, burnFactor - pathwayFactor * 1.1) / 1000, 2);
    expect(result.co2eAvoidedT.max).toBeCloseTo(Math.max(0, burnFactor - pathwayFactor * 0.9) / 1000, 2);
  });

  it('includes packaging and board material among the seeded pathways', () => {
    expect(pathways).toHaveLength(10);
    expect(calculateImpact({ quantityTonnes: 1, residueId: 'wheat-straw', pathwayId: 'packaging' }).valueInr.max).toBeGreaterThan(0);
  });

  it('clamps negative quantities to zero', () => {
    const result = calculateImpact({ quantityTonnes: -5, residueId: 'rice-straw', pathwayId: 'compost' });
    expect(result.valueInr).toEqual({ min: 0, max: 0 });
    expect(result.co2eAvoidedT).toEqual({ min: 0, max: 0 });
  });

  it('rejects unknown residue or pathway identifiers', () => {
    expect(() => calculateImpact({ quantityTonnes: 1, residueId: 'bad', pathwayId: 'compost' })).toThrow('Unknown residue or pathway');
    expect(() => calculateImpact({ quantityTonnes: 1, residueId: 'rice-straw', pathwayId: 'bad' })).toThrow('Unknown residue or pathway');
  });
});