import { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { API_BASE } from '@/lib/auth'
import { rupees } from '@/lib/format'

type StateSummary = {
  state: string
  records: number
  marketsCount: number
  districtsCount: number
  latestDate: string | null
}

type MandiSummary = {
  totalRecords: number
  totalMarkets: number
  totalDistricts: number
  states?: string[]
  commodities: string[]
  latestMarketDate: string | null
  districtCountByState?: Record<string, number>
  marketCountByState?: Record<string, number>
  byState?: StateSummary[]
  sync: {
    lastSuccessfulSyncAt: string | null
    nextScheduledSyncAt: string | null
    apiConnected: boolean
    lastError: string | null
  }
}

type MandiRow = {
  _id: string
  state: string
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

type StateComparisonRow = {
  state: string
  commodity: string
  avgModalPrice: number
  minPrice: number
  maxPrice: number
  marketsCount: number
  recordsCount: number
}

export function LiveMandiBoard({ crop }: { crop: string }) {
  const [summary, setSummary] = useState<MandiSummary | null>(null)
  const [stateFilter, setStateFilter] = useState<'all' | 'Andhra Pradesh' | 'Telangana'>('all')
  const [districts, setDistricts] = useState<string[]>([])
  const [districtFilter, setDistrictFilter] = useState('')
  const [rows, setRows] = useState<MandiRow[]>([])
  const [stateComparison, setStateComparison] = useState<StateComparisonRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uiRefreshedAt, setUiRefreshedAt] = useState<string | null>(null)

  const loadBoard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams({ commodity: crop, state: stateFilter, limit: '30' })
      if (districtFilter) q.set('district', districtFilter)

      const distQ = new URLSearchParams({ commodity: crop, state: stateFilter })
      const sumQ = new URLSearchParams({ state: stateFilter })
      const cmpQ = new URLSearchParams({ state: stateFilter })

      const [sumRes, distRes, priceRes, cmpRes] = await Promise.all([
        fetch(`${API_BASE}/mandi/summary?${sumQ.toString()}`),
        fetch(`${API_BASE}/mandi/districts?${distQ.toString()}`),
        fetch(`${API_BASE}/mandi/prices?${q.toString()}`),
        fetch(`${API_BASE}/mandi/compare?${cmpQ.toString()}`),
      ])
      if (!sumRes.ok || !priceRes.ok) throw new Error('Backend mandi API unavailable')

      setSummary((await sumRes.json()) as MandiSummary)
      if (distRes.ok) {
        const dJson = (await distRes.json()) as { items?: string[] }
        setDistricts(dJson.items ?? [])
      }
      const pJson = (await priceRes.json()) as { items?: MandiRow[] }
      setRows(pJson.items ?? [])
      if (cmpRes.ok) {
        const cJson = (await cmpRes.json()) as { stateComparison?: StateComparisonRow[] }
        setStateComparison(cJson.stateComparison ?? [])
      }
      setUiRefreshedAt(new Date().toLocaleTimeString())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load live mandi data')
    } finally {
      setLoading(false)
    }
  }, [crop, stateFilter, districtFilter])

  useEffect(() => {
    const initialTimer = setTimeout(() => void loadBoard(), 0)
    const timer = setInterval(() => void loadBoard(), 5 * 60 * 1000)
    return () => {
      clearTimeout(initialTimer)
      clearInterval(timer)
    }
  }, [loadBoard])

  const comparisonChartData = useMemo(() => {
    const byCrop: Record<string, { commodity: string; 'Andhra Pradesh'?: number; Telangana?: number }> = {}
    for (const item of stateComparison) {
      if (!byCrop[item.commodity]) {
        byCrop[item.commodity] = { commodity: item.commodity.toUpperCase() }
      }
      if (item.state === 'Andhra Pradesh') byCrop[item.commodity]['Andhra Pradesh'] = item.avgModalPrice
      if (item.state === 'Telangana') byCrop[item.commodity].Telangana = item.avgModalPrice
    }
    return Object.values(byCrop)
  }, [stateComparison])

  const stateHeading = stateFilter === 'all' ? 'Andhra Pradesh & Telangana' : stateFilter
  const apDistricts = summary?.districtCountByState?.['Andhra Pradesh'] ?? 0
  const tgDistricts = summary?.districtCountByState?.Telangana ?? 0

  return (
    <section className="mt-8 rounded-md border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            Live {stateHeading} Mandi Prices ({crop.toUpperCase()})
          </h2>
          <p className="text-xs text-muted-foreground">
            UI refreshes every 5 min from MongoDB Atlas · Backend syncs every 3 hours · {uiRefreshedAt ? `UI checked: ${uiRefreshedAt}` : 'Loading...'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by state"
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value as 'all' | 'Andhra Pradesh' | 'Telangana')
              setDistrictFilter('')
            }}
            className="h-9 rounded-md border bg-background px-2.5 text-xs font-medium"
          >
            <option value="all">All States (AP &amp; Telangana)</option>
            <option value="Andhra Pradesh">Andhra Pradesh</option>
            <option value="Telangana">Telangana</option>
          </select>
          <select
            aria-label="Filter by district"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="h-9 rounded-md border bg-background px-2.5 text-xs"
          >
            <option value="">All Districts ({districts.length})</option>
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
            <span className="text-muted-foreground">Mandis / Districts ({stateFilter === 'all' ? 'Both States' : stateFilter})</span>
            <p className="mt-0.5 text-lg font-bold tabular-nums">{summary.totalMarkets} / {summary.totalDistricts}</p>
          </div>
          <div className="rounded bg-secondary/50 p-3 text-xs">
            <span className="text-muted-foreground">Districts by State (AP / TG)</span>
            <p className="mt-0.5 text-lg font-bold tabular-nums">{apDistricts} / {tgDistricts}</p>
          </div>
          <div className="rounded bg-secondary/50 p-3 text-xs">
            <span className="text-muted-foreground">Latest Source Date</span>
            <p className="mt-0.5 text-lg font-bold">{summary.latestMarketDate ? summary.latestMarketDate.slice(0, 10) : '—'}</p>
          </div>
          <div className="rounded bg-secondary/50 p-3 text-xs">
            <span className="text-muted-foreground">Last Backend Sync</span>
            <p className="mt-0.5 text-sm font-bold">
              {summary.sync.lastSuccessfulSyncAt ? new Date(summary.sync.lastSuccessfulSyncAt).toLocaleString() : 'Not yet synced'}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {summary.sync.lastError ? `Error: ${summary.sync.lastError}` : summary.sync.apiConnected ? 'Connected' : 'CSV / Ready'}
            </p>
          </div>
        </div>
      )}

      {comparisonChartData.length > 0 && (
        <div className="mt-6 rounded border bg-background/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">State-Wise Crop Modal Price Comparison (₹/quintal)</h3>
              <p className="text-xs text-muted-foreground">
                Separate series for Andhra Pradesh and Telangana across available verified records.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-3 rounded-sm bg-emerald-700" /> Andhra Pradesh
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-3 rounded-sm bg-amber-600" /> Telangana
              </span>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {(() => {
              const maxVal = Math.max(
                1,
                ...comparisonChartData.flatMap((d) => [d['Andhra Pradesh'] ?? 0, d.Telangana ?? 0]),
              )
              return comparisonChartData.map((row) => {
                const ap = row['Andhra Pradesh']
                const tg = row.Telangana
                return (
                  <div key={row.commodity} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span>{row.commodity}</span>
                      <span className="tabular-nums text-muted-foreground">
                        AP: {ap != null ? rupees(ap) : '—'} · TG: {tg != null ? rupees(tg) : '—'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {ap != null && (
                        <div className="h-2.5 w-full overflow-hidden rounded bg-secondary">
                          <div
                            className="h-full rounded bg-emerald-700"
                            style={{ width: `${Math.max(4, Math.round((ap / maxVal) * 100))}%` }}
                            title={`Andhra Pradesh ${row.commodity}: ${rupees(ap)}`}
                          />
                        </div>
                      )}
                      {tg != null && (
                        <div className="h-2.5 w-full overflow-hidden rounded bg-secondary">
                          <div
                            className="h-full rounded bg-amber-600"
                            style={{ width: `${Math.max(4, Math.round((tg / maxVal) * 100))}%` }}
                            title={`Telangana ${row.commodity}: ${rupees(tg)}`}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            })()}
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
          No stored official/secondary records for {crop} in {stateHeading} with current filters.
        </p>
      )}

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-brinjal text-white">
                <th className="px-3 py-2">State</th>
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
                  <td className="px-3 py-2 font-medium">{r.state}</td>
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
