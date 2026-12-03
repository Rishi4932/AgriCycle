import fixtures from '../../data/generated/parity-fixtures.json';
import { recommend } from '../src/index';

const rankings = fixtures.map(fixture => recommend(fixture).ranked.map(item => item.pathwayId));
process.stdout.write(`${JSON.stringify(rankings)}\n`);