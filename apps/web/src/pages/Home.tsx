import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { datasetSummary } from '@agricycle/data/summary';
import { useTranslation } from 'react-i18next';
const LivingLoop = lazy(() => import('../components/three/LivingLoop'));

function HeroVisual() {
  const [sceneReady, setSceneReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 1400);
    return () => window.clearTimeout(timer);
  }, []);
  return <div className="hero-scene-shell">{sceneReady ? <Suspense fallback={<StaticLoop />}><LivingLoop /></Suspense> : <StaticLoop />}</div>;
}

function StaticLoop() {
  return <div className="hero-loop-placeholder" role="img" aria-label="Farm residue entering a circular AI-guided reuse loop"><span className="hero-ring" /><span className="sr-only">Farm, AI guidance, local processing, useful product, circular economy</span></div>;
}

const audiences = [
  ['Farmers', 'better information, practical reuse choices, potential additional value from residues'],
  ['Waste systems', 'more agricultural biomass diverted toward productive processing'],
  ['Environment', 'reduced open burning/disposal, more circular use of resources'],
  ['Local industry', 'structured way to discover biomass feedstock and processing opportunities'],
];

export default function Home() {
  const { t } = useTranslation();
  const { records, totalQuantityTonnes, burnPercentage, regionCount } = datasetSummary;
  return (
    <div className="home-page">
      <section className="home-hero page">
        <div className="hero-copy reveal"><p className="eyebrow">{t('home.eyebrow')}</p><h1>{t('home.title')}</h1><p>{t('home.lede')}</p><div className="button-row"><Link className="button" to="/advisor">{t('actions.recommend')} <ArrowUpRight size={16} /></Link><Link className="button secondary" to="/story">{t('actions.story')} <ArrowRight size={15} /></Link></div><div className="hero-facts"><span><b>{records}</b> synthetic sample records</span><span><b>{regionCount}</b> demo regions</span></div></div>
        <HeroVisual />
        <a className="scroll-cue" href="#burning-question"><ArrowDown size={15} /> Scroll to explore</a>
      </section>
      <section id="burning-question" className="section page">
        <div className="section-heading"><div><p className="eyebrow">Observe</p><h2>{t('home.snapshot')}</h2></div><p>{t('home.snapshotText')} Large quantities of crop residues are generated after harvest, while local safe reuse information can be hard to find. Where: farms and rural communities producing straw, husks, stalks and other biomass. Why it matters: reduce avoidable waste and pollution, help farmers discover practical value, and support a circular agricultural economy.</p></div>
        <div className="grid-3"><div className="surface"><span className="metric-value">{burnPercentage}%</span><span className="metric-label">Synthetic records mark open burning as the current practice.</span></div><div className="surface"><span className="metric-value">{totalQuantityTonnes.toLocaleString('en-IN')} t</span><span className="metric-label">Residue represented in the synthetic dataset.</span></div><div className="surface"><span className="metric-value">{regionCount}</span><span className="metric-label">Demo regions in the seed data.</span></div></div>
        <p className="data-note">Synthetic sample; not a measurement of real farm outcomes. Improper disposal or open burning wastes resources and contributes to environmental pollution.</p>
      </section>
      <section className="section page missing-layer">
        <div className="section-heading"><div><p className="eyebrow">The system gap</p><h2>{t('home.missing')}</h2></div><p>{t('home.missingText')}</p></div>
        <div className="flowline"><span>Residue</span><ArrowRight /><span>Characterize</span><ArrowRight /><span>Compare options</span><ArrowRight /><span>Recommend</span></div>
        <div className="gap-grid"><p><b>Information gap</b><br />Reuse options are not easy to compare.</p><p><b>Decision gap</b><br />No simple system ranks options for a specific residue.</p><p><b>Connection gap</b><br />Farmers may not know nearby reuse and processing pathways.</p></div>
      </section>
      <section className="section page">
        <div className="section-heading"><div><p className="eyebrow">How it works</p><h2>{t('home.solution')}</h2></div><p>{t('home.solutionText')}</p></div>
        <div className="grid-4 solution-steps">{[['Farmer Input','Crop · residue · quantity · location'],['AI Analysis','Waste type · properties · suitability'],['Recommendation','Ranked reuse pathways'],['Impact View','Value · environmental benefit']].map(([title,detail]) => <article className="solution-step" key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div>
        <p className="data-note">Web/mobile interface · waste classification model · recommendation engine · agricultural knowledge base · impact calculator.</p>
      </section>
      <section className="section page">
        <div className="section-heading"><div><p className="eyebrow">Shared value</p><h2>{t('home.impact')}</h2></div></div>
        <div className="grid-4 audience-grid">{audiences.map(([name, detail]) => <article key={name}><Sprout size={19} /><h3>{name}</h3><p>{detail}</p></article>)}</div>
      </section>
      <section className="closing-cta page"><p className="eyebrow">The Living Loop</p><h2>{t('home.final')}</h2><p>Farm → AI guidance → Local processing → Useful product → Circular economy</p><Link className="button" to="/advisor">Start with your residue <ArrowUpRight size={16} /></Link></section>
    </div>
  );
}