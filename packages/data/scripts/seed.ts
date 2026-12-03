import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CropSchema, PathwaySchema, ProcessorSchema, ResidueSchema } from '../src/schemas';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const regions = ['Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Bihar', 'Karnataka'];
const cropRows = [
  ['rice', 'Rice (paddy)', 'धान', 'kharif', ['rice-straw', 'rice-husk', 'rice-bran', 'rice-stubble']],
  ['wheat', 'Wheat', 'गेहूँ', 'rabi', ['wheat-straw', 'wheat-chaff', 'wheat-bran', 'wheat-stubble']],
  ['maize', 'Maize', 'मक्का', 'kharif', ['maize-stalk', 'maize-cob', 'maize-leaves', 'maize-stover']],
  ['sugarcane', 'Sugarcane', 'गन्ना', 'annual', ['sugarcane-trash', 'bagasse', 'sugarcane-leaves']],
  ['cotton', 'Cotton', 'कपास', 'kharif', ['cotton-stalk', 'cotton-bolls', 'cottonseed-hull']],
  ['mustard', 'Mustard', 'सरसों', 'rabi', ['mustard-stalk', 'mustard-husk', 'mustard-pods']],
  ['soybean', 'Soybean', 'सोयाबीन', 'kharif', ['soybean-straw', 'soybean-pods']],
  ['groundnut', 'Groundnut', 'मूंगफली', 'kharif', ['groundnut-shell', 'groundnut-haulm']],
  ['arhar', 'Pigeon pea', 'अरहर', 'kharif', ['arhar-stalk', 'arhar-pod-shell']],
  ['gram', 'Chickpea', 'चना', 'rabi', ['gram-stalk', 'gram-husk']],
  ['jute', 'Jute', 'जूट', 'kharif', ['jute-stick', 'jute-residue']],
  ['bajra', 'Pearl millet', 'बाजरा', 'kharif', ['bajra-stalk', 'bajra-husk']],
  ['jowar', 'Sorghum', 'ज्वार', 'kharif', ['jowar-stalk', 'jowar-panicle']],
  ['coconut', 'Coconut', 'नारियल', 'annual', ['coconut-husk', 'coconut-shell']],
  ['banana', 'Banana', 'केला', 'annual', ['banana-pseudostem', 'banana-leaves']],
  ['potato', 'Potato', 'आलू', 'rabi', ['potato-haulm', 'potato-peel']],
] as const;

const crops = cropRows.map(([id, name_en, name_hi, season, residues], index) => ({
  id, name_en, name_hi, season, regions: [regions[index % regions.length], regions[(index + 2) % regions.length]], residues: [...residues],
  source: 'Indicative planning default; verify locally', confidence: 0.55,
}));

const residueRows = [
  ['rice-straw','rice','Rice straw',24,58,0.42,true], ['rice-husk','rice','Rice husk',10,14,0.62,true],
  ['wheat-straw','wheat','Wheat straw',30,45,0.35,false], ['wheat-chaff','wheat','Wheat chaff',20,35,0.28,false],
  ['maize-stalk','maize','Maize stalk',35,60,0.18,false], ['maize-cob','maize','Maize cob',12,25,0.16,false],
  ['sugarcane-trash','sugarcane','Sugarcane trash',45,70,0.12,false], ['bagasse','sugarcane','Bagasse',45,55,0.09,false],
  ['cotton-stalk','cotton','Cotton stalk',25,40,0.08,false], ['mustard-stalk','mustard','Mustard stalk',25,35,0.07,false],
  ['soybean-straw','soybean','Soybean straw',25,40,0.12,false], ['groundnut-shell','groundnut','Groundnut shell',8,12,0.06,false],
  ['arhar-stalk','arhar','Arhar stalk',25,35,0.08,false], ['gram-stalk','gram','Gram stalk',25,35,0.07,false],
  ['jute-stick','jute','Jute stick',20,30,0.12,false], ['bajra-stalk','bajra','Bajra stalk',20,35,0.2,false],
  ['jowar-stalk','jowar','Jowar stalk',20,35,0.18,false], ['coconut-husk','coconut','Coconut husk',10,15,0.1,false],
  ['coconut-shell','coconut','Coconut shell',10,15,0.08,false], ['banana-pseudostem','banana','Banana pseudostem',60,80,0.13,false],
  ['potato-haulm','potato','Potato haulm',25,45,0.1,false], ['sugarcane-leaves','sugarcane','Sugarcane leaves',40,65,0.12,false],
  ['maize-leaves','maize','Maize leaves',30,50,0.14,false], ['cotton-bolls','cotton','Cotton sticks and bolls',20,35,0.1,false],
  ['soybean-pods','soybean','Soybean pods',10,18,0.09,false], ['mustard-husk','mustard','Mustard husk',12,20,0.07,false],
  ['rice-bran','rice','Rice bran',10,14,0.08,false], ['rice-stubble','rice','Rice stubble',20,35,0.16,true],
  ['wheat-bran','wheat','Wheat bran',10,14,0.09,false], ['wheat-stubble','wheat','Wheat stubble',18,30,0.12,false],
  ['maize-stover','maize','Maize stover',28,48,0.18,false], ['cottonseed-hull','cotton','Cottonseed hull',8,12,0.05,false],
  ['mustard-pods','mustard','Mustard pods',10,18,0.06,false], ['groundnut-haulm','groundnut','Groundnut haulm',20,35,0.12,false],
  ['arhar-pod-shell','arhar','Arhar pod shells',10,18,0.05,false], ['gram-husk','gram','Gram husk',10,18,0.06,false],
  ['jute-residue','jute','Jute leaf residue',25,40,0.1,false], ['bajra-husk','bajra','Bajra husk',10,18,0.07,false],
  ['jowar-panicle','jowar','Jowar panicle',12,22,0.09,false], ['banana-leaves','banana','Banana leaves',55,75,0.14,false],
  ['potato-peel','potato','Potato peel',65,80,0.08,false],
] as const;
const residues = residueRows.map(([id,cropId,name_en,minMoist,maxMoist,rpr,silica], i) => ({
  id, cropId, name_en, name_hi: name_en, residue_to_product_ratio: [Number((rpr * 0.85).toFixed(2)), Number((rpr * 1.15).toFixed(2))],
  moisture_pct_range: [minMoist,maxMoist], cn_ratio: 25 + (i * 7) % 80,
  lignin_class: (['low','medium','high'] as const)[i % 3], cellulose_class: (['medium','high','low'] as const)[i % 3],
  calorific_mj_kg_range: [11 + (i % 5), 14 + (i % 7)], bulk_density_kg_m3: 45 + (i * 13) % 145,
  silica_flag: silica, ash_pct: 4 + (i * 3) % 16, safeFeed: !silica && i % 4 !== 0,
  seasonality_days_window: 45 + (i * 11) % 100, burn_emission_factors: { co2e_kg_per_tonne: 1150 + (i * 37) % 500 },
  source: 'Indicative planning default; verify locally', confidence: 0.55, notes: 'Synthetic knowledge-base profile; confirm with local agronomy guidance.',
}));

const pathwayRows = [
  ['compost','Compost','Soil amendment','leaf',40,80,250,800,850,1,30,2,false],
  ['vermicompost','Vermicompost','Nutrient-rich compost','leaf',35,70,450,1100,900,2,45,3,false],
  ['biochar','Biochar','Soil carbon amendment','diamond',20,500,2500,6000,400,4,14,3,true],
  ['biogas','Biogas','Renewable gas and digestate','circle',75,1000,1000,3000,300,5,30,4,true],
  ['pellets','Briquettes & pellets','Solid biofuel','layers',15,800,1800,4200,650,4,10,3,true],
  ['mulching','In-situ mulching','Soil cover','waves',65,0,0,100,700,1,14,1,false],
  ['mushrooms','Mushroom substrate','Edible mushrooms','circle-dot',65,500,1200,3800,850,3,35,4,false],
  ['fodder','Animal fodder','Livestock feed','diamond',18,100,500,1400,1000,1,7,2,false],
  ['packaging','Packaging & board material','Fiberboard and biomaterials','layers',18,1000,2200,5200,750,5,60,4,true],
  ['processor-sale','Local processor sale','Marketable biomass feedstock','arrow-up-right',20,400,700,2500,900,2,7,1,true],
] as const;
const pathways = pathwayRows.map(([id,name,product,icon,max_moisture,min_quantity_kg,min,max,emissionFactor,capex,days,labour,needs_processor]) => ({
  id, name, product, icon,
  requirements: { max_moisture, min_quantity_kg, needs_equipment: capex >= 3, needs_processor },
  suitability_rules: [`Moisture at or below ${max_moisture}%`, `Minimum batch ${min_quantity_kg} kg`],
  value_inr_per_tonne: { min, max }, co2e_emission_factor_kg_per_tonne: emissionFactor,
  co2e_avoided_per_tonne: {
    min: Math.max(0, 1300 - emissionFactor * 1.1), max: Math.max(0, 1300 - emissionFactor * 0.9),
  },
  capex_level: capex, time_to_product_days: days, labour_level: labour,
  warnings: id === 'fodder' ? ['Only feed residues confirmed safe by a local livestock adviser.'] : [],
  next_steps: [`Check local ${name.toLowerCase()} requirements`, 'Confirm moisture and transport costs before acting'],
  source: 'Indicative planning default; verify locally', confidence: 0.5,
}));

const processorTypes = ['biochar unit','biogas plant','pellet maker','compost unit','FPO','biomass aggregator'];
const processors = Array.from({ length: 48 }, (_, i) => {
  const state = regions[i % regions.length];
  const latitudes = [31.1,29.0,26.8,23.5,19.7,27.0,25.6,15.3];
  const longitudes = [75.3,76.1,80.9,78.6,75.7,74.2,85.1,75.7];
  const pathway = pathways[i % pathways.length]!;
  return {
    id: `demo-processor-${String(i + 1).padStart(2,'0')}`, name: `${state} ${processorTypes[i % processorTypes.length]} ${Math.floor(i / 8) + 1}`,
    type: processorTypes[i % processorTypes.length]!, pathways: [pathway.id],
    lat: Number((latitudes[i % 8]! + ((i * 17) % 30) / 100).toFixed(4)), lng: Number((longitudes[i % 8]! + ((i * 13) % 35) / 100).toFixed(4)),
    accepted_residues: residues.filter((_, n) => n % 9 === i % 9).map(row => row.id),
    capacity_t_per_month: 20 + (i * 17) % 180, price_inr_per_tonne: 500 + (i * 113) % 5000,
    contact_demo: 'Demo contact only; no real contact details', source: 'Synthetic demo data', confidence: 0.2,
  };
});

const states = ['Punjab','Haryana','Uttar Pradesh','Madhya Pradesh','Maharashtra','Rajasthan','Bihar','Karnataka'];
const practices = ['burn','dispose','in-situ','sell'];
const dataset = Array.from({ length: 400 }, (_, i) => {
  const residue = residues[(i * 7 + 3) % residues.length]!;
  const crop = crops.find(item => item.id === residue.cropId)!;
  const pathway = pathways[(i * 5 + 2) % pathways.length]!;
  const quantity_t = 0.2 + ((i * 37) % 240) / 10;
  return {
    farm_id: `SYN-${String(i + 1).padStart(4,'0')}`, state: states[i % states.length]!, district: `${states[i % states.length]} district ${(i % 5) + 1}`,
    crop: crop.name_en, residue: residue.name_en, quantity_t: Number(quantity_t.toFixed(1)),
    moisture_class: i % 3 === 0 ? 'wet' : i % 3 === 1 ? 'semi-dry' : 'dry', distance_to_processor_km: (i * 11) % 80,
    current_practice: practices[i % practices.length]!, chosen_pathway: pathway.name,
    income_inr: Math.round(quantity_t * (pathway.value_inr_per_tonne.min + pathway.value_inr_per_tonne.max) / 2),
    co2e_avoided_t: Number((quantity_t * (pathway.co2e_avoided_per_tonne.min + pathway.co2e_avoided_per_tonne.max) / 2000).toFixed(2)),
    source: 'Synthetic seeded demonstration record', confidence: 0.2,
  };
});
const parityFixtures = residues.slice(0, 10).map((residue, i) => ({
  residueId: residue.id, quantityKg: 5000 + i * 350, moisturePct: [12, 20, 32, 42, 55][i % 5]!,
  distanceKm: 8 + (i * 7) % 42, processorsAvailable: i % 3 !== 0,
  preset: (['income', 'effort', 'climate'] as const)[i % 3]!,
}));
const summary = {
  records: dataset.length,
  totalQuantityTonnes: Number(dataset.reduce((sum, item) => sum + item.quantity_t, 0).toFixed(1)),
  burnPercentage: Math.round(dataset.filter(item => item.current_practice === 'burn').length / dataset.length * 100),
  regionCount: new Set(dataset.map(item => item.state)).size,
  source: 'Computed summary of synthetic seeded demonstration records', confidence: 0.2,
};

const output = async (name: string, rows: unknown) => {
  const path = resolve(root, 'generated', name);
  await mkdir(dirname(path), { recursive: true });
  const contents = `${JSON.stringify(rows, null, 2)}\n`;
  try {
    if (await readFile(path, 'utf8') === contents) return;
  } catch {
    // The generated file does not exist yet.
  }
  const temporaryPath = `${path}.${process.pid}.tmp`;
  await writeFile(temporaryPath, contents, 'utf8');
  await rename(temporaryPath, path);
};

CropSchema.array().parse(crops);
ResidueSchema.array().parse(residues);
PathwaySchema.array().parse(pathways);
ProcessorSchema.array().parse(processors);
if (dataset.length !== 400) throw new Error('Synthetic dataset must contain 400 records.');
if (residues.length < 40) throw new Error('The residue catalog must contain at least 40 profiles.');
await Promise.all([
  output('crops.json', crops), output('residues.json', residues), output('pathways.json', pathways),
  output('processors.json', processors), output('dataset.json', dataset),
  output('parity-fixtures.json', parityFixtures),
  output('summary.json', summary),
]);
console.log(`Validated ${crops.length} crops, ${residues.length} residues, ${pathways.length} pathways, ${processors.length} demo processors and ${dataset.length} synthetic records.`);