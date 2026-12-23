import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Bell, CalendarRange, Download, PackageCheck, RefreshCw, Trash2, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { API_BASE } from '@/lib/auth'
import { rupees } from '@/lib/format'
import { useLang } from '@/lib/i18n'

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

type HistoryPoint = {
  month: string
  state: string
  avgModalPrice: number
  minPrice: number
  maxPrice: number
  recordsCount: number
}

type WeatherForecast = {
  ok: boolean
  source: string
  url: string
  location?: string
  temperaturesC?: number[]
  summary?: string
  error?: string
}

type BestMandiItem = {
  state: string
  district: string
  market: string
  commodity: string
  variety: string
  modalPrice: number
  spreadAboveAvg: number
  date: string
}

type PriceAlertItem = {
  _id: string
  state: string
  commodity: string
  targetPrice: number
  direction: 'above' | 'below'
  currentPrice: number | null
  market: string | null
  triggered: boolean
}

type SeasonalityPoint = {
  month: number
  avgModalPrice: number
  recordsCount: number
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const PRESERVATION_TIPS: Record<string, { sign: { en: string; te: string }; storage: { en: string; te: string } }> = {
  paddy: {
    sign: { en: 'Most grains straw coloured', te: 'గింజలు గడ్డి రంగులోకి మారినప్పుడు' },
    storage: { en: 'Dry to 12–14% moisture; clean, raised, moisture-proof storage.', te: '12–14% తేమకు ఆరబెట్టి, పొడి & ఎత్తైన గోదాములో నిల్వ చేయండి.' },
  },
  maize: {
    sign: { en: 'Dry husk, hard grain', te: 'పొట్టు ఎండి గింజ గట్టిపడినప్పుడు' },
    storage: { en: 'Dry to ~12% moisture; control insects; use hermetic storage bags.', te: '12% తేమకు ఆరబెట్టి, పురుగుల నియంత్రణతో హెర్మెటిక్ సంచుల్లో నిల్వ చేయండి.' },
  },
  onion: {
    sign: { en: 'Neck fall', te: 'కాండం వాలిపోయినప్పుడు' },
    storage: { en: 'Cure in shade and store in ventilated racks.', te: 'నీడలో ఆరబెట్టి, గాలి వెలుతురు ఉన్న చోట నిల్వ చేయండి.' },
  },
  tomato: {
    sign: { en: 'Mature green to breaker stage for distance', te: 'దూర రవాణాకు పచ్చి నుండి దోర దశలో' },
    storage: { en: 'Use shaded crates at 12–15 °C; process surplus into puree.', te: '12–15 °C వద్ద క్రేట్లలో ఉంచండి; మిగులును ప్యూరీగా మార్చండి.' },
  },
  chilli: {
    sign: { en: 'Fully red for dry chilli', te: 'ఎండు మిర్చికి పూర్తిగా ఎర్రబడినప్పుడు' },
    storage: { en: 'Dry to ~10% moisture; keep off damp floors; cold storage for long hold.', te: '10% తేమకు ఆరబెట్టి, తడి నేలకు దూరంగా కోల్డ్ స్టోరేజీలో ఉంచండి.' },
  },
}

export function LiveMandiBoard({ crop }: { crop: string }) {
  const { t } = useLang()
  const [viewMode, setViewMode] = useState<'latest' | 'historical'>('latest')
  const [summary, setSummary] = useState<MandiSummary | null>(null)
  const [stateFilter, setStateFilter] = useState<'all' | 'Andhra Pradesh' | 'Telangana'>('all')
  const [districts, setDistricts] = useState<string[]>([])
  const [districtFilter, setDistrictFilter] = useState('')
  const [markets, setMarkets] = useState<string[]>([])
  const [marketFilter, setMarketFilter] = useState('')
  const [rows, setRows] = useState<MandiRow[]>([])
  const [stateComparison, setStateComparison] = useState<StateComparisonRow[]>([])
  const [historySeries, setHistorySeries] = useState<HistoryPoint[]>([])
  const [weather, setWeather] = useState<WeatherForecast | null>(null)
  const [bestMandis, setBestMandis] = useState<BestMandiItem[]>([])
  const [alerts, setAlerts] = useState<PriceAlertItem[]>([])
  const [seasonality, setSeasonality] = useState<SeasonalityPoint[]>([])
  const [alertTarget, setAlertTarget] = useState('2500')
  const [alertState, setAlertState] = useState<'Andhra Pradesh' | 'Telangana'>('Andhra Pradesh')
  const [qtyQuintals, setQtyQuintals] = useState('20')
  const [transportRs, setTransportRs] = useState('1500')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uiRefreshedAt, setUiRefreshedAt] = useState<string | null>(null)

  const loadBoard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const viewParam = viewMode === 'historical' ? 'historical' : 'latest'
      const q = new URLSearchParams({ commodity: crop, state: stateFilter, view: viewParam, limit: '30' })
      if (districtFilter) q.set('district', districtFilter)
      if (marketFilter) q.set('market', marketFilter)

      const distQ = new URLSearchParams({ commodity: crop, state: stateFilter, view: viewParam })
      const mktQ = new URLSearchParams({ commodity: crop, state: stateFilter, view: viewParam })
      if (districtFilter) mktQ.set('district', districtFilter)
      const sumQ = new URLSearchParams({ state: stateFilter, view: viewParam })
      const cmpQ = new URLSearchParams({ state: stateFilter, view: viewParam })
      if (districtFilter) cmpQ.set('district', districtFilter)
      if (marketFilter) cmpQ.set('market', marketFilter)

      const requests: Promise<Response>[] = [
        fetch(`${API_BASE}/mandi/summary?${sumQ.toString()}`),
        fetch(`${API_BASE}/mandi/districts?${distQ.toString()}`),
        fetch(`${API_BASE}/mandi/markets?${mktQ.toString()}`),
        fetch(`${API_BASE}/mandi/prices?${q.toString()}`),
        fetch(`${API_BASE}/mandi/compare?${cmpQ.toString()}`),
        fetch(`${API_BASE}/weather/forecast`),
        fetch(`${API_BASE}/mandi/best-mandis?commodity=${encodeURIComponent(crop)}&state=${encodeURIComponent(stateFilter)}`),
        fetch(`${API_BASE}/alerts`),
        fetch(`${API_BASE}/mandi/seasonality?commodity=${encodeURIComponent(crop)}&state=${encodeURIComponent(stateFilter)}`),
      ]
      if (viewMode === 'historical') {
        requests.push(fetch(`${API_BASE}/mandi/history?${cmpQ.toString()}&commodity=${encodeURIComponent(crop)}`))
      }

      const [sumRes, distRes, mktRes, priceRes, cmpRes, wxRes, bestRes, alertRes, seaRes, histRes] = await Promise.all(requests)
      if (!sumRes.ok || !priceRes.ok) throw new Error('Backend mandi API unavailable')

      setSummary((await sumRes.json()) as MandiSummary)
      if (distRes.ok) {
        const dJson = (await distRes.json()) as { items?: string[] }
        setDistricts(dJson.items ?? [])
      }
      if (mktRes.ok) {
        const mJson = (await mktRes.json()) as { items?: string[] }
        setMarkets(mJson.items ?? [])
      }
      const pJson = (await priceRes.json()) as { items?: MandiRow[] }
      setRows(pJson.items ?? [])
      if (cmpRes.ok) {
        const cJson = (await cmpRes.json()) as { stateComparison?: StateComparisonRow[] }
        setStateComparison(cJson.stateComparison ?? [])
      }
      if (wxRes.ok) {
        setWeather((await wxRes.json()) as WeatherForecast)
      }
      if (bestRes.ok) {
        const bJson = (await bestRes.json()) as { items?: BestMandiItem[] }
        setBestMandis(bJson.items ?? [])
      }
      if (alertRes.ok) {
        const aJson = (await alertRes.json()) as { items?: PriceAlertItem[] }
        setAlerts(aJson.items ?? [])
      }
      if (seaRes.ok) {
        const sJson = (await seaRes.json()) as { items?: SeasonalityPoint[] }
        setSeasonality(sJson.items ?? [])
      }
      if (histRes && histRes.ok) {
        const hJson = (await histRes.json()) as { series?: HistoryPoint[] }
        setHistorySeries(hJson.series ?? [])
      } else if (viewMode !== 'historical') {
        setHistorySeries([])
      }
      setUiRefreshedAt(new Date().toLocaleTimeString())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load live mandi data')
    } finally {
      setLoading(false)
    }
  }, [crop, stateFilter, districtFilter, marketFilter, viewMode])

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

  const historicalChart = useMemo(() => {
    const months = Array.from(new Set(historySeries.map((s) => s.month))).sort()
    const apMap = new Map(historySeries.filter((s) => s.state === 'Andhra Pradesh').map((s) => [s.month, s.avgModalPrice]))
    const tgMap = new Map(historySeries.filter((s) => s.state === 'Telangana').map((s) => [s.month, s.avgModalPrice]))
    const allVals = historySeries.map((s) => s.avgModalPrice)
    const maxP = Math.max(1, ...allVals)
    const minP = Math.min(...allVals, maxP)
    const span = Math.max(1, maxP - minP)

    const buildPath = (map: Map<string, number>) => {
      if (months.length === 0) return ''
      const pts: string[] = []
      months.forEach((m, idx) => {
        const val = map.get(m)
        if (val == null) return
        const x = months.length === 1 ? 300 : 24 + (idx / (months.length - 1)) * 552
        const y = 140 - ((val - minP) / span) * 116
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      })
      return pts.join(' ')
    }

    return {
      months,
      minP,
      maxP,
      apPath: buildPath(apMap),
      tgPath: buildPath(tgMap),
    }
  }, [historySeries])

  const createAlert = async () => {
    const val = Number(alertTarget)
    if (!(val > 0)) return
    const res = await fetch(`${API_BASE}/alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: alertState, commodity: crop, targetPrice: val, direction: 'above' }),
    })
    if (res.ok) void loadBoard()
  }

  const removeAlert = async (id: string) => {
    const res = await fetch(`${API_BASE}/alerts/${id}`, { method: 'DELETE' })
    if (res.ok) void loadBoard()
  }

  const exportCsv = () => {
    if (rows.length === 0) return
    const headers = ['State', 'District', 'Mandi', 'Crop', 'Variety', 'MinPrice', 'MaxPrice', 'ModalPrice', 'Date', 'Source']
    const lines = [
      headers.join(','),
      ...rows.map((r) =>
        [r.state, r.district, r.market, r.commodity, r.variety, r.minPrice, r.maxPrice, r.modalPrice, r.date.slice(0, 10), r.classification]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(','),
      ),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `agrimarket_${crop}_${stateFilter.replace(/\s+/g, '_')}_${viewMode}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const stateHeading = stateFilter === 'all' ? 'Andhra Pradesh & Telangana' : stateFilter
  const apDistricts = summary?.districtCountByState?.['Andhra Pradesh'] ?? 0
  const tgDistricts = summary?.districtCountByState?.Telangana ?? 0

  return (
    <section className="mt-8 rounded-md border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            {viewMode === 'historical' ? '5-Year Historical' : 'Live'} {stateHeading} Mandi Prices ({crop.toUpperCase()})
          </h2>
          <p className="text-xs text-muted-foreground">
            UI refreshes every 5 min from MongoDB Atlas · Backend syncs every 3 hours · {uiRefreshedAt ? `UI checked: ${uiRefreshedAt}` : 'Loading...'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border bg-background p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('latest')}
              className={`rounded px-2.5 py-1 font-medium ${viewMode === 'latest' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
            >
              Latest Prices
            </button>
            <button
              type="button"
              onClick={() => setViewMode('historical')}
              className={`rounded px-2.5 py-1 font-medium ${viewMode === 'historical' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
            >
              5-Yr Historical (2021–2026)
            </button>
          </div>
          <select
            aria-label="Filter by state"
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value as 'all' | 'Andhra Pradesh' | 'Telangana')
              setDistrictFilter('')
              setMarketFilter('')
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
            onChange={(e) => {
              setDistrictFilter(e.target.value)
              setMarketFilter('')
            }}
            className="h-9 rounded-md border bg-background px-2.5 text-xs"
          >
            <option value="">All Districts ({districts.length})</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select
            aria-label="Filter by market"
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value)}
            className="h-9 rounded-md border bg-background px-2.5 text-xs"
          >
            <option value="">All Markets ({markets.length})</option>
            {markets.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <Button type="button" size="sm" variant="outline" onClick={() => void loadBoard()} disabled={loading}>
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={exportCsv} disabled={rows.length === 0}>
            <Download className="size-3.5" /> CSV
          </Button>
        </div>
      </div>

      {weather?.ok && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded border bg-secondary/30 px-3 py-2 text-xs">
          <span>
            <strong>Vijayawada Forecast (Meteotrend):</strong>{' '}
            {weather.temperaturesC && weather.temperaturesC.length > 0
              ? `${weather.temperaturesC.slice(0, 6).map((t) => `${t}°C`).join(' · ')}`
              : weather.summary}
          </span>
          <a href={weather.url} target="_blank" rel="noreferrer" className="underline text-primary">
            meteotrend.com
          </a>
        </div>
      )}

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
            <span className="text-muted-foreground">Records in View</span>
            <p className="mt-0.5 text-lg font-bold tabular-nums">{summary.totalRecords.toLocaleString()}</p>
            <p className="text-[11px] text-muted-foreground">
              {summary.sync.lastSuccessfulSyncAt ? `API Sync: ${new Date(summary.sync.lastSuccessfulSyncAt).toLocaleTimeString()}` : 'Ready'}
            </p>
          </div>
        </div>
      )}

      {bestMandis.length > 0 && (
        <div className="mt-5 rounded-xl border bg-emerald-50/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
              <TrendingUp className="size-4 text-emerald-700" />
              Top Paying Mandis &amp; Net Take-Home ({crop.toUpperCase()})
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1">
                <span className="text-muted-foreground">Qty (q):</span>
                <input
                  type="number"
                  min="1"
                  value={qtyQuintals}
                  onChange={(e) => setQtyQuintals(e.target.value)}
                  className="h-7 w-16 rounded border bg-background px-1.5 tabular-nums"
                />
              </label>
              <label className="flex items-center gap-1">
                <span className="text-muted-foreground">Transport ₹:</span>
                <input
                  type="number"
                  min="0"
                  value={transportRs}
                  onChange={(e) => setTransportRs(e.target.value)}
                  className="h-7 w-20 rounded border bg-background px-1.5 tabular-nums"
                />
              </label>
            </div>
          </div>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
            {bestMandis.map((m, idx) => {
              const qVal = Math.max(1, Number(qtyQuintals) || 20)
              const tVal = Math.max(0, Number(transportRs) || 0)
              const netEst = Math.round(m.modalPrice * qVal - tVal)
              return (
                <div key={`${m.state}-${m.market}`} className="rounded-xl border bg-background p-3 shadow-xs">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>#{idx + 1} · {m.state}</span>
                    <span className="font-semibold text-emerald-700">
                      {m.spreadAboveAvg >= 0 ? `+${rupees(m.spreadAboveAvg)}` : rupees(m.spreadAboveAvg)} vs avg
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold">{m.market}</p>
                  <p className="text-xs text-muted-foreground">{m.district} · {m.variety}</p>
                  <p className="mt-1.5 text-base font-extrabold text-emerald-800 tabular-nums">{rupees(m.modalPrice)}/q</p>
                  <p className="mt-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                    Est. Net ({qVal}q): <strong className="text-foreground">{rupees(netEst)}</strong>
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="mt-5 rounded-xl border bg-secondary/25 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
            <Bell className="size-4 text-[#fc8019]" />
            Target Price Alerts ({crop.toUpperCase()})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Alert state"
              value={alertState}
              onChange={(e) => setAlertState(e.target.value as 'Andhra Pradesh' | 'Telangana')}
              className="h-8 rounded border bg-background px-2 text-xs"
            >
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Telangana">Telangana</option>
            </select>
            <input
              type="number"
              min="1"
              aria-label="Target price INR per quintal"
              value={alertTarget}
              onChange={(e) => setAlertTarget(e.target.value)}
              className="h-8 w-24 rounded border bg-background px-2 text-xs tabular-nums"
              placeholder="₹/q"
            />
            <Button type="button" size="sm" onClick={() => void createAlert()}>
              Set Alert
            </Button>
          </div>
        </div>
        {alerts.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {alerts.map((a) => (
              <div
                key={a._id}
                className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                  a.triggered ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900' : 'bg-background'
                }`}
              >
                <span>
                  {a.commodity.toUpperCase()} ({a.state}) ≥ {rupees(a.targetPrice)}
                  {a.triggered && a.currentPrice != null ? ` · REACHED (${rupees(a.currentPrice)})` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => void removeAlert(a._id)}
                  aria-label="Delete alert"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {seasonality.length > 0 && (
        <div className="mt-5 rounded-xl border bg-background/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
              <CalendarRange className="size-4 text-primary" />
              5-Year Monthly Seasonality ({crop.toUpperCase()})
            </h3>
            {(() => {
              const peak = [...seasonality].sort((a, b) => b.avgModalPrice - a.avgModalPrice)[0]
              return (
                <span className="text-xs font-semibold text-emerald-700">
                  Peak Avg Month: {MONTH_NAMES[(peak.month - 1) % 12]} ({rupees(peak.avgModalPrice)}/q)
                </span>
              )
            })()}
          </div>
          <div className="mt-3 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {seasonality.map((pt) => {
              const maxM = Math.max(1, ...seasonality.map((x) => x.avgModalPrice))
              const pct = Math.max(12, Math.round((pt.avgModalPrice / maxM) * 100))
              return (
                <div key={pt.month} className="flex flex-col items-center text-[10px]">
                  <div className="flex h-14 w-full items-end rounded bg-secondary/40 p-0.5">
                    <div
                      className="w-full rounded bg-primary/80"
                      style={{ height: `${pct}%` }}
                      title={`${MONTH_NAMES[(pt.month - 1) % 12]}: ${rupees(pt.avgModalPrice)}/q (${pt.recordsCount} obs)`}
                    />
                  </div>
                  <span className="mt-1 font-medium">{MONTH_NAMES[(pt.month - 1) % 12]}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {PRESERVATION_TIPS[crop] && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-amber-50/50 p-4 text-xs">
          <div className="space-y-1">
            <h3 className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-900">
              <PackageCheck className="size-4 text-amber-700" />
              {t({ en: `Harvest & Storage Guide (${crop.toUpperCase()})`, te: `కోత & నిల్వ సూచన (${crop.toUpperCase()})` })}
            </h3>
            <p>
              <strong>{t({ en: 'Harvest Sign:', te: 'కోత సంకేతం:' })}</strong> {t(PRESERVATION_TIPS[crop].sign)} ·{' '}
              <strong>{t({ en: 'Storage:', te: 'నిల్వ:' })}</strong> {t(PRESERVATION_TIPS[crop].storage)}
            </p>
          </div>
          <Link to="/storage" className="shrink-0 rounded-lg bg-amber-700 px-3 py-1.5 font-semibold text-white hover:bg-amber-800">
            {t({ en: 'Find Cold Storage →', te: 'కోల్డ్ స్టోరేజ్ చూడండి →' })}
          </Link>
        </div>
      )}

      {viewMode === 'historical' && historicalChart.months.length > 0 && (
        <div className="mt-6 rounded border bg-background/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">
                5-Year Monthly Modal Price Trend: {crop.toUpperCase()} ({historicalChart.months[0]} to {historicalChart.months[historicalChart.months.length - 1]})
              </h3>
              <p className="text-xs text-muted-foreground">
                Range: {rupees(historicalChart.minP)} – {rupees(historicalChart.maxP)} / quintal (COMMUNITY_HISTORICAL + OFFICIAL_CSV + SECONDARY_API)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 bg-emerald-700" /> Andhra Pradesh
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 bg-amber-600" /> Telangana
              </span>
            </div>
          </div>
          <svg viewBox="0 0 600 160" className="mt-3 h-44 w-full">
            <line x1="24" y1="24" x2="24" y2="140" stroke="#cbd5e1" strokeWidth="1" />
            <line x1="24" y1="140" x2="576" y2="140" stroke="#cbd5e1" strokeWidth="1" />
            {historicalChart.apPath && (
              <path d={historicalChart.apPath} fill="none" stroke="#047857" strokeWidth="2.2" />
            )}
            {historicalChart.tgPath && (
              <path d={historicalChart.tgPath} fill="none" stroke="#d97706" strokeWidth="2.2" />
            )}
          </svg>
        </div>
      )}

      {comparisonChartData.length > 0 && (
        <div className="mt-6 rounded border bg-background/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">State-Wise Crop Modal Price Comparison (₹/quintal)</h3>
              <p className="text-xs text-muted-foreground">
                Separate series for Andhra Pradesh and Telangana across {viewMode === 'historical' ? 'historical + live' : 'latest'} records.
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
          No stored records for {crop} in {stateHeading} ({viewMode} view) with current filters.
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
