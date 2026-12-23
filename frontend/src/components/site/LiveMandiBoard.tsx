import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { API_BASE } from '@/lib/auth'
import { rupees } from '@/lib/format'

type MandiSummary = {
  totalRecords: number
  totalMarkets: number
  totalDistricts: number
  commodities: string[]
  latestMarketDate: string | null
  sync: {
    lastSuccessfulSyncAt: string | null
    nextScheduledSyncAt: string | null
    apiConnected: boolean
    lastError: string | null
  }
}

type MandiRow = {
  _id: string
  commodity: string
  rawCommodity?: string
  district: string
  market: string
  variety: string
  minPrice: number
  maxPrice: number
  modalPrice: number
  priceUnit?: string
  date: string
  classification: string
}

export function LiveMandiBoard({ crop }: { crop: string }) {
  const [summary, setSummary] = useState<MandiSummary | null>(null)
  const [districts, setDistricts] = useState<string[]>([])
  const [districtFilter, setDistrictFilter] = useState('')
  const [rows, setRows] = useState<MandiRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uiRefreshedAt, setUiRefreshedAt] = useState<string | null>(null)

  const loadBoard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams({ commodity: crop, limit: '25' })
      if (districtFilter) q.set('district', districtFilter)

      const [sumRes, distRes, priceRes] = await Promise.all([
        fetch(`${API_BASE}/mandi/summary`),
        fetch(`${API_BASE}/mandi/districts?commodity=${encodeURIComponent(crop)}`),
        fetch(`${API_BASE}/mandi/prices?${q.toString()}`),
      ])
      if (!sumRes.ok || !priceRes.ok) throw new Error('Backend mandi API unavailable')

      setSummary((await sumRes.json()) as MandiSummary)
      if (distRes.ok) {
        const dJson = (await distRes.json()) as { items?: string[] }
        setDistricts(dJson.items ?? [])
      }
      const pJson = (await priceRes.json()) as { items?: MandiRow[] }
      setRows(pJson.items ?? [])
      setUiRefreshedAt(new Date().toLocaleTimeString())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load live mandi data')
    } finally {
      setLoading(false)
    }
  }, [crop, districtFilter])

  useEffect(() => {
    const initialTimer = setTimeout(() => void loadBoard(), 0)
    const timer = setInterval(() => void loadBoard(), 5 * 60 * 1000)
    return () => {
      clearTimeout(initialTimer)
      clearInterval(timer)
    }
  }, [loadBoard])

  return (
    <section className="mt-8 rounded-md border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            Live Andhra Pradesh Mandi Prices ({crop.toUpperCase()})
          </h2>
          <p className="text-xs text-muted-foreground">
            UI refreshes every 5 min from MongoDB Atlas · Backend syncs every 3 hours · {uiRefreshedAt ? `UI checked: ${uiRefreshedAt}` : 'Loading...'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by district"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="h-9 rounded-md border bg-background px-2.5 text-xs"
          >
            <option value="">All AP Districts ({districts.length})</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <Button type="button" size="sm" variant="outline" onClick={() => void loadBoard()} disabled={loading}>
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      {summary && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded bg-secondary/50 p-3 text-xs">
            <span className="text-muted-foreground">AP Mandis / Districts</span>
            <p className="mt-0.5 text-lg font-bold tabular-nums">{summary.totalMarkets} / {summary.totalDistricts}</p>
          </div>
          <div className="rounded bg-secondary/50 p-3 text-xs">
            <span className="text-muted-foreground">Latest Market Date</span>
            <p className="mt-0.5 text-lg font-bold">{summary.latestMarketDate ? summary.latestMarketDate.slice(0, 10) : '—'}</p>
          </div>
          <div className="rounded bg-secondary/50 p-3 text-xs">
            <span className="text-muted-foreground">Last Backend Sync</span>
            <p className="mt-0.5 text-sm font-bold">{summary.sync.lastSuccessfulSyncAt ? new Date(summary.sync.lastSuccessfulSyncAt).toLocaleString() : 'Not yet synced'}</p>
          </div>
          <div className="rounded bg-secondary/50 p-3 text-xs">
            <span className="text-muted-foreground">Provider Status</span>
            <p className="mt-0.5 text-sm font-bold">{summary.sync.lastError ? `Error: ${summary.sync.lastError}` : summary.sync.apiConnected ? 'Connected' : 'CSV / Ready'}</p>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-4 rounded border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          {error} (Showing offline DEMO charts below)
        </p>
      )}

      {!error && rows.length === 0 && !loading && (
        <p className="mt-4 rounded border bg-secondary/30 p-3 text-xs text-muted-foreground">
          No stored official/secondary records for {crop} with current filters.
        </p>
      )}

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-brinjal text-white">
                <th className="px-3 py-2">District</th>
                <th className="px-3 py-2">Mandi</th>
                <th className="px-3 py-2">Variety</th>
                <th className="px-3 py-2">Min</th>
                <th className="px-3 py-2">Max</th>
                <th className="px-3 py-2">Modal</th>
                <th className="px-3 py-2">Market Date</th>
                <th className="px-3 py-2">Source</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id} className="border-b last:border-0 odd:bg-secondary/20">
                  <td className="px-3 py-2">{r.district}</td>
                  <td className="px-3 py-2 font-semibold">{r.market}</td>
                  <td className="px-3 py-2">{r.variety}</td>
                  <td className="px-3 py-2 tabular-nums">{rupees(r.minPrice)}</td>
                  <td className="px-3 py-2 tabular-nums">{rupees(r.maxPrice)}</td>
                  <td className="px-3 py-2 font-bold tabular-nums">{rupees(r.modalPrice)}</td>
                  <td className="px-3 py-2">{r.date.slice(0, 10)}</td>
                  <td className="px-3 py-2">
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-900">
                      {r.classification}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
