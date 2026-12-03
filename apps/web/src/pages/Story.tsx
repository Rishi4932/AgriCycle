import { useEffect } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { dataset } from '@agricycle/data/dataset';
import { Link } from 'react-router-dom';
import PageIntro from '../components/ui/PageIntro';
import BurnVsUse from '../components/three/BurnVsUse';
import SankeyDiagram from '../components/charts/SankeyDiagram';

gsap.registerPlugin(ScrollTrigger);
const crops = [...new Set(dataset.map(item => item.crop))].slice(0, 7);
const harvestRows = crops.map(crop => ({ crop, tonnes: dataset.filter(item => item.crop === crop).reduce((sum, row) => sum + row.quantity_t, 0) }));

export default function Story() {
  useEffect(() => {
    const animations = gsap.utils.toArray<HTMLElement>('.story-chapter').map(section => gsap.fromTo(section.querySelector('.chapter-content'), { y: 26, opacity: .55 }, {
      y: 0, opacity: 1, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: section, start: 'top 78%', end: 'bottom 52%', scrub: .35 },
    }));
    return () => animations.forEach(animation => animation.scrollTrigger?.kill());
  }, []);
  return (
    <div className="page story-page">
      <PageIntro eyebrow="Data story / Observe, then tell" title="A field of leftovers is also a field of choices." lede="Follow a residue from harvest through local constraints to a useful product. Data panels use synthetic planning records, not measured outcomes." />
      <section className="story-chapter section"><div className="chapter-content"><p className="eyebrow">THE HARVEST</p><div className="section-heading"><h2>Residue appears in many forms.</h2><p>Sample tonnes grouped by crop from the reproducible demo dataset.</p></div><div className="chart-panel" role="img" aria-label={`Area chart shows synthetic residue quantities for ${harvestRows.length} crops`}><ResponsiveContainer width="100%" height={280}><AreaChart data={harvestRows}><defs><linearGradient id="harvest" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f4b942" stopOpacity={.54} /><stop offset="100%" stopColor="#f4b942" stopOpacity={.02} /></linearGradient></defs><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="crop" tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip /><Area type="monotone" dataKey="tonnes" name="Synthetic tonnes" stroke="#f4b942" fill="url(#harvest)" /></AreaChart></ResponsiveContainer></div><details className="data-table-toggle"><summary>View data table</summary><table><thead><tr><th>Crop</th><th>Synthetic quantity (t)</th></tr></thead><tbody>{harvestRows.map(row => <tr key={row.crop}><td>{row.crop}</td><td>{row.tonnes.toFixed(1)}</td></tr>)}</tbody></table></details></div></section>
      <section className="story-chapter section"><div className="chapter-content"><p className="eyebrow">THE SMOKE</p><h2>What if the residue stayed in the system?</h2><BurnVsUse residueId="rice-straw" pathwayId="biochar" quantityTonnes={5} /></div></section>
      <section className="story-chapter section"><div className="chapter-content"><p className="eyebrow">THE GAP</p><h2>Harvest is only the beginning of a decision.</h2><div className="gap-grid"><p><b>Information gap</b><br />Reuse options are not easy to compare.</p><p><b>Decision gap</b><br />There is no simple ranking for this residue.</p><p><b>Connection gap</b><br />A local processor may be hard to discover.</p></div><div className="flowline"><span>Crop harvest</span><span>Residue left</span><span>Farmer chooses disposal</span></div><p className="data-note">Missing layer: characterize the residue, compare options, recommend the best pathway.</p></div></section>
      <section className="story-chapter section"><div className="chapter-content"><p className="eyebrow">THE FLOW</p><h2>Material can move through a local loop.</h2><SankeyDiagram /></div></section>
      <section className="story-chapter section"><div className="chapter-content"><p className="eyebrow">THE TURN</p><h2>Make the next choice with clearer information.</h2><p>AgriCycle brings characterization, comparison, local pathway discovery, and indicative impact into one farmer-first flow.</p><Link className="button" to="/advisor">Try the advisor <span aria-hidden="true">→</span></Link></div></section>
    </div>
  );
}