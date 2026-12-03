import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Check, Download, Mic2, Sparkles } from 'lucide-react';
import { crops, pathways, residues } from '@agricycle/data/knowledge';
import { useTranslation } from 'react-i18next';
import { useAdvisor, type AdvisorInput } from '../store/useAdvisor';
import { usePlans } from '../store/usePlans';
import { useUI } from '../store/useUI';
import PageIntro from '../components/ui/PageIntro';
import PathwayCard from '../components/advisor/PathwayCard';
import PathwayComparison from '../components/advisor/PathwayComparison';
import CircularityGauge from '../components/ui/CircularityGauge';
import BurnVsUse from '../components/three/BurnVsUse';
import ResidueAlchemy from '../components/three/ResidueAlchemy';
import { getRecommendation } from '../lib/api';
import { formatRupees } from '../lib/format';
import { exportPlan } from '../lib/pdf';
import { speakText } from '../lib/tts';

const formSchema = z.object({
  cropId: z.string().min(1, 'Choose a crop.'), residueId: z.string().min(1, 'Choose a residue.'),
  location: z.string().min(2, 'Add a district or location.'),
  quantity: z.number().positive('Quantity must be above zero.'), unit: z.enum(['kg','quintal','tonne']),
  moisturePct: z.number().min(0).max(100), distanceKm: z.number().min(0).max(500),
  processorsAvailable: z.boolean(), daysToNextSowing: z.number().min(0).max(365),
});
type FormValues = z.infer<typeof formSchema>;
const steps = ['Farmer input','AI analysis','Recommendation','Impact view'];
const units: AdvisorInput['unit'][] = ['kg','quintal','tonne'];
const toKg = (quantity: number, unit: AdvisorInput['unit']) => quantity * (unit === 'tonne' ? 1000 : unit === 'quintal' ? 100 : 1);

export default function Advisor() {
  const { t, i18n } = useTranslation();
  const { step, input, result, setStep, update, setResult } = useAdvisor();
  const savePlan = usePlans(state => state.save);
  const lowLiteracy = useUI(state => state.lowLiteracy);
  const toggleLowLiteracy = useUI(state => state.toggleLowLiteracy);
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: input });
  const [cropName, setCropName] = useState(crops.find(item => item.id === input.cropId)?.name_en ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [photoStatus, setPhotoStatus] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [selectedPathway, setSelectedPathway] = useState('');
  const [comparePathwayIds, setComparePathwayIds] = useState<string[]>([]);
  const lastRankedInput = useRef('');
  const requestSequence = useRef(0);
  const previousStep = useRef(step);
  const liveInput = useDeferredValue(input);
  const crop = crops.find(item => item.id === liveInput.cropId) ?? crops[0]!;
  const cropResidues = residues.filter(item => item.cropId === liveInput.cropId);
  const quantityKg = toKg(liveInput.quantity, liveInput.unit);
  const outputPathway = pathways.find(item => item.id === selectedPathway) ?? pathways[0]!;

  // Keep the editable form aligned with the latest what-if values when farmers
  // return from results. RHF's defaultValues are only read on first mount.
  useEffect(() => {
    const returnedToForm = step === 0 && previousStep.current !== 0;
    previousStep.current = step;
    if (returnedToForm) {
      reset(input);
      setCropName(crops.find(item => item.id === input.cropId)?.name_en ?? '');
    }
  }, [step, input, reset]);

  useEffect(() => {
    if (step !== 2) return;
    const key = JSON.stringify(liveInput);
    if (lastRankedInput.current === key) return;
    lastRankedInput.current = key;
    const sequence = ++requestSequence.current;
    const timer = window.setTimeout(() => {
      void getRecommendation({ residueId: liveInput.residueId, location: liveInput.location, quantityKg: toKg(liveInput.quantity, liveInput.unit), moisturePct: liveInput.moisturePct, distanceKm: liveInput.distanceKm, processorsAvailable: liveInput.processorsAvailable, daysToNextSowing: liveInput.daysToNextSowing, preset: liveInput.preset }).then(next => { if (sequence === requestSequence.current) setResult(next); }).catch(() => { if (sequence === requestSequence.current) setError('Could not update the ranking. Your current result is still available.'); });
    }, 260);
    return () => window.clearTimeout(timer);
  }, [liveInput, step, setResult]);

  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);

  const analyze = async (values: FormValues) => {
    const merged: AdvisorInput = { ...values, preset: input.preset };
    lastRankedInput.current = JSON.stringify(merged);
    update(merged); setError(''); setBusy(true); setStep(1);
    try {
      const next = await getRecommendation({ residueId: merged.residueId, location: merged.location, quantityKg: toKg(merged.quantity, merged.unit), moisturePct: merged.moisturePct, distanceKm: merged.distanceKm, processorsAvailable: merged.processorsAvailable, daysToNextSowing: merged.daysToNextSowing, preset: merged.preset });
      setResult(next); setSelectedPathway(next.ranked[0]?.pathwayId ?? 'compost'); setStep(2);
      setComparePathwayIds([]);
    } catch {
      setError('The analysis could not finish. Check the residue and try again.'); setStep(0);
    } finally { setBusy(false); }
  };

  const useCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) { setError('Location is unavailable here. Enter a district instead.'); return; }
    navigator.geolocation.getCurrentPosition(position => {
      const location = `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`;
      update({ location }); setValue('location', location); setError('');
    }, () => setError('Location permission was unavailable. Enter a district instead.'), { timeout: 8000, maximumAge: 300000 });
  };

  const handlePhoto = async (file?: File) => {
    if (!file || !file.type.startsWith('image/')) { setPhotoStatus('Choose an image file.'); return; }
    const preview = await import('../lib/photoHint').then(module => module.createLocalPhotoPreview(file)).catch(() => null);
    if (!preview) { setPhotoStatus('Could not open this image. Choose the residue manually.'); return; }
    setPhotoPreview(current => { if (current) URL.revokeObjectURL(current); return preview; });
    setPhotoStatus('Local preview only. This demo does not classify or upload photos; confirm the residue manually.');
  };

  const speakResult = () => {
    const item = result?.ranked[0];
    if (!item) return;
    const title = pathways.find(pathway => pathway.id === item.pathwayId)?.name ?? item.pathwayId;
    const summary = `${title}. Estimated value ${formatRupees(item.estimatedValueInr.min)} to ${formatRupees(item.estimatedValueInr.max)}. Circularity score ${item.circularityScore}.`;
    if (!speakText(summary, i18n.language)) setError('Read-aloud is not available in this browser.');
  };

  const selectPathway = (pathwayId: string) => { setSelectedPathway(pathwayId); setStep(3); };
  const toggleComparison = (pathwayId: string) => setComparePathwayIds(current => current.includes(pathwayId) ? current.filter(id => id !== pathwayId) : current.length < 3 ? [...current, pathwayId] : current);
  const exportActionPlan = () => {
    const recommendation = result?.ranked.find(item => item.pathwayId === selectedPathway);
    if (!result || !recommendation) { setError('Choose a ranked pathway before exporting the action plan.'); return; }
    void exportPlan({
      crop: crop.name_en,
      residue: result.residue?.name_en ?? input.residueId,
      location: input.location,
      pathway: outputPathway.name,
      quantityTonnes: quantityKg / 1000,
      moisturePct: input.moisturePct,
      circularityScore: recommendation.circularityScore,
      suitabilityPct: recommendation.suitabilityPct,
      valueMinInr: recommendation.estimatedValueInr.min,
      valueMaxInr: recommendation.estimatedValueInr.max,
      co2eAvoidedMinT: recommendation.co2eAvoidedT.min,
      co2eAvoidedMaxT: recommendation.co2eAvoidedT.max,
      nextSteps: recommendation.nextSteps,
      warnings: recommendation.warnings,
    }, 'agricycle-action-plan.pdf');
  };
  const stepLabel = (index: number) => i18n.language === 'hi' ? (t('advisor.steps', { returnObjects: true }) as string[])[index] : steps[index];
  return <div className={`page advisor-page ${lowLiteracy ? 'low-literacy' : ''}`}>
    <PageIntro eyebrow="AI decision support" title={t('advisor.title')} lede={t('advisor.lede')} />
    <section className="section advisor-section">
      <div className="wizard-steps" role="list" aria-label="Advisor steps">{steps.map((_, index) => <div key={index} className={index === step ? 'wizard-step active' : index < step ? 'wizard-step complete' : 'wizard-step'} aria-current={index === step ? 'step' : undefined}><span>{index < step ? <Check size={13} /> : <i aria-hidden="true" />}</span><b>{stepLabel(index)}</b></div>)}</div>
      <div className="button-row advisor-tools"><button className="choice" type="button" aria-pressed={lowLiteracy} onClick={toggleLowLiteracy}><Sparkles size={14} /> {lowLiteracy ? 'Standard view' : 'Large icon view'}</button>{step >= 2 && result?.ranked.length ? <button className="choice" type="button" onClick={speakResult}><Mic2 size={14} /> Read recommendation</button> : null}</div>
      {step === 0 && <form className="advisor-input-grid" onSubmit={handleSubmit(analyze)} noValidate>
        <div className="advisor-form">
          <label className="form-field"><span>{t('advisor.crop')}</span><input list="crop-options" value={cropName} onChange={event => { const value = event.target.value; setCropName(value); const match = crops.find(item => item.name_en === value || item.name_hi === value); if (match) { setValue('cropId', match.id); setValue('residueId', match.residues[0] ?? ''); update({ cropId: match.id, residueId: match.residues[0] ?? '' }); } }} aria-label={t('advisor.crop')} /><datalist id="crop-options">{crops.map(item => <option key={item.id} value={i18n.language === 'hi' ? item.name_hi : item.name_en} />)}</datalist>{errors.cropId && <small className="error-text">{errors.cropId.message}</small>}</label>
          <label className="form-field"><span>{t('advisor.residue')}</span><select {...register('residueId', { onChange: event => update({ residueId: event.target.value }) })}>{cropResidues.map(item => <option key={item.id} value={item.id}>{i18n.language === 'hi' ? item.name_hi : item.name_en}</option>)}</select>{errors.residueId && <small className="error-text">{errors.residueId.message}</small>}</label>
          <div className="location-row"><label className="form-field"><span>{t('advisor.location')}</span><input autoComplete="address-level2" placeholder="e.g. Ludhiana, Punjab" {...register('location', { onChange: event => update({ location: event.target.value }) })} />{errors.location && <small className="error-text">{errors.location.message}</small>}<small className="field-help">Location is recorded for your plan. This demo has no verified live processor or market directory; confirm distance, capacity and price locally.</small></label><button className="choice" type="button" onClick={useCurrentLocation}>{t('advisor.geolocate')}</button></div>
          <div className="grid-2"><label className="form-field"><span>{t('advisor.quantity')}</span><input type="number" min="0.1" step="any" {...register('quantity', { valueAsNumber: true })} />{errors.quantity && <small className="error-text">{errors.quantity.message}</small>}</label><label className="form-field"><span>{t('advisor.unit')}</span><select {...register('unit')}>{units.map(unit => <option key={unit}>{unit}</option>)}</select></label></div>
          <label className="form-field"><span>{t('advisor.moisture')}: <b>{input.moisturePct}%</b></span><input type="range" min="0" max="100" step="1" value={input.moisturePct} onChange={event => { const moisturePct = Number(event.target.value); update({ moisturePct }); setValue('moisturePct', moisturePct); }} /><small className="field-help">Dry / semi-dry / wet conditions change which pathways are practical.</small></label>
          <div className="grid-2"><label className="form-field"><span>{t('advisor.distance')} (km)</span><input type="number" min="0" max="500" {...register('distanceKm', { valueAsNumber: true, onChange: event => update({ distanceKm: Number(event.target.value) }) })} /><small className="field-help">Enter a distance you have checked. The ranking uses this value; it does not discover a real processor.</small></label><label className="form-field"><span>{t('advisor.sowing')}</span><input type="number" min="0" max="365" {...register('daysToNextSowing', { valueAsNumber: true, onChange: event => update({ daysToNextSowing: Number(event.target.value) }) })} /></label></div>
          <label className="check-line"><input type="checkbox" {...register('processorsAvailable', { onChange: event => update({ processorsAvailable: event.target.checked }) })} /> {t('advisor.processor')} <small>(confirm this yourself; demo listings are not verified)</small></label>
          <label className="form-field photo-drop" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); void handlePhoto(event.dataTransfer.files[0]); }}><span>{t('advisor.photo')}</span><input type="file" accept="image/*" onChange={event => void handlePhoto(event.target.files?.[0])} /><small className="field-help">{t('advisor.photoHint')} {photoStatus}</small>{photoPreview && <img className="photo-preview" src={photoPreview} alt="Local residue preview; not uploaded or classified" />}</label>
          <div className="form-field"><span>{t('advisor.preset')}</span><div className="choice-row">{(['income','effort','climate'] as const).map(preset => <button className="choice" key={preset} type="button" aria-pressed={input.preset === preset} onClick={() => update({ preset })}>{t(`advisor.${preset}`)}</button>)}</div></div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button" type="submit" disabled={busy}>{t('actions.analyze')} <ArrowRight size={15} /></button>
        </div>
        <aside className="alchemy-panel"><div className="alchemy-heading"><span className="eyebrow">Residue alchemy</span><h2>{crop.name_en} residue</h2><p>Pathway forms are procedural previews, not product specifications.</p></div><ResidueAlchemy pathwayId={result?.ranked[0]?.pathwayId ?? 'compost'} /><span className="tag">{cropResidues.length} residue profiles</span></aside>
      </form>}
      {step === 1 && <div className="analysis-state" role="status"><div className="analysis-mark"><Sparkles size={24} /></div><p className="eyebrow">ANALYSIS / KNOWLEDGE BASE</p><h2>Characterizing {residues.find(item => item.id === input.residueId)?.name_en}</h2><p>Comparing moisture, batch size, processing requirements, time and indicative value.</p><div className="skeleton analysis-skeleton" />{busy && <span className="mono muted">Working locally and checking API availability</span>}{error && <p role="alert" className="error-message">{error}</p>}</div>}
      {step === 2 && result && <div className="recommendation-layout">
        <aside className="what-if-panel"><p className="eyebrow">WHAT IF?</p><h2>Adjust the conditions</h2><label className="form-field">Quantity: {input.quantity} {input.unit}<input type="range" min="1" max="50" value={input.quantity} onChange={event => update({ quantity: Number(event.target.value) })} /></label><label className="form-field">Moisture: {input.moisturePct}%<input type="range" min="0" max="100" value={input.moisturePct} onChange={event => update({ moisturePct: Number(event.target.value) })} /></label><label className="form-field">Processor distance: {input.distanceKm} km<input type="range" min="0" max="100" value={input.distanceKm} onChange={event => update({ distanceKm: Number(event.target.value) })} /></label><div className="form-field"><span>Scoring preset</span><div className="choice-row">{(['income','effort','climate'] as const).map(preset => <button className="choice" key={preset} aria-pressed={input.preset === preset} onClick={() => update({ preset })}>{t(`advisor.${preset}`)}</button>)}</div></div><div className="profile-list"><h3>Derived properties</h3><p>Moisture class <b>{result.profile?.moistureClass}</b></p><p>C:N class <b>{result.profile?.cnClass}</b></p><p>Lignin <b>{result.profile?.ligninClass}</b></p><p>Calorific band <b>{result.profile?.calorificBand}</b></p><p>Bulk density <b>{result.profile?.bulkDensityBand}</b></p><p>Silica flag <b>{result.profile?.silicaFlag ? 'Present' : 'Not flagged'}</b></p></div><button className="button secondary" onClick={() => setStep(0)}><ArrowLeft size={14} /> Edit farmer input</button></aside>
        <div className="ranked-list"><div className="section-heading"><div><p className="eyebrow">{t('advisor.ranked')}</p><h2>{result.ranked.length} practical pathway{result.ranked.length === 1 ? '' : 's'}</h2></div><span className="tag">TOPSIS · {input.preset}</span></div><p className="map-notice" role="note">Planning estimate only: this prototype uses seeded pathway assumptions and has no verified live processor, local price, policy or market data. Your location is saved with the plan; ranking uses the processor distance and availability you enter. Confirm details locally before acting.</p>{result.message && <p className="error-message">{result.message}</p>}<p className="field-help">Compare up to three options before choosing a pathway.</p><AnimatePresence mode="popLayout">{result.ranked.map((item, index) => <motion.div key={item.pathwayId} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}><PathwayCard item={item} index={index} comparing={comparePathwayIds.includes(item.pathwayId)} compareDisabled={comparePathwayIds.length >= 3 && !comparePathwayIds.includes(item.pathwayId)} onCompare={() => toggleComparison(item.pathwayId)} onSelect={() => selectPathway(item.pathwayId)} /></motion.div>)}</AnimatePresence><PathwayComparison ranked={result.ranked} selectedIds={comparePathwayIds} onRemove={toggleComparison} /><details className="filtered-options"><summary>{t('advisor.filtered')} ({result.filtered.length})</summary>{result.filtered.map(item => <p key={item.pathwayId}><b>{pathways.find(pathway => pathway.id === item.pathwayId)?.name}</b> {item.reason}</p>)}</details></div>
      </div>}
      {step === 3 && result && <div className="impact-view"><div className="button-row"><button className="button secondary" onClick={() => setStep(2)}><ArrowLeft size={14} /> Back to recommendations</button><button className="button secondary" onClick={() => setStep(0)}><ArrowLeft size={14} /> Change farmer details</button><button className="button secondary" onClick={() => { const id = `${input.residueId}-${selectedPathway}`; savePlan({ id, title: `${crop.name_en} / ${outputPathway.name}`, residueId: input.residueId, pathwayId: selectedPathway, quantityKg, savedAt: new Date().toISOString() }); }}><Check size={15} /> {t('actions.save')}</button><button className="button secondary" onClick={exportActionPlan}><Download size={15} /> {t('actions.export')}</button></div>
        <article className="action-plan surface"><p className="eyebrow">AGRICYCLE / ACTION PLAN · INDICATIVE</p><h2>{crop.name_en} residue → {outputPathway.name}</h2><p>{result.residue?.name_en} · {input.location} · {(quantityKg / 1000).toFixed(2)} tonnes · {input.moisturePct}% moisture</p><div className="grid-3"><div><CircularityGauge score={result.ranked.find(item => item.pathwayId === selectedPathway)?.circularityScore ?? 0} label="Circularity score" /><span className="metric-label">Circularity score</span></div><div><span className="metric-value">{formatRupees(result.ranked.find(item => item.pathwayId === selectedPathway)?.estimatedValueInr.min ?? 0)}- {formatRupees(result.ranked.find(item => item.pathwayId === selectedPathway)?.estimatedValueInr.max ?? 0)}</span><span className="metric-label">Indicative value range</span></div><div><span className="metric-value">{result.ranked.find(item => item.pathwayId === selectedPathway)?.co2eAvoidedT.max ?? 0} t</span><span className="metric-label">Potential CO₂e avoided</span></div></div><ul>{outputPathway.next_steps.map(item => <li key={item}>{item}</li>)}</ul><p className="field-help">{t('advisor.warning')}</p></article>
        <BurnVsUse residueId={input.residueId} pathwayId={selectedPathway} quantityTonnes={quantityKg / 1000} />
      </div>}
    </section>
  </div>;
}
