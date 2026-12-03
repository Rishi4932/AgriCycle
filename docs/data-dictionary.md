# Data Dictionary

## Knowledge base

- `crops.json`: 16 crop records with English/Hindi display names, season, example states and residue IDs.
- `residues.json`: 41 indicative profiles with crop link, residue-to-product ratio, moisture, C:N, lignin/cellulose, calorific band, density, silica, ash, safe-feed flag, season window and burn factor.
- `pathways.json`: 10 reuse pathways, including packaging/board, with moisture/batch filters, processor needs, indicative value, process-emissions factors, effort, time, warnings and next steps.
- `processors.json`: 48 synthetic demo processor/FPO entries across eight regions. Contact values are explicitly not real.
- `dataset.json`: 400 seeded synthetic farm records. Do not use these as observations or training labels for real-world decisions.
- `parity-fixtures.json`: ten shared engine inputs for cross-runtime ranking parity.

The source generator is `packages/data/scripts/seed.ts`, run with `npm run seed`. Zod validates the knowledge arrays before writing generated JSON. The pseudo-random dataset uses a fixed integer-math sequence, so rerunning the generator yields the same rows.

## Record fields

Residue: `id`, `cropId`, `name_en`, `name_hi`, `residue_to_product_ratio`, `moisture_pct_range`, `cn_ratio`, `lignin_class`, `cellulose_class`, `calorific_mj_kg_range`, `bulk_density_kg_m3`, `silica_flag`, `ash_pct`, `safeFeed`, `seasonality_days_window`, `burn_emission_factors.co2e_kg_per_tonne`, `source`, `confidence`, `notes`.

Farm record: `farm_id`, `state`, `district`, `crop`, `residue`, `quantity_t`, `moisture_class`, `distance_to_processor_km`, `current_practice`, `chosen_pathway`, `income_inr`, `co2e_avoided_t`.

## Units and disclosure

Pathway value is INR per tonne of feedstock. Avoided emissions are calculated as `quantity × max(0, residue burn factor − pathway processing factor)`, using kg CO2e per tonne and a ±10% pathway-factor range. Displayed totals convert to tonnes. Scores are relative planning scores, not probabilities or guarantees. Each source/confidence field is explicitly indicative or synthetic and requires local verification.