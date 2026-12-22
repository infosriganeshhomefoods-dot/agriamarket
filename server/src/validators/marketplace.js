import { z } from 'zod';

const geoPointSchema = z
  .object({
    type: z.literal('Point').default('Point'),
    coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
  })
  .optional();

export const createListingSchema = z.object({
  crop: z.string().trim().min(2).max(50),
  variety: z.string().trim().max(50).optional(),
  quantity: z.number().positive(),
  expectedPrice: z.number().positive().optional(),
  harvestDate: z.string().optional(),
  location: geoPointSchema
});

export const updateListingSchema = createListingSchema.partial().extend({
  status: z.enum(['open', 'reserved', 'sold', 'closed']).optional()
});

export const createBuyerSchema = z.object({
  company: z.string().trim().min(2).max(120),
  licenceRef: z.string().trim().max(80).optional(),
  gstin: z.string().trim().max(20).optional(),
  contactName: z.string().trim().max(80).optional(),
  location: geoPointSchema,
  cropsWanted: z.array(z.string().trim().min(1)).default([])
});

export const verifyBuyerSchema = z
  .object({
    decision: z.enum(['approve', 'reject']),
    reason: z.string().trim().max(300).optional()
  })
  .refine((d) => d.decision !== 'reject' || (d.reason && d.reason.length >= 2), {
    message: 'Reason is required on reject'
  });

export const createRequirementSchema = z.object({
  crop: z.string().trim().min(2).max(50),
  quantity: z.number().positive(),
  price: z.number().positive(),
  qualityNotes: z.string().trim().max(300).optional(),
  validTill: z.string().refine((val) => {
    const d = new Date(val);
    return !Number.isNaN(d.getTime()) && d > new Date();
  }, 'validTill must be a future date')
});

export const createOfferSchema = z.object({
  listingId: z.string().min(1),
  requirementId: z.string().optional(),
  price: z.number().positive(),
  quantity: z.number().positive()
});

export const respondOfferSchema = z
  .object({
    action: z.enum(['accept', 'reject', 'counter']),
    price: z.number().positive().optional()
  })
  .refine((d) => d.action !== 'counter' || typeof d.price === 'number', {
    message: 'Counter price is required'
  });

export const offerProgressSchema = z.object({
  delivery: z.enum(['pending', 'delivered']).optional(),
  payment: z.enum(['pending', 'paid']).optional()
});

export const createReportSchema = z.object({
  offerId: z.string().min(1),
  reason: z.string().trim().min(3).max(500)
});

export const profitOptionSchema = z.object({
  label: z.string().trim().min(1).max(80),
  price: z.number().min(0),
  commissionPct: z.number().min(0).max(100).default(0),
  fees: z.number().min(0).default(0),
  transport: z.number().min(0).default(0),
  packing: z.number().min(0).default(0),
  storage: z.number().min(0).default(0)
});

export const profitCompareSchema = z.object({
  qty: z.number().positive(),
  cultivationCost: z.number().min(0).default(0),
  options: z.array(profitOptionSchema).min(2)
});
