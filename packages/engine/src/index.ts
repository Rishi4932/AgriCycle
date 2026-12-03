import { knowledgeBase, type Pathway, type Residue } from '@agricycle/data/knowledge';

export type Preset = 'income' | 'effort' | 'climate';
export type Criteria = 'suitability' | 'value' | 'climate' | 'effort' | 'time' | 'logistics' | 'safety';

export type RecommendationInput = {
	residueId: string;
	location?: string;
	quantityKg: number;
	moisturePct: number;
	distanceKm: number;
	processorsAvailable?: boolean;
	daysToNextSowing?: number;
	preset?: Preset;
	photoHint?: string;
};

export type RankedPathway = {
	pathwayId: string;
	score: number;
	suitabilityPct: number;
	circularityScore: number;
	contributions: Record<Criteria, number>;
	estimatedValueInr: { min: number; max: number };
	co2eAvoidedT: { min: number; max: number };
	warnings: string[];
	nextSteps: string[];
	explanations: string[];
};

export type RecommendationResult = {
	residue: Residue | null;
	profile: {
		moistureClass: 'dry' | 'semi-dry' | 'wet';
		cnClass: 'low' | 'balanced' | 'high';
		ligninClass: string;
		calorificBand: string;
		bulkDensityBand: string;
		silicaFlag: boolean;
		quantityTonnes: number;
		confidence: Record<string, number>;
	} | null;
	ranked: RankedPathway[];
	filtered: { pathwayId: string; reason: string }[];
	message?: string;
};

const MAX_PROCESSOR_DISTANCE_KM = 50;
const PRESETS: Record<Preset, Record<Criteria, number>> = {
	income: { suitability: 0.22, value: 0.3, climate: 0.13, effort: 0.08, time: 0.08, logistics: 0.12, safety: 0.07 },
	effort: { suitability: 0.22, value: 0.1, climate: 0.1, effort: 0.24, time: 0.16, logistics: 0.12, safety: 0.06 },
	climate: { suitability: 0.2, value: 0.12, climate: 0.32, effort: 0.08, time: 0.08, logistics: 0.1, safety: 0.1 },
};

type Candidate = { pathway: Pathway; values: Record<Criteria, number> };

function avoidedEmissionRange(residue: Residue, pathway: Pathway) {
	const burnFactor = residue.burn_emission_factors.co2e_kg_per_tonne;
	const pathwayFactor = pathway.co2e_emission_factor_kg_per_tonne;
	return {
		min: Math.max(0, burnFactor - pathwayFactor * 1.1),
		max: Math.max(0, burnFactor - pathwayFactor * 0.9),
	};
}

function bounded(value: number, low: number, high: number): number {
	return Math.max(low, Math.min(high, Number.isFinite(value) ? value : low));
}

function characterize(residue: Residue, input: RecommendationInput): NonNullable<RecommendationResult['profile']> {
	const moisture = bounded(input.moisturePct, 0, 100);
	const cnRatio = residue.cn_ratio;
	const calorific = residue.calorific_mj_kg_range;
	return {
		moistureClass: moisture < 20 ? 'dry' : moisture < 45 ? 'semi-dry' : 'wet',
		cnClass: cnRatio < 20 ? 'low' : cnRatio <= 40 ? 'balanced' : 'high',
		ligninClass: residue.lignin_class,
		calorificBand: `${calorific[0]}-${calorific[1]} MJ/kg`,
		bulkDensityBand: residue.bulk_density_kg_m3 < 80 ? 'low' : residue.bulk_density_kg_m3 < 140 ? 'medium' : 'high',
		silicaFlag: residue.silica_flag,
		quantityTonnes: bounded(input.quantityKg, 0, Number.MAX_SAFE_INTEGER) / 1000,
		confidence: { knowledgeBase: residue.confidence, userInput: 0.9, photoHint: input.photoHint ? 0.2 : 0 },
	};
}

function hardFilter(pathway: Pathway, residue: Residue, input: RecommendationInput): string | undefined {
	if (!Number.isFinite(input.quantityKg) || input.quantityKg <= 0) return 'Enter a quantity above zero to compare pathways.';
	if (input.quantityKg < pathway.requirements.min_quantity_kg) return `Needs at least ${pathway.requirements.min_quantity_kg} kg for a practical batch.`;
	if (input.moisturePct > pathway.requirements.max_moisture) return `Moisture is above this pathway\'s ${pathway.requirements.max_moisture}% planning limit.`;
	if (pathway.id === 'fodder' && !residue.safeFeed) return 'This residue is not marked safe for feed; confirm with a livestock adviser.';
	if (pathway.requirements.needs_processor && input.processorsAvailable === false) return 'This route needs a nearby processor, but none is available.';
	if (pathway.requirements.needs_processor && input.distanceKm > MAX_PROCESSOR_DISTANCE_KM) return `No processor is within the ${MAX_PROCESSOR_DISTANCE_KM} km planning radius.`;
	if (input.daysToNextSowing !== undefined && pathway.time_to_product_days > input.daysToNextSowing) return 'The time to product exceeds the days remaining before the next sowing.';
	return undefined;
}

function candidateValues(pathway: Pathway, residue: Residue, input: RecommendationInput): Record<Criteria, number> {
	const midpoint = (minimum: number, maximum: number) => (minimum + maximum) / 2;
	const fit = bounded(0.9 - Math.abs(input.moisturePct - pathway.requirements.max_moisture * 0.55) / 120, 0.25, 1);
	const value = midpoint(pathway.value_inr_per_tonne.min, pathway.value_inr_per_tonne.max);
	const avoided = avoidedEmissionRange(residue, pathway);
	const climate = midpoint(avoided.min, avoided.max);
	const distance = pathway.requirements.needs_processor ? input.distanceKm : 0;
	const safety = pathway.id === 'fodder' && residue.safeFeed ? 0.1 : pathway.id === 'fodder' ? 1 : 0;
	return {
		suitability: fit,
		value: Math.log1p(value),
		climate: climate / 1000,
		effort: 1 - bounded((pathway.capex_level + pathway.labour_level) / 10, 0, 1),
		time: 1 - bounded(pathway.time_to_product_days / 60, 0, 1),
		logistics: 1 - bounded(distance / MAX_PROCESSOR_DISTANCE_KM, 0, 1),
		safety: 1 - safety,
	};
}

function topsis(candidates: Candidate[], preset: Preset): Map<string, { score: number; contributions: Record<Criteria, number> }> {
	const criteria = Object.keys(PRESETS[preset]) as Criteria[];
	const weights = PRESETS[preset];
	const magnitudes = Object.fromEntries(criteria.map(key => [key, Math.sqrt(candidates.reduce((sum, item) => sum + item.values[key] ** 2, 0))])) as Record<Criteria, number>;
	const normalized = candidates.map(item => Object.fromEntries(criteria.map(key => [key, magnitudes[key] === 0 ? 0 : item.values[key] / magnitudes[key] * weights[key]])) as Record<Criteria, number>);
	const best = Object.fromEntries(criteria.map(key => [key, Math.max(...normalized.map(row => row[key]))])) as Record<Criteria, number>;
	const worst = Object.fromEntries(criteria.map(key => [key, Math.min(...normalized.map(row => row[key]))])) as Record<Criteria, number>;
	return new Map(candidates.map((candidate, index) => {
		const row = normalized[index]!;
		const positiveDistance = Math.sqrt(criteria.reduce((sum, key) => sum + (row[key] - best[key]) ** 2, 0));
		const negativeDistance = Math.sqrt(criteria.reduce((sum, key) => sum + (row[key] - worst[key]) ** 2, 0));
		const score = positiveDistance + negativeDistance === 0 ? 1 : negativeDistance / (positiveDistance + negativeDistance);
		const weightedTotal = criteria.reduce((sum, key) => sum + row[key], 0) || 1;
		const contributions = Object.fromEntries(criteria.map(key => [key, Math.round(row[key] / weightedTotal * 100)])) as Record<Criteria, number>;
		return [candidate.pathway.id, { score, contributions }];
	}));
}

export function recommend(input: RecommendationInput): RecommendationResult {
	const residue = knowledgeBase.residues.find(item => item.id === input.residueId) ?? null;
	if (!residue) return { residue: null, profile: null, ranked: [], filtered: [], message: 'No matching residue profile. Choose a known residue or ask a local agriculture expert.' };
	const profile = characterize(residue, input);
	const filtered: RecommendationResult['filtered'] = [];
	const candidates: Candidate[] = [];
	for (const pathway of knowledgeBase.pathways) {
		const reason = hardFilter(pathway, residue, input);
		if (reason) filtered.push({ pathwayId: pathway.id, reason });
		else candidates.push({ pathway, values: candidateValues(pathway, residue, input) });
	}
	if (!candidates.length) return { residue, profile, ranked: [], filtered, message: 'No safe or practical option matched these conditions. Please consult a local agriculture extension officer.' };
	const preset = input.preset ?? 'income';
	const scored = topsis(candidates, preset);
	const quantityTonnes = profile.quantityTonnes;
	const ranked = candidates.map(({ pathway, values }) => {
		const result = scored.get(pathway.id)!;
		const avoided = avoidedEmissionRange(residue, pathway);
		const climateContribution = Math.round(Math.min(100, values.climate * 100));
		const bestCriteria = Object.entries(result.contributions).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([key]) => key);
		const warnings = [...pathway.warnings];
		if (residue.silica_flag && pathway.id === 'fodder') warnings.push('Silica can limit feed use; seek local advice.');
		return {
			pathwayId: pathway.id,
			score: Number(result.score.toFixed(4)),
			suitabilityPct: Math.round(values.suitability * 100),
			circularityScore: Math.round(bounded(35 + result.score * 50 + climateContribution * 0.15, 0, 100)),
			contributions: result.contributions,
			estimatedValueInr: {
				min: Math.max(0, Math.round(quantityTonnes * pathway.value_inr_per_tonne.min)),
				max: Math.max(0, Math.round(quantityTonnes * pathway.value_inr_per_tonne.max)),
			},
			co2eAvoidedT: {
				min: Math.max(0, Number((quantityTonnes * avoided.min / 1000).toFixed(2))),
				max: Math.max(0, Number((quantityTonnes * avoided.max / 1000).toFixed(2))),
			},
			warnings,
			nextSteps: pathway.next_steps,
			explanations: [`Ranked for ${preset} using TOPSIS across seven criteria.`, `Strongest fit signals: ${bestCriteria.join(' and ')}.`],
		} satisfies RankedPathway;
	}).sort((a, b) => b.score - a.score || a.pathwayId.localeCompare(b.pathwayId));
	return { residue, profile, ranked, filtered };
}

export function calculateImpact(input: { quantityTonnes: number; residueId: string; pathwayId: string }) {
	const residue = knowledgeBase.residues.find(item => item.id === input.residueId);
	const pathway = knowledgeBase.pathways.find(item => item.id === input.pathwayId);
	if (!residue || !pathway) throw new Error('Unknown residue or pathway.');
	const quantity = bounded(input.quantityTonnes, 0, Number.MAX_SAFE_INTEGER);
	const value = (rate: number) => Math.max(0, Math.round(quantity * rate));
	const avoided = (rate: number) => Math.max(0, Number((quantity * rate / 1000).toFixed(2)));
	const avoidedRange = avoidedEmissionRange(residue, pathway);
	return {
		valueInr: { min: value(pathway.value_inr_per_tonne.min), max: value(pathway.value_inr_per_tonne.max) },
		co2eAvoidedT: { min: avoided(avoidedRange.min), max: avoided(avoidedRange.max) },
		assumptions: {
			burnFactorKgPerTonne: residue.burn_emission_factors.co2e_kg_per_tonne,
			pathwayFactorKgPerTonne: pathway.co2e_emission_factor_kg_per_tonne,
			source: 'Indicative planning defaults; verify with local data.',
		},
	};
}
export {};