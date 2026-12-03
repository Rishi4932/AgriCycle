import { z } from 'zod';

export const CropSchema = z.object({
  id: z.string(), name_en: z.string(), name_hi: z.string(), season: z.string(),
  source: z.string(), confidence: z.number(), regions: z.array(z.string()), residues: z.array(z.string()),
});

export const ResidueSchema = z.object({
  id: z.string(), cropId: z.string(), name_en: z.string(), name_hi: z.string(),
  residue_to_product_ratio: z.tuple([z.number(), z.number()]),
  moisture_pct_range: z.tuple([z.number(), z.number()]), cn_ratio: z.number(),
  lignin_class: z.enum(['low', 'medium', 'high']), cellulose_class: z.enum(['low', 'medium', 'high']),
  calorific_mj_kg_range: z.tuple([z.number(), z.number()]), bulk_density_kg_m3: z.number(),
  silica_flag: z.boolean(), ash_pct: z.number(), safeFeed: z.boolean(),
  seasonality_days_window: z.number(), burn_emission_factors: z.object({ co2e_kg_per_tonne: z.number() }),
  source: z.string(), confidence: z.number(), notes: z.string(),
});

export const PathwaySchema = z.object({
  id: z.string(), name: z.string(), product: z.string(), icon: z.string(),
  requirements: z.object({ max_moisture: z.number(), min_quantity_kg: z.number(), needs_equipment: z.boolean(), needs_processor: z.boolean() }),
  suitability_rules: z.array(z.string()), value_inr_per_tonne: z.object({ min: z.number(), max: z.number() }),
  co2e_emission_factor_kg_per_tonne: z.number(),
  co2e_avoided_per_tonne: z.object({ min: z.number(), max: z.number() }), capex_level: z.number(),
  time_to_product_days: z.number(), labour_level: z.number(), warnings: z.array(z.string()),
  next_steps: z.array(z.string()), source: z.string(), confidence: z.number(),
});

export const ProcessorSchema = z.object({
  id: z.string(), name: z.string(), type: z.string(), pathways: z.array(z.string()),
  lat: z.number(), lng: z.number(), accepted_residues: z.array(z.string()),
  capacity_t_per_month: z.number(), price_inr_per_tonne: z.number(), contact_demo: z.string(),
  source: z.string(), confidence: z.number(),
});

export const FarmRecordSchema = z.object({
  farm_id: z.string(), state: z.string(), district: z.string(), crop: z.string(), residue: z.string(),
  quantity_t: z.number(), moisture_class: z.string(), distance_to_processor_km: z.number(),
  current_practice: z.string(), chosen_pathway: z.string(), income_inr: z.number(), co2e_avoided_t: z.number(),
  source: z.string(), confidence: z.number(),
});

export const DatasetSummarySchema = z.object({
  records: z.number(), totalQuantityTonnes: z.number(), burnPercentage: z.number(), regionCount: z.number(),
  source: z.string(), confidence: z.number(),
});

export type Crop = z.infer<typeof CropSchema>;
export type Residue = z.infer<typeof ResidueSchema>;
export type Pathway = z.infer<typeof PathwaySchema>;
export type Processor = z.infer<typeof ProcessorSchema>;
export type FarmRecord = z.infer<typeof FarmRecordSchema>;
export type DatasetSummary = z.infer<typeof DatasetSummarySchema>;