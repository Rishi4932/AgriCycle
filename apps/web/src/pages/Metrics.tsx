import { useEffect, useState } from 'react';
import { ArrowRight, Database, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageIntro from '../components/ui/PageIntro';

type Metric = { id: string; problem: string; metric: string; data: string; source: string; target: number; unit: string; owner: string; route: string };
const metrics: Metric[] = [
  { id: 'burn', problem: 'Open burning wastes residues', metric: 'Residue diverted from open burning', data: 'Current practice, quantity, pathway', source: 'Explore dataset', target: 35, unit: '%', owner: 'Impact', route: '/impact' },
  { id: 'processor', problem: 'Local processors need feedstock', metric: 'Biomass routed to processors', data: 'Residue mass, match, delivery', source: 'Advisor + processor network', target: 1000, unit: 't', owner: 'Scale', route: '/scale' },
  { id: 'income', problem: 'Residues have unrecognized value', metric: 'Indicative additional farmer value', data: 'Quantity, pathway value range', source: 'Impact calculator', target: 2500, unit: '₹/t', owner: 'Impact', route: '/impact' },
  { id: 'carbon', problem: 'Burning contributes to emissions', metric: 'Indicative tCO₂e avoided', data: 'Burn factor, pathway factor, tonnes', source: 'Impact calculator', target: 500, unit: 'tCO₂e', owner: 'Impact', route: '/impact' },
  { id: 'acceptance', problem: 'Advice must fit farmer needs', metric: 'Recommendation acceptance rate', data: 'Presented and selected pathways', source: 'Advisor flow', target: 65, unit: '%', owner: 'Advisor', route: '/advisor' },
  { id: 'time', problem: 'Comparisons can take time', metric: 'Median time-to-decision', data: 'Session start and selection time', source: 'Advisor flow', target: 4, unit: 'min', owner: 'Advisor', route: '/advisor' },
  { id: 'match', problem: 'A pathway needs a feasible outlet', metric: 'Processor match rate', data: 'Residue, distance, acceptance rules', source: 'Processor network', target: 70, unit: '%', owner: 'Scale', route: '/scale' },
  { id: 'satisfaction', problem: 'Guidance must be understandable', metric: 'Farmer satisfaction', data: 'Post-decision rating', source: 'Feedback study', target: 4, unit: '/5', owner: 'Evaluation', route: '/case-study' },
  { id: 'accuracy', problem: 'Residue hints must be checked', metric: 'Residue classification top-1 accuracy', data: 'Verified labels and model predictions', source: 'Evaluation dataset', target: 85, unit: '%', owner: 'AI evaluation', route: '/explore' },
];

function readTargets(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem('agricycle-kpi-targets') ?? '{}') as Record<string, number>; } catch { return {}; }
}

export default function Metrics() {
  const [selected, setSelected] = useState(metrics[0]!);
  const [targets, setTargets] = useState<Record<string, number>>(() => readTargets());
  useEffect(() => { try { localStorage.setItem('agricycle-kpi-targets', JSON.stringify(targets)); } catch { return; } }, [targets]);
  return <div className="page"><PageIntro eyebrow="Success metrics / Define success" title="A problem-to-data framework." lede="Each success target links the challenge to a measurable signal, its data source, and an owner. Targets are editable planning defaults." />
    <section className="section"><div className="kpi-tree" aria-label="Interactive KPI tree">
      <div className="kpi-tree-head"><span>Problem</span><ArrowRight /><span>Metric</span><ArrowRight /><span>Data needed</span><ArrowRight /><span>Source and target</span></div>
      <div className="kpi-list">{metrics.map(metric => <button key={metric.id} className="kpi-row" type="button" aria-pressed={selected.id === metric.id} onClick={() => setSelected(metric)}><span>{metric.problem}</span><ArrowRight size={14} /><strong>{metric.metric}</strong><ArrowRight size={14} /><span>{metric.data}</span><ArrowRight size={14} /><span>{metric.source}</span></button>)}</div>
    </div>
    <article className="surface kpi-detail"><div><p className="eyebrow"><Target size={13} /> SELECTED KPI / {selected.owner}</p><h2>{selected.metric}</h2><p>{selected.problem}</p><p className="muted"><Database size={14} /> Data needed: {selected.data}</p><p className="muted">Source: {selected.source}</p></div><label className="form-field target-editor"><span>Editable planning target ({selected.unit})</span><input type="number" value={targets[selected.id] ?? selected.target} onChange={event => setTargets(current => ({ ...current, [selected.id]: Number(event.target.value) }))} /><Link className="button secondary" to={selected.route}>Open {selected.owner} page <ArrowRight size={14} /></Link></label></article>
    </section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">Portfolio signal</p><h2>Measure the decision, then its consequences.</h2></div><p>Targets need local validation before they become commitments. Classification accuracy and farmer satisfaction require field evaluation.</p></div></section>
  </div>;
}