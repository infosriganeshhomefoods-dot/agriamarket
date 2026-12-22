import { z } from 'zod';

export const insuranceDraftSchema = z.object({
  crop: z.string().trim().min(2).max(50),
  season: z.enum(['kharif', 'rabi', 'annual']),
  year: z.number().int().min(2020).max(2100),
  surveyNumber: z.string().trim().min(1).max(60),
  areaAcres: z.number().positive(),
  village: z.string().trim().min(2).max(80),
  sowingDate: z.string().refine((val) => !Number.isNaN(new Date(val).getTime()), 'Invalid sowingDate')
});
