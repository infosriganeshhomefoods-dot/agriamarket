import { useEffect, useState } from 'react'
import { API_BASE } from '@/lib/auth'

export type LivePriceRow = {
  _id: string
  market: string
  district: string
  commodity: string
  modalPrice: number
  minPrice: number
  maxPrice: number
  date: string
  source: string
}

export type LiveWeatherRow = {
  _id: string
  district: string
  date: string
  rainfallMm: number
  tempMin: number
  tempMax: number
  source: string
}

export type LiveRequirementRow = {
  _id: string
  crop: string
  quantity: number
  price: number
  validTill: string
  buyerId?: { company?: string; verified?: boolean }
}

export function useLiveMarketData(crop: string) {
  const [prices, setPrices] = useState<LivePriceRow[]>([])
  const [weather, setWeather] = useState<LiveWeatherRow[]>([])
  const [requirements, setRequirements] = useState<LiveRequirementRow[]>([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [pRes, wRes, rRes] = await Promise.all([
          fetch(`${API_BASE}/prices/compare?crop=${encodeURIComponent(crop)}`),
          fetch(`${API_BASE}/weather/latest`),
          fetch(`${API_BASE}/requirements?crop=${encodeURIComponent(crop)}`),
        ])
        if (!active) return
        if (pRes.ok) {
          const pData = (await pRes.json()) as { items?: LivePriceRow[] }
          setPrices(pData.items ?? [])
        }
        if (wRes.ok) {
          const wData = (await wRes.json()) as { items?: LiveWeatherRow[] }
          setWeather(wData.items ?? [])
        }
        if (rRes.ok) {
          const rData = (await rRes.json()) as { items?: LiveRequirementRow[] }
          setRequirements(rData.items ?? [])
        }
        setConnected(pRes.ok || wRes.ok)
      } catch {
        if (active) setConnected(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [crop])

  return { prices, weather, requirements, connected }
}
