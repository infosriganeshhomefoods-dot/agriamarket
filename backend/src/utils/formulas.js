function calcProfitOption({
  price,
  qty,
  commissionPct = 0,
  fees = 0,
  transport = 0,
  packing = 0,
  storage = 0,
  cultivationCost = 0,
}) {
  const gross = price * qty;
  const commission = (gross * commissionPct) / 100;
  const netIncome = gross - commission - fees - transport - packing - storage;
  const profit = netIncome - cultivationCost;
  return {
    gross: Number(gross.toFixed(2)),
    commission: Number(commission.toFixed(2)),
    netIncome: Number(netIncome.toFixed(2)),
    profit: Number(profit.toFixed(2)),
  };
}

function calcSupplyIndex(last7DayArrivals, sameSeasonAverage) {
  if (!sameSeasonAverage || sameSeasonAverage <= 0) {
    return { index: null, signal: 'insufficient_history' };
  }
  const index = Number((last7DayArrivals / sameSeasonAverage).toFixed(2));
  const signal = index > 1.2 ? 'high' : index < 0.8 ? 'low' : 'normal';
  return { index, signal };
}

function calcMatchScore({ priceScore, distanceScore, quantityFitScore, historyScore }) {
  const clamp = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
  const p = clamp(priceScore);
  const d = clamp(distanceScore);
  const q = clamp(quantityFitScore);
  const h = clamp(historyScore);
  const total = Number((0.4 * p + 0.3 * d + 0.2 * q + 0.1 * h).toFixed(3));
  return { total, parts: { price: p, distance: d, quantityFit: q, history: h } };
}

function calcStoreGain({ qty, todayPrice, laterPrice, lossPct = 0, storageCost = 0, extraTransport = 0 }) {
  const remainingQty = qty * Math.max(0, 1 - lossPct / 100);
  const storeGain = laterPrice * remainingQty - todayPrice * qty - storageCost - extraTransport;
  return {
    remainingQty: Number(remainingQty.toFixed(2)),
    storeGain: Number(storeGain.toFixed(2)),
    recommendation: storeGain > 0 ? 'store' : 'sell_now',
  };
}

module.exports = {
  calcProfitOption,
  calcSupplyIndex,
  calcMatchScore,
  calcStoreGain,
};
