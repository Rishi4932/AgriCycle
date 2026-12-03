import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Plus, SlidersHorizontal } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link } from 'react-router-dom';
import { pathways, residues } from '@agricycle/data/knowledge';
import { calculateImpact } from '@agricycle/engine';
import { useTranslation } from 'react-i18next';
import PageIntro from '../components/ui/PageIntro';
import BurnVsUse from '../components/three/BurnVsUse';
import { formatRupees, formatTonnes } from '../lib/format';

type Scenario = { id: string; label: string; residueId: string; pathwayId: string; tonnes: number; value: number; carbon: number };
const stakeholderKeys = ['farmer','waste','environment','industry'] as const;
const defaultResidue = 'rice-straw';
const defaultPathway = 'biochar';

export default function Impact() {
  const { t } = useTranslation();
  const [residueId, setResidueId] = useState(defaultResidue);
  const [pathwayId, setPathwayId] = useState(defaultPathway);
  const [tonnes, setTonnes] = useState(5);
  const [scale, setScale] = useState(1);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [saved, setSaved] = useState(false);
  const residue = residues.find(item => item.id === residueId)!;
  const pathway = pathways.find(item => item.id === pathwayId)!;
  const initialFactor = useMemo(() => {
    try { return Number(localStorage.getItem(`agricycle-pathway-factor-${pathwayId}`)) || pathway.co2e_emission_factor_kg_per_tonne; } catch { return pathway.co2e_emission_factor_kg_per_tonne; }
  }, [pathwayId, pathway]);
  const [pathwayFactor, setPathwayFactor] = useState(initialFactor);
  useEffect(() => setPathwayFactor(initialFactor), [initialFactor]);
  const effectiveTonnes = tonnes * scale;
  const base = calculateImpact({ quantityTonnes: effectiveTonnes, residueId, pathwayId });
  const impact = { ...base, co2eAvoidedT: {
    min: Number((effectiveTonnes * Math.max(0, residue.burn_emission_factors.co2e_kg_per_tonne - pathwayFactor * 1.1) / 1000).toFixed(2)),
    max: Number((effectiveTonnes * Math.max(0, residue.burn_emission_factors.co2e_kg_per_tonne - pathwayFactor * .9) / 1000).toFixed(2)),
  } };
  const scenariosForCompare = scenarios.length ? scenarios : [{ id: 'current', label: 'Current planning case', residueId, pathwayId, tonnes: effectiveTonnes, value: (base.valueInr.min + base.valueInr.max) / 2, carbon: (impact.co2eAvoidedT.min + impact.co2eAvoidedT.max) / 2 }];
  const sensitivity = [
    { name: 'Residue quantity', delta: Math.round((base.valueInr.max - base.valueInr.min) / 2) },
    { name: 'Pathway value range', delta: Math.round(effectiveTonnes * (pathway.value_inr_per_tonne.max - pathway.value_inr_per_tonne.min) / 2) },
    { name: 'Pathway emissions factor', delta: Math.round(effectiveTonnes * pathwayFactor * .2) },
    { name: 'Processor distance', delta: Math.round(effectiveTonnes * Math.max(0, 50 - 12) * 4) },
  ];
  const scaleNames = ['1 farm','Village','District','State'];
  const saveScenario = () => {
    if (scenarios.length >= 3) { setSaved(false); return; }
    setScenarios(current => [...current, { id: `${pathwayId}-${Date.now()}`, label: `${residue.name_en} / ${pathway.name}`, residueId, pathwayId, tonnes: effectiveTonnes, value: (base.valueInr.min + base.valueInr.max) / 2, carbon: (impact.co2eAvoidedT.min + impact.co2eAvoidedT.max) / 2 }]);
    setSaved(true);
  };
  useEffect(() => { setSaved(false); }, [pathwayId, residueId, tonnes, scale]);
  return <div className="page"><PageIntro eyebrow="Assess impact" title={t('impact.title')} lede={t('impact.lede')} />
    <section className="section">
      <div className="impact-inputs"><label className="form-field"><span>Residue</span><select value={residueId} onChange={event => setResidueId(event.target.value)}>{residues.map(item => <option key={item.id} value={item.id}>{item.name_en}</option>)}</select></label><label className="form-field"><span>Pathway</span><select value={pathwayId} onChange={event => setPathwayId(event.target.value)}>{pathways.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="form-field"><span>Residue quantity (tonnes)</span><input type="number" min="0" value={tonnes} onChange={event => setTonnes(Math.max(0, Number(event.target.value)))} /></label></div>
      <div className="grid-4 stakeholder-grid">{stakeholderKeys.map(key => <article className="surface" key={key}><span className="eyebrow">{t(`impact.${key}`)}</span><strong>{key === 'farmer' ? formatRupees((impact.valueInr.min + impact.valueInr.max) / 2) : key === 'waste' ? formatTonnes(effectiveTonnes) : key === 'environment' ? `${((impact.co2eAvoidedT.min + impact.co2eAvoidedT.max) / 2).toFixed(2)} t` : `${Math.round(effectiveTonnes / Math.max(1, pathway.requirements.min_quantity_kg / 1000))} potential batches`}</strong><p>{key === 'farmer' ? 'Midpoint indicative value' : key === 'waste' ? 'Biomass potentially diverted' : key === 'environment' ? 'Indicative CO₂e avoided' : 'Potential local processing demand'}</p></article>)}</div>
      <div className="scale-control surface"><label className="form-field"><span>{t('impact.scale')}: <b>{scaleNames[scale - 1]}</b></span><input type="range" min="1" max="4" step="1" value={scale} onChange={event => setScale(Number(event.target.value))} /></label><div className="scale-labels">{scaleNames.map(item => <span key={item}>{item}</span>)}</div></div>
      <div className="scenario-actions"><div><p className="eyebrow">SCENARIO COMPARISON</p><h2>Compare up to three planning cases</h2></div><button className="button secondary" onClick={saveScenario} disabled={scenarios.length >= 3}><Plus size={15} /> Save current scenario</button></div>
      {saved && <p className="success-message" role="status">Scenario saved for this session.</p>}
      <div className="scenario-grid">{scenariosForCompare.map(scenario => <article className="scenario-cell" key={scenario.id}><button className="remove-scenario" aria-label={`Remove ${scenario.label}`} onClick={() => setScenarios(items => items.filter(item => item.id !== scenario.id))}>×</button><span className="eyebrow">{scenario.label}</span><strong>{formatTonnes(scenario.tonnes)}</strong><p>{formatRupees(scenario.value)} value · {scenario.carbon.toFixed(2)} t CO₂e</p></article>)}</div>
      <div className="grid-2 sensitivity-grid"><div className="surface"><div className="section-heading"><div><p className="eyebrow">Sensitivity</p><h2>Which assumptions move the result?</h2></div><SlidersHorizontal size={19} /></div><div role="img" aria-label="Sensitivity tornado chart for impact assumptions"><ResponsiveContainer width="100%" height={260}><BarChart data={sensitivity} layout="vertical"><CartesianGrid stroke="var(--line)" horizontal={false} /><XAxis type="number" tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis dataKey="name" type="category" width={145} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip formatter={(value) => formatRupees(Number(value))} /><Bar dataKey="delta" fill="#f4b942" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer></div><p className="field-help">Indicative change bands; distance effect is a simple planning proxy, not a freight quote.</p></div>
        <div className="surface assumptions-panel"><p className="eyebrow">{t('impact.assumptions')}</p><h2>Planning inputs</h2><div className="assumption-row"><span>Residue burn factor</span><b>{residue.burn_emission_factors.co2e_kg_per_tonne} kg CO₂e / t</b><i>Indicative</i></div><div className="assumption-row"><span>Pathway processing emissions</span><label><input aria-label="Override pathway processing emissions factor" type="number" min="0" value={pathwayFactor} onChange={event => { const next = Math.max(0, Number(event.target.value)); setPathwayFactor(next); try { localStorage.setItem(`agricycle-pathway-factor-${pathwayId}`, String(next)); } catch { return; } }} /> kg CO₂e / t</label><i>Indicative</i></div><div className="assumption-row"><span>Estimated value</span><b>{pathway.value_inr_per_tonne.min}-{pathway.value_inr_per_tonne.max} ₹ / t</b><i>Indicative</i></div><div className="assumption-row"><span>Minimum batch</span><b>{pathway.requirements.min_quantity_kg} kg</b><i>Indicative</i></div><div className="assumption-row"><span>Maximum moisture</span><b>{pathway.requirements.max_moisture}%</b><i>Indicative</i></div><div className="assumption-row"><span>Time to product</span><b>{pathway.time_to_product_days} days</b><i>Indicative</i></div><div className="assumption-row"><span>Capital / labour level</span><b>{pathway.capex_level} / 5 · {pathway.labour_level} / 5</b><i>Indicative</i></div><p className="field-help">Avoided CO₂e = quantity × max(0, burn factor − pathway factor), with a ±10% pathway-factor planning band. Source: seeded defaults; verify locally.</p></div></div>
      <BurnVsUse residueId={residueId} pathwayId={pathwayId} quantityTonnes={effectiveTonnes} />
      <details className="full-assumptions"><summary>All seeded pathway assumptions</summary><div className="table-wrap"><table><thead><tr><th>Pathway</th><th>Value ₹/t</th><th>CO₂e kg/t</th><th>Max moisture</th><th>Min quantity</th><th>Capex</th><th>Days</th></tr></thead><tbody>{pathways.map(item => <tr key={item.id}><td>{item.name}</td><td>{item.value_inr_per_tonne.min}-{item.value_inr_per_tonne.max}</td><td>{item.co2e_avoided_per_tonne.min}-{item.co2e_avoided_per_tonne.max}</td><td>{item.requirements.max_moisture}%</td><td>{item.requirements.min_quantity_kg} kg</td><td>{item.capex_level}/5</td><td>{item.time_to_product_days}</td></tr>)}</tbody></table></div><Link className="button text" to="/explore">Review the synthetic dataset <ArrowRight size={14} /></Link></details>
    </section>
  </div>;
}