import cropData from '../generated/crops.json';
import residueData from '../generated/residues.json';
import pathwayData from '../generated/pathways.json';
import processorData from '../generated/processors.json';
import { CropSchema, PathwaySchema, ProcessorSchema, ResidueSchema } from './schemas';

export * from './schemas';
export const crops = CropSchema.array().parse(cropData);
export const residues = ResidueSchema.array().parse(residueData);
export const pathways = PathwaySchema.array().parse(pathwayData);
export const processors = ProcessorSchema.array().parse(processorData);
export const knowledgeBase = { crops, residues, pathways, processors };