const { z } = require('zod');

const indianPhone = z.string().trim().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phone: indianPhone,
  password: z.string().min(8).max(100),
  role: z.enum(['farmer', 'buyer']),
  language: z.enum(['te', 'en']).optional(),
  district: z.string().trim().max(80).optional(),
  mandal: z.string().trim().max(80).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Consent is required' }) }),
});

const loginSchema = z.object({
  phone: indianPhone,
  password: z.string().min(1),
});

const updateMeSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  language: z.enum(['te', 'en']).optional(),
  district: z.string().trim().max(80).optional(),
  mandal: z.string().trim().max(80).optional(),
});

const deleteMeSchema = z.object({
  password: z.string().min(1),
});

function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const fields = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || 'body';
        fields[key] = issue.message;
      }
      return res.status(400).json({ message: 'Invalid input', fields });
    }
    req.validated = parsed.data;
    return next();
  };
}

module.exports = {
  registerSchema,
  loginSchema,
  updateMeSchema,
  deleteMeSchema,
  validate,
};
