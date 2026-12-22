/** The rules behind each recommendation. Pure functions, no React, no data. */
import type { Buyer, Crop, Market } from '@/data/fixtures'

export type SaleCosts = {
  price: number
  qty: number
  commissionPct?: number
  transport?: number
  packing?: number
}

/** Net income = gross - commission - transport - packing and loading. */
export function settleSale({
  price,
  qty,
  commissionPct = 0,
  transport = 0,
  packing = 0,
}: SaleCosts) {
  const gross = price * qty
  const commission = (gross * commissionPct) / 100
  return {
    gross,
    commission,
    transport,
    packing,
    net: gross - commission - transport - packing,
  }
}

export type SupplySignal =
  'oversupply' | 'tight' | 'strong' | 'weak' | 'balanced'

const mean = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** Above 1.2 counts as high supply and below 0.8 as low. */
export function readSupply(market: Market) {
  const lastWeek = market.history.slice(-7)
  const index = mean(lastWeek.map((d) => d.arrivals)) / market.normalArrivals
  const rising = weekChangePct(market) >= 0
  let signal: SupplySignal = 'balanced'
  if (index > 1.2) signal = rising ? 'strong' : 'oversupply'
  else if (index < 0.8) signal = rising ? 'tight' : 'weak'
  return { index, signal }
}

export const todayPrice = (market: Market) =>
  market.history[market.history.length - 1].price

export function weekChangePct(market: Market) {
  const weekAgo = market.history[market.history.length - 8].price
  return ((todayPrice(market) - weekAgo) / weekAgo) * 100
}

export const SHOCK_THRESHOLD_PCT = 8

/** An alert fires when the 7-day forecast is far from today's price. */
export function readShock(market: Market) {
  const last = market.forecast[market.forecast.length - 1]
  const today = todayPrice(market)
  const pct = ((last.mid - today) / today) * 100
  return { pct, alert: Math.abs(pct) >= SHOCK_THRESHOLD_PCT }
}

/**
 * Gain from storing = later price x remaining quantity
 *   - today's price x today's quantity - storage cost.
 */
export function compareWaiting(crop: Crop, market: Market, qty: number) {
  const now = todayPrice(market) * qty
  const days = market.forecast.map((day, i) => {
    const wait = i + 1
    const remaining = qty * Math.pow(1 - crop.spoilagePct / 100, wait)
    const storage = crop.storageCost * qty * wait
    return {
      date: day.date,
      wait,
      gain: day.mid * remaining - storage - now,
      gainIfLow: day.low * remaining - storage - now,
    }
  })
  const best = days.reduce((a, b) => (b.gain > a.gain ? b : a))
  return { days, best, sellNow: best.gain <= 0 }
}

/** Direct buyers are usually further away, so transport grows with distance. */
export const directTransport = (distanceKm: number, qty: number) =>
  Math.round((18 + distanceKm * 0.85) * qty)

/** 0.4 price + 0.3 distance + 0.2 quantity fit + 0.1 history, each 0 to 1. */
export function rankBuyers(list: Buyer[], qty: number) {
  const topPrice = Math.max(...list.map((b) => b.price))
  const lowPrice = Math.min(...list.map((b) => b.price))
  const range = topPrice - lowPrice || 1
  return list
    .map((buyer) => {
      const price = (buyer.price - lowPrice) / range
      const distance = Math.max(0, 1 - buyer.distanceKm / 300)
      const fit = Math.min(qty, buyer.wantedQty) / qty
      const score =
        0.4 * price + 0.3 * distance + 0.2 * fit + 0.1 * buyer.history
      return { buyer, score }
    })
    .sort((a, b) => b.score - a.score)
}
