import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { BarChart3, Download, TrendingUp } from 'lucide-react'
import { CropPicker } from '@/components/site/controls'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import { CROP_IDS, crops, type CropId } from '@/data/fixtures'
import { readSupply, todayPrice, weekChangePct } from '@/lib/decisions'
import { rupees } from '@/lib/format'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/analytics')({
  component: AnalyticsPage,
})

const MODEL_BENCHMARK_DEMO = [
  { name: 'Naive Last Value (DEMO)', mae: 50.0, rmse: 50.0, barPct: 60 },
  { name: 'Gradient Boosting Quantile (DEMO)', mae: 64.69, rmse: 69.46, barPct: 78 },
  { name: 'Random Forest (DEMO)', mae: 83.0, rmse: 83.34, barPct: 100 },
]

const SHAP_FEATURES = [
  { feature: 'Price Lag 1 & 3 Days', weightPct: 86 },
  { feature: '7-Day Rolling Mean & Volatility', weightPct: 72 },
  { feature: 'Mandi Arrivals Ratio (Supply Index)', weightPct: 64 },
  { feature: 'District Rainfall Lag (3–14d)', weightPct: 48 },
  { feature: 'Seasonal Month & Weekday', weightPct: 35 },
]

const ANALYTICS_LEVELS = [
  {
    level: { en: 'Descriptive', te: 'వివరణాత్మక (What happened?)' },
    question: { en: 'Monthly average & 30-day trend per mandi', te: 'మండి వారీ నెలవారీ సగటు ధర' },
  },
  {
    level: { en: 'Diagnostic', te: 'కారణ విశ్లేషణ (Why did it happen?)' },
    question: { en: 'Price drop with arrival surge + rainfall lags (3, 7, 14d)', te: 'సరుకు రాక పెరుగుదల & వర్షపాతం ప్రభావం' },
  },
  {
    level: { en: 'Predictive', te: 'భవిష్యత్ అంచనా (What may happen?)' },
    question: { en: '7-day RF + Quantile GB range + Isolation Forest shock', te: '7 రోజుల అంచనా పరిధి + ఆకస్మిక హెచ్చరిక' },
  },
  {
    level: { en: 'Prescriptive', te: 'సూచనాత్మక (What can the farmer do?)' },
    question: { en: 'Compare sell now, store, or sell to verified industry buyer', te: 'ఇప్పుడే అమ్మకం, నిల్వ, లేదా కంపెనీకి అమ్మకం పోలిక' },
  },
]

function AnalyticsPage() {
  const { t } = useLang()
  const [crop, setCrop] = useState<CropId>('chilli')
  const selected = crops[crop]
  const primaryMarket = selected.markets[0]
  const { index: rawSupplyIndex, signal } = readSupply(primaryMarket)
  const supplyIndex = Number(rawSupplyIndex.toFixed(2))
  const changePct = Number(weekChangePct(primaryMarket).toFixed(1))
  const latest = todayPrice(primaryMarket)
  const day7Mid = primaryMarket.forecast[6].mid
  const upsidePct = Number((((day7Mid - latest) / latest) * 100).toFixed(1))

  const historySlice = primaryMarket.history.slice(-14)
  const maxPrice = Math.max(...historySlice.map((h) => h.price), ...primaryMarket.forecast.map((f) => f.high))
  const minPrice = Math.min(...historySlice.map((h) => h.price), ...primaryMarket.forecast.map((f) => f.low))
  const maxArrivals = Math.max(...historySlice.map((h) => h.arrivals), primaryMarket.normalArrivals)

  const downloadPowerBiCsv = () => {
    const header = 'crop,market,date,modal_price,arrivals,usual_arrivals,supply_index\n'
    const rows: string[] = []
    for (const id of CROP_IDS) {
      const c = crops[id]
      for (const m of c.markets) {
        const idx = readSupply(m).index.toFixed(2)
        m.history.forEach((h) => {
          rows.push(`${id},${m.name.en},${h.date},${h.price},${h.arrivals},${m.normalArrivals},${idx}`)
        })
      }
    }
    const blob = new Blob([header + rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'agrimarket_powerbi_demo.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main>
      <SampleNotice />
      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="title-lg flex items-center gap-2">
              <BarChart3 className="size-7 text-primary" />
              {t({ en: 'Power BI Executive Analytics', te: 'Power BI డేటా అనలిటిక్స్' })}
            </h1>
            <p className="mt-1 max-w-reading text-sm text-muted-foreground">
              {t({
                en: 'Star-schema KPIs, trend & arrivals visuals, and 1-click CSV export for Microsoft Power BI Desktop.',
                te: 'స్టార్-స్కీమా KPIలు మరియు Power BI డెస్క్‌టాప్ కోసం 1-క్లిక్ CSV ఎగుమతి.',
              })}
            </p>
          </div>
          <Button type="button" onClick={downloadPowerBiCsv} className="bg-marigold font-semibold text-brinjal hover:bg-marigold/90">
            <Download className="size-4" />
            {t({ en: 'Export Power BI CSV (DEMO)', te: 'Power BI CSV డౌన్‌లోడ్ (DEMO)' })}
          </Button>
        </div>

        <div className="mt-5">
          <CropPicker value={crop} onChange={setCrop} />
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="animate-fade-up rounded-md bg-emerald-600/95 p-5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <span className="text-xs font-semibold uppercase text-white/85">{t({ en: 'Latest Modal Price (DEMO)', te: 'తాజా మోడల్ ధర (DEMO)' })}</span>
            <p className="mt-1 text-3xl font-bold tabular-nums">{rupees(latest)}</p>
            <span className="text-xs text-white/85">{t(primaryMarket.name)}</span>
          </div>
          <div className="animate-fade-up rounded-md bg-amber-600/95 p-5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <span className="text-xs font-semibold uppercase text-white/85">{t({ en: '7-Day Price Change', te: '7 రోజుల ధర మార్పు' })}</span>
            <p className="mt-1 text-3xl font-bold tabular-nums">{changePct >= 0 ? `+${changePct}%` : `${changePct}%`}</p>
            <span className="text-xs text-white/85">WoW Delta · Observed</span>
          </div>
          <div className="animate-fade-up rounded-md bg-teal-600/95 p-5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <span className="text-xs font-semibold uppercase text-white/85">{t({ en: 'Supply Index', te: 'సరఫరా సూచిక' })}</span>
            <p className="mt-1 text-3xl font-bold tabular-nums">{supplyIndex}</p>
            <span className="text-xs capitalize text-white/85">Signal: {signal}</span>
          </div>
          <div className="animate-fade-up rounded-md bg-pink-600/95 p-5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <span className="text-xs font-semibold uppercase text-white/85">{t({ en: '7d Forecast Upside (PREDICTED)', te: '7 రోజుల అంచనా మార్పు' })}</span>
            <p className="mt-1 text-3xl font-bold tabular-nums">{upsidePct >= 0 ? `+${upsidePct}%` : `${upsidePct}%`}</p>
            <span className="text-xs text-white/85">Mid: {rupees(day7Mid)}</span>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-md border bg-card p-5">
            <h2 className="text-base font-bold">14-Day Modal Price Trend ({t(primaryMarket.name)})</h2>
            <div className="mt-4 flex h-40 items-end gap-1.5 border-b pb-2">
              {historySlice.map((h) => {
                const pct = maxPrice > minPrice ? ((h.price - minPrice) / (maxPrice - minPrice)) * 85 + 15 : 50
                return (
                  <div key={h.date} className="group flex flex-1 flex-col items-center gap-1">
                    <div
                      title={`${h.date}: ${rupees(h.price)}`}
                      style={{ height: `${pct}%` }}
                      className="w-full rounded-t bg-primary/85 transition-all group-hover:bg-marigold"
                    />
                  </div>
                )
              })}
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
              <span>{historySlice[0]?.date}</span>
              <span>Min: {rupees(minPrice)} · Max: {rupees(maxPrice)}</span>
              <span>{historySlice[historySlice.length - 1]?.date}</span>
            </div>
          </div>

          <div className="rounded-md border bg-card p-5">
            <h2 className="text-base font-bold">Arrivals vs Normal ({primaryMarket.normalArrivals} normal)</h2>
            <div className="mt-4 flex h-40 items-end gap-1.5 border-b pb-2">
              {historySlice.map((h) => {
                const pct = maxArrivals > 0 ? (h.arrivals / maxArrivals) * 100 : 10
                const high = h.arrivals > primaryMarket.normalArrivals * 1.2
                return (
                  <div key={h.date} className="flex flex-1 flex-col items-center">
                    <div
                      title={`${h.date}: ${h.arrivals} arrivals`}
                      style={{ height: `${Math.max(8, pct)}%` }}
                      className={`w-full rounded-t ${high ? 'bg-pink-600' : 'bg-teal-600'}`}
                    />
                  </div>
                )
              })}
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
              <span>Teal: Normal/Low</span>
              <span>Pink: High Arrival Surge (&gt;1.2×)</span>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-md border bg-card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <TrendingUp className="size-5 text-primary" />
            {t({ en: 'Cross-Mandi Comparison Matrix', te: 'మండీల వారీ ధరల పోలిక' })}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-brinjal text-white">
                  <th className="px-3 py-2">{t({ en: 'Mandi', te: 'మండి' })}</th>
                  <th className="px-3 py-2">{t({ en: 'Modal Price', te: 'మోడల్ ధర' })}</th>
                  <th className="px-3 py-2">{t({ en: '7d Forecast Mid', te: '7 రోజుల అంచనా' })}</th>
                  <th className="px-3 py-2">{t({ en: '7d Change', te: '7 రోజుల మార్పు' })}</th>
                  <th className="px-3 py-2">{t({ en: 'Signal', te: 'సూచన' })}</th>
                </tr>
              </thead>
              <tbody>
                {selected.markets.map((m) => {
                  const lastFc = m.forecast[6]
                  const chg = Number(weekChangePct(m).toFixed(1))
                  const { signal: mSignal } = readSupply(m)
                  return (
                    <tr key={m.id} className="border-b last:border-0 odd:bg-secondary/20">
                      <td className="px-3 py-2.5 font-semibold">{t(m.name)}</td>
                      <td className="px-3 py-2.5 tabular-nums">{rupees(todayPrice(m))}</td>
                      <td className="px-3 py-2.5 tabular-nums">{rupees(lastFc.mid)}</td>
                      <td className="px-3 py-2.5 tabular-nums">{chg >= 0 ? `+${chg}%` : `${chg}%`}</td>
                      <td className="px-3 py-2.5 capitalize">{mSignal}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="glass-card animate-fade-up rounded-md p-6">
            <h2 className="text-lg font-bold">Data Science: Walk-Forward ML Benchmark (DEMO)</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Measured on 16-day DEMO chilli series (`ai/models/price_metrics.json`). Replace with full AGMARKNET CSV for production training.
            </p>
            <div className="mt-4 space-y-3">
              {MODEL_BENCHMARK_DEMO.map((m) => (
                <div key={m.name}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{m.name}</span>
                    <span className="tabular-nums">MAE: ₹{m.mae} · RMSE: ₹{m.rmse}</span>
                  </div>
                  <div className="mt-1 h-3 w-full overflow-hidden rounded bg-secondary">
                    <div style={{ width: `${m.barPct}%` }} className="h-full bg-brinjal" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card animate-fade-up rounded-md p-6">
            <h2 className="text-lg font-bold">Data Science: SHAP-Style Feature Drivers</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Relative feature contribution in short-term mandi price forecasting &amp; shock explanation.
            </p>
            <div className="mt-4 space-y-3">
              {SHAP_FEATURES.map((f) => (
                <div key={f.feature}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{f.feature}</span>
                    <span className="tabular-nums">{f.weightPct}%</span>
                  </div>
                  <div className="mt-1 h-3 w-full overflow-hidden rounded bg-secondary">
                    <div style={{ width: `${f.weightPct}%` }} className="h-full bg-emerald-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          {ANALYTICS_LEVELS.map((item) => (
            <div key={item.level.en} className="rounded-md border bg-card p-4">
              <strong className="text-base">{t(item.level)}</strong>
              <p className="mt-1 text-sm text-muted-foreground">{t(item.question)}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  )
}
