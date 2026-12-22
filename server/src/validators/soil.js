import { z } from 'zod';

const optionalMetric = z.number().min(0).max(100000).optional();

export const soilSaveSchema = z.object({
  testDate: z.string().refine((val) => {
    const d = new Date(val);
    return !Number.isNaN(d.getTime()) && d <= new Date();
  }, 'Test date cannot be in the future'),
  values: z.object({
    n: optionalMetric,
    p: optionalMetric,
    k: optionalMetric,
    s: optionalMetric,
    zn: optionalMetric,
    fe: optionalMetric,
    cu: optionalMetric,
    mn: optionalMetric,
    b: optionalMetric,
    ph: z.number().min(0).max(14).optional(),
    ec: optionalMetric,
    oc: z.number().min(0).max(100).optional()
  }),
  lastFertiliserDate: z.string().optional(),
  irrigationPerWeek: z.number().min(0).max(50).optional()
});

export const analyseSchema = z.object({
  crop: z.string().trim().min(1),
  diagnosisId: z.string().optional(),
  soilReportId: z.string().optional(),
  deviceId: z.string().optional()
});

export const ruleItemSchema = z
  .object({
    parameter: z.string().trim().min(1).max(30),
    low: z.number(),
    high: z.number(),
    unit: z.string().trim().min(1).max(30)
  })
  .refine((r) => r.low <= r.high, { message: 'low must be <= high' });

export const adminRulesSchema = z.object({
  source: z.string().trim().min(2),
  reviewedBy: z.string().trim().min(2).optional(),
  ranges: z.array(ruleItemSchema).min(1)
});
