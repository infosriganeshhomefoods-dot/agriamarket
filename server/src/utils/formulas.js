export function netIncome({
  price,
  qty,
  commissionPct = 0,
  fees = 0,
  transport = 0,
  packing = 0,
  storage = 0
}) {
  const p = Number(price) || 0;
  const q = Number(qty) || 0;
  const gross = p * q;
  const comm = (gross * (Number(commissionPct) || 0)) / 100;
  return Number(
    (
      gross -
      comm -
      (Number(fees) || 0) -
      (Number(transport) || 0) -
      (Number(packing) || 0) -
      (Number(storage) || 0)
    ).toFixed(2)
  );
}

export function profit(params) {
  const net = netIncome(params);
  const cult = Number(params.cultivationCost) || 0;
  return Number((net - cult).toFixed(2));
}

function clamp01(val) {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

export function haversineKm(coordsA, coordsB) {
  if (!Array.isArray(coordsA) || !Array.isArray(coordsB) || coordsA.length < 2 || coordsB.length < 2) {
    return null;
  }
  const [lng1, lat1] = coordsA;
  const [lng2, lat2] = coordsB;
  if ([lng1, lat1, lng2, lat2].some((v) => !Number.isFinite(v) || (v === 0 && lng1 === 0 && lat1 === 0))) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function matchScore({ price = 0, distance = 0, quantityFit = 0, history = 0 }) {
  const p = clamp01(price);
  const d = clamp01(distance);
  const q = clamp01(quantityFit);
  const h = clamp01(history);
  return Number((0.4 * p + 0.3 * d + 0.2 * q + 0.1 * h).toFixed(4));
}

export function storeGain({
  qty,
  todayPrice,
  laterPrice,
  lossPct = 0,
  storageCost = 0,
  extraTransport = 0
}) {
  const q = Number(qty) || 0;
  const pToday = Number(todayPrice) || 0;
  const pLater = Number(laterPrice) || 0;
  const loss = Math.max(0, Math.min(100, Number(lossPct) || 0));
  const remainingQty = q * (1 - loss / 100);
  const gain =
    pLater * remainingQty -
    pToday * q -
    (Number(storageCost) || 0) -
    (Number(extraTransport) || 0);
  return {
    remainingQty: Number(remainingQty.toFixed(2)),
    storeGain: Number(gain.toFixed(2))
  };
}
