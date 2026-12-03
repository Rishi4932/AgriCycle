// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { recommend } from '@agricycle/engine';
import PathwayCard from '../advisor/PathwayCard';

afterEach(cleanup);

describe('PathwayCard', () => {
  it('reveals per-criterion ranking contributions', () => {
    const item = recommend({ residueId: 'rice-straw', quantityKg: 5000, moisturePct: 12, distanceKm: 18 }).ranked[0]!;
    render(<PathwayCard item={item} index={0} onSelect={vi.fn()} onCompare={vi.fn()} comparing={false} compareDisabled={false} />);
    fireEvent.click(screen.getByRole('button', { name: /why this rank/i }));
    expect(screen.getByText(/Ranked for income using TOPSIS/)).toBeTruthy();
    expect(screen.getByLabelText(/Suitability fit:/i)).toBeTruthy();
  });

  it('calls the selected-pathway action', () => {
    const onSelect = vi.fn();
    const item = recommend({ residueId: 'rice-straw', quantityKg: 5000, moisturePct: 12, distanceKm: 18 }).ranked[0]!;
    render(<PathwayCard item={item} index={0} onSelect={onSelect} onCompare={vi.fn()} comparing={false} compareDisabled={false} />);
    fireEvent.click(screen.getByRole('button', { name: /use this pathway/i }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});