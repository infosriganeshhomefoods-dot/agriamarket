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
    question: { en: '7-day XGBoost + LightGBM quantile range + Isolation Forest shock', te: '7 రోజుల అంచనా పరిధి + ఆకస్మిక హెచ్చరిక' },
  },
  {
    level: { en: 'Prescriptive', te: 'సూచనాత్మక (What can the farmer do?)' },
    question: { en: 'Compare sell now, store, or sell to verified industry buyer', te: 'ఇప్పుడే అమ్మకం, నిల్వ, లేదా కంపెనీకి అమ్మకం పోలిక' },
  },
]

function AnalyticsPage() {
  const { t, lang } = useLang()
  const [crop, setCrop] = useState<CropId>('chilli')
  const selected = crops[crop]
  const primaryMarket = selected.markets[0]
  const { index: rawSupplyIndex, signal } = readSupply(primaryMarket)
  const supplyIndex = Number(rawSupplyIndex.toFixed(2))
  const changePct = Number(weekChangePct(primaryMarket).toFixed(1))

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
      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="title-lg flex items-center gap-2">
              <BarChart3 className="size-7 text-primary" />
              {t({ en: 'BI Analytics & Power BI Export', te: 'డేటా అనలిటిక్స్ & Power BI ఎగుమతి' })}
            </h1>
            <p className="mt-2 max-w-reading text-muted-foreground">
              {t({
                en: 'Four levels of agricultural analytics (Ch 9) with KPIs and 1-click CSV export for Microsoft Power BI.',
                te: 'అధ్యాయం 9 ప్రకారం 4 స్థాయిల విశ్లేషణ మరియు Power BI కోసం CSV డౌన్‌లోడ్.',
              })}
            </p>
          </div>
          <Button type="button" onClick={downloadPowerBiCsv} className="bg-marigold font-semibold text-brinjal hover:bg-marigold/90">
            <Download className="size-4" />
            {t({ en: 'Export Power BI CSV (DEMO)', te: 'Power BI CSV డౌన్‌లోడ్ (DEMO)' })}
          </Button>
        </div>

        <div className="mt-6">
          <CropPicker value={crop} onChange={setCrop} />
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border bg-card p-5">
            <span className="text-xs font-medium text-muted-foreground">{t({ en: 'Latest Modal Price', te: 'తాజా మోడల్ ధర' })}</span>
            <p className="mt-1 text-3xl font-bold tabular-nums">{rupees(todayPrice(primaryMarket))}</p>
            <span className="text-xs text-muted-foreground">{t(primaryMarket.name)}</span>
          </div>
          <div className="rounded-md border bg-card p-5">
            <span className="text-xs font-medium text-muted-foreground">{t({ en: '7-Day Price Change', te: '7 రోజుల ధర మార్పు' })}</span>
            <p className="mt-1 text-3xl font-bold tabular-nums">{changePct >= 0 ? `+${changePct}%` : `${changePct}%`}</p>
            <span className="text-xs text-muted-foreground">{lang === 'te' ? 'గత వారం తో పోలిస్తే' : 'vs 7 days ago'}</span>
          </div>
          <div className="rounded-md border bg-card p-5">
            <span className="text-xs font-medium text-muted-foreground">{t({ en: 'Supply Index', te: 'సరఫరా సూచిక' })}</span>
            <p className="mt-1 text-3xl font-bold tabular-nums">{supplyIndex}</p>
            <span className="text-xs text-muted-foreground">{supplyIndex > 1.2 ? 'High (>1.2)' : supplyIndex < 0.8 ? 'Low (<0.8)' : 'Normal (0.8–1.2)'}</span>
          </div>
          <div className="rounded-md border bg-card p-5">
            <span className="text-xs font-medium text-muted-foreground">{t({ en: 'Market Signal', te: 'మార్కెట్ సూచన' })}</span>
            <p className="mt-1 text-lg font-bold capitalize">{signal}</p>
            <span className="text-xs text-muted-foreground">{t({ en: 'Arrivals vs price trend', te: 'రాక & ధర ధోరణి' })}</span>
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
                <tr className="border-b text-muted-foreground">
                  <th className="py-2 pr-4">{t({ en: 'Mandi', te: 'మండి' })}</th>
                  <th className="py-2 pr-4">{t({ en: 'Modal Price', te: 'మోడల్ ధర' })}</th>
                  <th className="py-2 pr-4">{t({ en: '7d Forecast Mid', te: '7 రోజుల అంచనా' })}</th>
                  <th className="py-2 pr-4">{t({ en: '7d Change', te: '7 రోజుల మార్పు' })}</th>
                  <th className="py-2">{t({ en: 'Signal', te: 'సూచన' })}</th>
                </tr>
              </thead>
              <tbody>
                {selected.markets.map((m) => {
                  const lastFc = m.forecast[6]
                  const chg = Number(weekChangePct(m).toFixed(1))
                  const { signal: mSignal } = readSupply(m)
                  return (
                    <tr key={m.id} className="border-b last:border-0">
                      <td className="py-3 pr-4 font-semibold">{t(m.name)}</td>
                      <td className="py-3 pr-4 tabular-nums">{rupees(todayPrice(m))}</td>
                      <td className="py-3 pr-4 tabular-nums">{rupees(lastFc.mid)}</td>
                      <td className="py-3 pr-4 tabular-nums">{chg >= 0 ? `+${chg}%` : `${chg}%`}</td>
                      <td className="py-3 capitalize">{mSignal}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6 rounded-md border bg-card p-6">
          <h2 className="text-xl font-bold">{t({ en: 'Four Levels of Analytics (Ch 9.1)', te: 'విశ్లేషణ యొక్క 4 స్థాయిలు (Ch 9.1)' })}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {ANALYTICS_LEVELS.map((item) => (
              <div key={item.level.en} className="rounded-md border p-4">
                <strong className="text-base">{t(item.level)}</strong>
                <p className="mt-1 text-sm text-muted-foreground">{t(item.question)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-md border bg-secondary p-6 text-sm">
          <h2 className="text-lg font-bold">{t({ en: 'Power BI Desktop Setup (Ch 9)', te: 'Power BI డెస్క్‌టాప్ సెటప్' })}</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
            <li>Click <strong>Export Power BI CSV (DEMO)</strong> above (or use your cleaned AGMARKNET CSV).</li>
            <li>Open <strong>Power BI Desktop → Get Data → Text/CSV</strong> and load <code>agrimarket_powerbi_demo.csv</code>.</li>
            <li>Create DAX measure: <code>Supply Index = DIVIDE(AVERAGE(arrivals), AVERAGE(usual_arrivals))</code>.</li>
            <li>Add visuals: Line chart (Price over Date), Clustered Bar (Arrivals vs Usual), Matrix (Crop × Mandi), KPI Card (Supply Index).</li>
          </ol>
        </section>
      </div>
    </main>
  )
}
