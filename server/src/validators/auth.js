import { z } from 'zod';

export const phoneSchema = z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number');
export const passwordSchema = z.string().min(8).max(72);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phone: phoneSchema,
  password: passwordSchema,
  role: z.enum(['farmer', 'buyer']),
  consent: z.literal(true, { errorMap: () => ({ message: 'Consent is required' }) }),
  language: z.enum(['te', 'en']).optional(),
  district: z.string().trim().max(80).optional(),
  mandal: z.string().trim().max(80).optional()
});

export const loginSchema = z.object({
  phone: phoneSchema,
  password: passwordSchema
});

export const updateMeSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  language: z.enum(['te', 'en']).optional(),
  district: z.string().trim().max(80).optional(),
  mandal: z.string().trim().max(80).optional()
});

export const deleteMeSchema = z.object({
  password: z.string().min(1)
});
