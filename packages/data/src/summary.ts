import summaryData from '../generated/summary.json';
import { DatasetSummarySchema } from './schemas';

export const datasetSummary = DatasetSummarySchema.parse(summaryData);