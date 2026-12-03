import { useState } from 'react';
import { ChevronDown, ChevronUp, CircleHelp } from 'lucide-react';
import { pathways } from '@agricycle/data/knowledge';
import type { RankedPathway } from '@agricycle/engine';
import { formatRupees } from '../../lib/format';
import CircularityGauge from '../ui/CircularityGauge';

const labels: Record<string, string> = {
  suitability: 'Suitability fit', value: 'Estimated value', climate: 'Climate benefit', effort: 'Effort and capex',
  time: 'Time to product', logistics: 'Transport distance', safety: 'Safety risk',
};

export default function PathwayCard({ item, index, onSelect, onCompare, comparing, compareDisabled }: { item: RankedPathway; index: number; onSelect: () => void; onCompare: () => void; comparing: boolean; compareDisabled: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const pathway = pathways.find(candidate => candidate.id === item.pathwayId);
  if (!pathway) return null;
  return (
    <article className="pathway-card">
      <header className="pathway-card-head">
        <div><span className="rank-label">{index === 0 ? 'TOP MATCH' : 'ALTERNATIVE'}</span><h3>{pathway.name}</h3><p>{pathway.product} <span className="tag">Indicative</span></p></div>
        <CircularityGauge score={item.circularityScore} label="Circularity score" />
      </header>
      <div className="pathway-stats">
        <div><span className="stat-name">Suitability</span><strong>{item.suitabilityPct}%</strong></div>
        <div><span className="stat-name">Estimated value</span><strong>{formatRupees(item.estimatedValueInr.min)}-{formatRupees(item.estimatedValueInr.max)}</strong></div>
        <div><span className="stat-name">CO₂e avoided</span><strong>{item.co2eAvoidedT.min}-{item.co2eAvoidedT.max} t</strong></div>
        <div><span className="stat-name">Effort</span><strong>{pathway.labour_level}/5 · Capex {pathway.capex_level}/5</strong></div>
        <div><span className="stat-name">Time to product</span><strong>{pathway.time_to_product_days} days</strong></div>
      </div>
      {item.nextSteps[0] && <p className="pathway-next-step"><b>Next step</b> {item.nextSteps[0]}</p>}
      {item.warnings.length > 0 && <p className="warning-line">{item.warnings.join(' ')}</p>}
      <button className="why-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded(open => !open)}><CircleHelp size={15} /> Why this rank {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</button>
      {expanded && <div className="why-panel">
        <p>{item.explanations.join(' ')}</p>
        <div className="contribution-list">{Object.entries(item.contributions).map(([criterion, value]) => <div className="contribution" key={criterion}><span>{labels[criterion] ?? criterion}</span><progress max={100} value={value} aria-label={`${labels[criterion] ?? criterion}: ${value}%`} /><b>{value}%</b></div>)}</div>
      </div>}
      <div className="pathway-actions"><button className="choice" type="button" aria-pressed={comparing} disabled={compareDisabled} onClick={onCompare}>{comparing ? 'Remove from compare' : 'Compare pathway'}</button><button className="button secondary pathway-choose" type="button" onClick={onSelect}>Use this pathway <span aria-hidden="true">→</span></button></div>
    </article>
  );
}