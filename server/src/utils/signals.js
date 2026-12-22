export const SUPPORTED_CROPS = ['Chilli', 'Maize', 'Onion', 'Paddy', 'Tomato'];

export function computeSupplyIndex(last7DayArrivals, sameSeasonAverage) {
  const recent = Number(last7DayArrivals);
  const baseline = Number(sameSeasonAverage);
  if (!Number.isFinite(recent) || !Number.isFinite(baseline) || baseline <= 0 || recent < 0) {
    return null;
  }
  return Number((recent / baseline).toFixed(3));
}

export function classifyDemandSupply(supplyIndex, priceTrendPct) {
  if (supplyIndex === null || !Number.isFinite(priceTrendPct)) {
    return {
      arrivalsLevel: 'unknown',
      priceTrend: 'unknown',
      signal: 'Insufficient history to compute supply-demand signal',
      insufficientHistory: true
    };
  }

  const arrivalsLevel = supplyIndex > 1.2 ? 'high' : supplyIndex < 0.8 ? 'low' : 'normal';
  const priceTrend = priceTrendPct > 2 ? 'rising' : priceTrendPct < -2 ? 'falling' : 'stable';

  let signal = 'Balanced market: normal arrivals and stable prices';
  if (arrivalsLevel === 'high' && priceTrend === 'falling') {
    signal = 'Oversupply: consider storage or an industry buyer';
  } else if (arrivalsLevel === 'low' && priceTrend === 'rising') {
    signal = 'Tight supply: compare selling now';
  } else if (arrivalsLevel === 'high' && priceTrend === 'rising') {
    signal = 'Strong demand (estimated from rising price despite high arrivals)';
  } else if (arrivalsLevel === 'low' && priceTrend === 'falling') {
    signal = 'Weak demand: check other markets';
  }

  return {
    arrivalsLevel,
    priceTrend,
    signal,
    insufficientHistory: false
  };
}
