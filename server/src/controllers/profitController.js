import { profitCompareSchema } from '../validators/marketplace.js';
import { netIncome, profit } from '../utils/formulas.js';

export function compareProfit(req, res) {
  const parsed = profitCompareSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid input',
      fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    });
  }

  const { qty, cultivationCost, options } = parsed.data;
  const results = options.map((opt) => {
    const gross = Number((opt.price * qty).toFixed(2));
    const net = netIncome({ ...opt, qty });
    const netProfit = profit({ ...opt, qty, cultivationCost });
    return {
      label: opt.label,
      price: opt.price,
      qty,
      gross,
      netIncome: net,
      profit: netProfit
    };
  });

  return res.json({
    qty,
    cultivationCost,
    results,
    assumptionNote: 'Comparison uses your entered prices and costs; transport, quality rejection, or late payment can change final income.'
  });
}
