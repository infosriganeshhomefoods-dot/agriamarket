import { z } from 'zod';

export const createDeviceSchema = z.object({
  name: z.string().trim().min(2).max(60)
});

export const readingSchema = z.object({
  moisture: z.number().min(0).max(100),
  temp: z.number().min(-10).max(70),
  humidity: z.number().min(0).max(100),
  ph: z.number().min(0).max(14).optional()
});
