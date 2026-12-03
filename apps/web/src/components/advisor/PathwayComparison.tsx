import { X } from 'lucide-react';
import { pathways } from '@agricycle/data/knowledge';
import type { RankedPathway } from '@agricycle/engine';
import { formatRupees } from '../../lib/format';

type PathwayComparisonProps = {
  ranked: RankedPathway[];
  selectedIds: string[];
  onRemove: (pathwayId: string) => void;
};

export default function PathwayComparison({ ranked, selectedIds, onRemove }: PathwayComparisonProps) {
  const compared = ranked.filter(item => selectedIds.includes(item.pathwayId));
  if (compared.length < 2) return null;
  return <section className="comparison-section" aria-labelledby="comparison-title">
    <div className="section-heading"><div><p className="eyebrow">Compare your shortlist</p><h2 id="comparison-title">Side-by-side pathway fit</h2></div><p>Planning estimates for the same residue and farm conditions.</p></div>
    <div className="table-wrap"><table><thead><tr><th>Measure</th>{compared.map(item => <th key={item.pathwayId}><span>{pathways.find(pathway => pathway.id === item.pathwayId)?.name}</span><button className="compare-remove" type="button" aria-label={`Remove ${pathways.find(pathway => pathway.id === item.pathwayId)?.name} from comparison`} onClick={() => onRemove(item.pathwayId)}><X size={13} /></button></th>)}</tr></thead>
      <tbody>
        <tr><th>Suitability</th>{compared.map(item => <td key={item.pathwayId}>{item.suitabilityPct}%</td>)}</tr>
        <tr><th>Circularity score</th>{compared.map(item => <td key={item.pathwayId}>{item.circularityScore}/100</td>)}</tr>
        <tr><th>Indicative value</th>{compared.map(item => <td key={item.pathwayId}>{formatRupees(item.estimatedValueInr.min)} to {formatRupees(item.estimatedValueInr.max)}</td>)}</tr>
        <tr><th>CO₂e avoided</th>{compared.map(item => <td key={item.pathwayId}>{item.co2eAvoidedT.min} to {item.co2eAvoidedT.max} t</td>)}</tr>
        <tr><th>Next step</th>{compared.map(item => <td key={item.pathwayId}>{item.nextSteps[0]}</td>)}</tr>
        <tr><th>Warnings</th>{compared.map(item => <td key={item.pathwayId}>{item.warnings.length ? item.warnings.join(' ') : 'No pathway-specific warning'}</td>)}</tr>
      </tbody>
    </table></div>
  </section>;
}