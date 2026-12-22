import { describe, expect, it } from 'vitest'
import { crops, workedExample } from '@/data/fixtures'
import { compareWaiting, readShock, readSupply, settleSale } from './decisions'

describe('settleSale', () => {
  it('matches the worked example in the project report', () => {
    const { qty, mandi, direct, cultivation } = workedExample
    expect(settleSale({ ...mandi, qty }).net).toBe(36000)
    expect(settleSale({ ...direct, qty }).net).toBe(38700)
    expect(settleSale({ ...direct, qty }).net - cultivation).toBe(8700)
  })

  it('charges nothing when commission is zero', () => {
    expect(settleSale({ price: 100, qty: 3, commissionPct: 0 }).net).toBe(300)
  })
})

describe('market signals', () => {
  it('reads heavy arrivals with a falling price as oversupply', () => {
    const market = crops.tomato.markets[0]
    expect(readSupply(market).signal).toBe('oversupply')
    expect(readShock(market).alert).toBe(true)
  })

  it('advises selling now when a perishable crop is falling', () => {
    const market = crops.tomato.markets[0]
    expect(compareWaiting(crops.tomato, market, 20).sellNow).toBe(true)
  })

  it('drivers add up to the seven-day move', () => {
    for (const crop of Object.values(crops)) {
      for (const market of crop.markets) {
        const today = market.history[market.history.length - 1].price
        const total = market.drivers.reduce((sum, d) => sum + d.amount, 0)
        expect(Math.abs(market.forecast[6].mid - today - total)).toBeLessThan(
          26,
        )
      }
    }
  })
})
