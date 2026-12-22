import { z } from 'zod';

export const storageDecisionSchema = z.object({
  qty: z.number().positive(),
  todayPrice: z.number().positive(),
  laterPrice: z.number().positive(),
  lossPct: z.number().min(0).max(100).default(0),
  days: z.number().int().min(1).max(365),
  storageCost: z.number().min(0).default(0),
  extraTransport: z.number().min(0).default(0)
});

export const adminStorageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(['cold', 'warehouse', 'other']),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  district: z.string().trim().min(2).max(80),
  contact: z.string().trim().min(4).max(60),
  capacity: z.number().min(0).optional(),
  sourceUrl: z.string().trim().min(4).max(300)
});

export const adminGuidanceSchema = z.object({
  harvestSigns: z.object({
    te: z.string().trim().min(2),
    en: z.string().trim().min(2)
  }),
  preservation: z.object({
    te: z.string().trim().min(2),
    en: z.string().trim().min(2)
  }),
  storageTemp: z.string().trim().max(80).optional(),
  moisture: z.string().trim().max(80).optional(),
  source: z.string().trim().min(2).max(200),
  reviewedBy: z.string().trim().max(100).optional(),
  published: z.boolean().default(true)
});
