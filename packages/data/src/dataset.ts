import datasetData from '../generated/dataset.json';
import { FarmRecordSchema, type FarmRecord } from './schemas';

export const dataset: FarmRecord[] = FarmRecordSchema.array().parse(datasetData);
export type { FarmRecord } from './schemas';