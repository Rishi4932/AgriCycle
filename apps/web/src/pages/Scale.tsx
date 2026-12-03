import { lazy, Suspense, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { processors, type Processor } from '@agricycle/data/knowledge';
import PageIntro from '../components/ui/PageIntro';

const ProcessorMap = lazy(() => import('../components/map/ProcessorMap'));
const phases = [
  { title:'Pilot', scope:'A few districts · selected crops', goals:'Validate residue rules with extension officers; observe farmer usability.', kpis:'Recommendation acceptance · time-to-decision · local data completeness', risks:'Seasonality and trust in indicative ranges.', dependencies:'Local agriculture partners and verified residue profiles.', resources:'Small field team, farmer sessions, processor interviews.' },
  { title:'Regional', scope:'Multi-district region', goals:'Onboard processors and add WhatsApp/SMS access paths.', kpis:'Processor match rate · response time · repeat engagement', risks:'Uneven processor capacity and changing prices.', dependencies:'Consent-based contact workflow and current processor data.', resources:'Regional coordinator, partner support, data refresh.' },
  { title:'Statewide', scope:'State-wide network', goals:'Connect aggregators, FPOs and verified market offers.', kpis:'Tonnes routed · transparent value ranges · active processors', risks:'Logistics coordination and quality assurance.', dependencies:'Standard residue grades and trusted handoff protocols.', resources:'Partner onboarding, support, state-level evaluation.' },
  { title:'National and global', scope:'Open, interoperable ecosystem', goals:'Publish an open API and form FPO and research partnerships.', kpis:'Coverage · repeat use · independently reviewed impact', risks:'Regional model drift and policy differences.', dependencies:'Governance, privacy review and local validation.', resources:'Open data stewardship, regional partners, independent audit.' },
];
const risks = [
  ['Data quality','Synthetic or stale records may mislead decisions.','Label data provenance; replace planning defaults with verified local values.'],
  ['Trust','A confident score can look like a guarantee.','Expose assumptions, confidence and plain-language explanations.'],
  ['Logistics','Transport can overwhelm low-value routes.','Confirm travel distance, price and capacity with processors.'],
  ['Seasonality','Residue volumes and sowing windows change.','Record crop calendar and refresh local profiles each season.'],
  ['Policy','Rules vary across states and over time.','Review local burning, transport, safety and subsidy requirements.'],
];

export default function Scale() {
  const [contact, setContact] = useState<Processor | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const submitIntent = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSubmitted(true); };
  return <div className="page"><PageIntro eyebrow="Plan to scale" title="Build local confidence before adding more distance." lede="A phased route from a small pilot to an interoperable network. Processor markers are synthetic demo entries; no real connection is made." />
    <section className="section"><div className="phase-rail">{phases.map(phase => <article className="phase-card" key={phase.title}><p className="eyebrow">{phase.scope}</p><h2>{phase.title}</h2><p>{phase.goals}</p><dl><dt>KPIs</dt><dd>{phase.kpis}</dd><dt>Risks</dt><dd>{phase.risks}</dd><dt>Dependencies</dt><dd>{phase.dependencies}</dd><dt>Indicative resources</dt><dd>{phase.resources}</dd></dl></article>)}</div></section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">Demo processor data</p><h2>Look for a nearby processing pathway.</h2></div><p>40+ synthetic sites across eight states, spanning biochar, biogas, pellets, compost, FPOs and biomass aggregation.</p></div><Suspense fallback={<div className="skeleton map-skeleton" role="status">Loading processor map</div>}><ProcessorMap processors={processors} onConnect={processor => { setContact(processor); setSubmitted(false); }} /></Suspense></section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">Risks and mitigations</p><h2>Scale follows trust and verification.</h2></div></div><div className="table-wrap"><table><thead><tr><th>Risk</th><th>What could happen</th><th>Mitigation</th></tr></thead><tbody>{risks.map(([risk,problem,mitigation]) => <tr key={risk}><th>{risk}</th><td>{problem}</td><td>{mitigation}</td></tr>)}</tbody></table></div></section>
    {contact && <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setContact(null); }}><section className="contact-modal" role="dialog" aria-modal="true" aria-labelledby="contact-title"><button className="modal-close" aria-label="Close dialog" onClick={() => setContact(null)}>×</button>{submitted ? <div className="demo-confirmation"><CheckCircle2 size={32} /><p className="eyebrow">DEMO CONFIRMATION</p><h2>Request noted for {contact.name}.</h2><p>No email or message was sent. This is a local demo of a contact-intent flow.</p><button className="button" onClick={() => setContact(null)}>Done <ArrowRight size={15} /></button></div> : <form onSubmit={submitIntent}><p className="eyebrow">DEMO CONTACT INTENT</p><h2 id="contact-title">Connect with {contact.name}</h2><p>{contact.type} · {contact.capacity_t_per_month} t/month · Demo listing</p><label className="form-field">Your name<input required autoComplete="name" /></label><label className="form-field">District<input required /></label><button className="button" type="submit">Record demo request <ArrowRight size={15} /></button><p className="field-help">No real message will be sent.</p></form>}</section></div>}
  </div>;
}