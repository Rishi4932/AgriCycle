import { useMemo, useState, type CSSProperties } from 'react';
import { calculateImpact } from '@agricycle/engine';
import { residues } from '@agricycle/data/knowledge';
import { formatRupees } from '../../lib/format';

export default function BurnVsUse({ residueId, pathwayId, quantityTonnes }: { residueId: string; pathwayId: string; quantityTonnes: number }) {
  const [split, setSplit] = useState(50);
  const impact = useMemo(() => calculateImpact({ residueId, pathwayId, quantityTonnes }), [residueId, pathwayId, quantityTonnes]);
  const residue = residues.find(item => item.id === residueId);
  const likelyValue = (impact.valueInr.min + impact.valueInr.max) / 2;
  const likelyCarbon = (impact.co2eAvoidedT.min + impact.co2eAvoidedT.max) / 2;
  return (
    <section className="burn-compare" aria-labelledby="burn-title">
      <div className="section-heading"><div><p className="eyebrow">Two possible outcomes</p><h2 id="burn-title">Burn vs. use</h2></div><p>Slide the divider to compare an indicative open-burning baseline with one ranked reuse route.</p></div>
      <div className="compare-frame" style={{ '--split': `${split}%` } as CSSProperties}>
        <div className="compare-panel burn-panel"><span className="compare-kicker">DISPOSAL ROUTE</span><h3>Residue burned</h3><p>Potential emissions at baseline</p><strong>{(quantityTonnes * (residue?.burn_emission_factors.co2e_kg_per_tonne ?? 0) / 1000).toFixed(2)} t CO₂e</strong><div className="smoke-lines" aria-hidden="true"><i /><i /><i /></div></div>
        <div className="compare-panel use-panel"><span className="compare-kicker">CIRCULAR ROUTE</span><h3>Residue in use</h3><p>Planning value created</p><strong>{formatRupees(likelyValue)}</strong><small>{likelyCarbon.toFixed(2)} t CO₂e avoided</small><div className="clean-particles" aria-hidden="true">✳　·　✳</div></div>
        <div className="compare-divider" aria-hidden="true" />
        <label className="sr-only" htmlFor="compare-split">Drag to compare burning with reuse</label>
        <input id="compare-split" className="compare-slider" type="range" min="15" max="85" value={split} onChange={event => setSplit(Number(event.target.value))} />
      </div>
      <p className="compare-note">Open-burning baseline uses the residue knowledge-base factor. Reuse figures use the selected pathway. Both are indicative planning estimates.</p>
    </section>
  );
}