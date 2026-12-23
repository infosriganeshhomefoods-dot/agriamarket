import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Activity, ArrowRight } from 'lucide-react'
import { cropPhoto } from '@/components/site/controls'
import { Ledger } from '@/components/site/ledger'
import { Button } from '@/components/ui/button'
import { CROP_IDS, crops, workedExample } from '@/data/fixtures'
import { API_BASE } from '@/lib/auth'
import { todayPrice } from '@/lib/decisions'
import { rupees } from '@/lib/format'
import { useLang } from '@/lib/i18n'
import { journey, s } from '@/lib/strings'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({
  component: Home,
})

type LiveMonitor = {
  checkedAt: string
  backend: string
  aiService: string
  counts: { prices: number; weather: number; listings: number; readings: number }
  latestWeather: Array<{ district: string; tempMin: number; tempMax: number; rainfallMm: number }>
}

type TickerItem = {
  state: string
  commodity: string
  modalPrice: number
  market: string
  date: string
}

function Home() {
  const [live, setLive] = useState<LiveMonitor | null>(null)
  const [ticker, setTicker] = useState<TickerItem[]>([])

  useEffect(() => {
    let active = true
    const poll = async () => {
      try {
        const [res, tRes] = await Promise.all([
          fetch(`${API_BASE}/monitoring/live`),
          fetch(`${API_BASE}/mandi/ticker`),
        ])
        if (res.ok && active) {
          setLive((await res.json()) as LiveMonitor)
        }
        if (tRes.ok && active) {
          const tJson = (await tRes.json()) as { items?: TickerItem[] }
          setTicker(tJson.items ?? [])
        }
      } catch {
        // Keep UI usable when backend is stopped
      }
    }
    void poll()
    const timer = setInterval(() => void poll(), 15000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  return (
    <main>
      <QuickAppBar />
      {ticker.length > 0 && (
        <div className="border-b bg-amber-50/70 px-4 py-2">
          <div className="mx-auto flex max-w-content gap-3 overflow-x-auto text-xs">
            <span className="shrink-0 font-bold text-amber-900">LIVE MANDI TICKER:</span>
            {ticker.map((t) => (
              <Link
                key={`${t.state}-${t.commodity}`}
                to="/market"
                className="shrink-0 rounded-full border border-amber-200 bg-white px-2.5 py-0.5 font-medium hover:bg-amber-100"
              >
                {t.commodity.toUpperCase()} ({t.state === 'Andhra Pradesh' ? 'AP' : 'TG'}):{' '}
                <strong className="text-emerald-800">{rupees(t.modalPrice)}/q</strong>
              </Link>
            ))}
          </div>
        </div>
      )}
      <Hero />
      <LiveMonitoringStrip live={live} />
      <CropStrip />
      <WorkedExample />
      <Journey />
    </main>
  )
}

function QuickAppBar() {
  const { t } = useLang()
  const quickCards = [
    { to: '/market', emoji: '🍅', title: { en: 'Live Prices', te: 'ధరలు' }, tag: 'AP & TG', bg: 'bg-orange-50 border-orange-200' },
    { to: '/sell', emoji: '🚚', title: { en: 'Direct Sell', te: 'అమ్మకం' }, tag: '0% Fee', bg: 'bg-emerald-50 border-emerald-200' },
    { to: '/health', emoji: '🌿', title: { en: 'Leaf AI', te: 'ఆరోగ్యం' }, tag: 'CNN + Soil', bg: 'bg-lime-50 border-lime-200' },
    { to: '/storage', emoji: '❄️', title: { en: 'Cold Storage', te: 'నిల్వ' }, tag: 'Nearby', bg: 'bg-sky-50 border-sky-200' },
    { to: '/insurance', emoji: '🛡️', title: { en: 'PMFBY', te: 'బీమా' }, tag: 'Assist', bg: 'bg-amber-50 border-amber-200' },
    { to: '/analytics', emoji: '📊', title: { en: 'Power BI', te: 'అనలిటిక్స్' }, tag: '10 Pages', bg: 'bg-purple-50 border-purple-200' },
  ] as const

  return (
    <section className="border-b bg-background px-4 py-3 sm:px-6">
      <div className="mx-auto max-w-content">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t({ en: "What's on your farm today?", te: 'ఈ రోజు మీ పంటకు ఏమి కావాలి?' })}
        </p>
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {quickCards.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className={cn(
                'flex min-w-[104px] shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 text-center shadow-xs transition-transform active:scale-95',
                c.bg,
              )}
            >
              <span className="text-2xl leading-none">{c.emoji}</span>
              <span className="mt-1.5 text-xs font-bold text-foreground">{t(c.title)}</span>
              <span className="mt-0.5 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                {c.tag}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function LiveMonitoringStrip({ live }: { live: LiveMonitor | null }) {
  return (
    <section className="border-b bg-card px-4 py-5 sm:px-6">
      <div className="mx-auto max-w-content">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
            <Activity className="size-4" />
            Real-Time System &amp; Dataset Monitoring (Auto-Refresh 15s)
          </h2>
          <span className="text-xs text-muted-foreground">
            {live ? `Last synced: ${new Date(live.checkedAt).toLocaleTimeString()}` : 'Offline DEMO mode (start backend on :5000 for live telemetry)'}
          </span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="animate-fade-up rounded-md bg-emerald-600/95 p-3.5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <p className="text-[11px] font-semibold uppercase text-white/85">MongoDB Price Rows</p>
            <p className="mt-0.5 text-2xl font-bold tabular-nums">{live ? live.counts.prices : 'DEMO'}</p>
          </div>
          <div className="animate-fade-up rounded-md bg-amber-600/95 p-3.5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <p className="text-[11px] font-semibold uppercase text-white/85">Open-Meteo Weather Rows (LIVE)</p>
            <p className="mt-0.5 text-2xl font-bold tabular-nums">{live ? live.counts.weather : 'DEMO'}</p>
          </div>
          <div className="animate-fade-up rounded-md bg-teal-600/95 p-3.5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <p className="text-[11px] font-semibold uppercase text-white/85">Active Farmer Listings</p>
            <p className="mt-0.5 text-2xl font-bold tabular-nums">{live ? live.counts.listings : '0'}</p>
          </div>
          <div className="animate-fade-up rounded-md bg-pink-600/95 p-3.5 text-white shadow-md backdrop-blur-md transition-transform hover:-translate-y-0.5">
            <p className="text-[11px] font-semibold uppercase text-white/85">AI Engine Status</p>
            <p className="mt-0.5 text-2xl font-bold uppercase">{live ? live.aiService : 'offline'}</p>
          </div>
        </div>
        {live && live.latestWeather.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {live.latestWeather.slice(0, 5).map((w) => (
              <span key={w.district} className="rounded border bg-secondary/50 px-2.5 py-1">
                <strong>{w.district}:</strong> {w.tempMin}–{w.tempMax}°C · Rain {w.rainfallMm}mm
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

const heroImage = (width: number) =>
  import.meta.env.DEV
    ? '/img/hero-chilli-yard.jpg'
    : `/.netlify/images?url=/img/hero-chilli-yard.jpg&w=${width}&fm=webp`

function Hero() {
  const { t } = useLang()
  const market = crops.chilli.markets[0]
  const last = market.forecast[6]
  return (
    <section className="overflow-hidden bg-brinjal text-white">
      <div className="mx-auto grid max-w-content lg:grid-cols-[1.15fr_1fr]">
        <div className="px-4 pt-10 pb-24 sm:px-6 lg:py-24 lg:pr-16">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-marigold">
            AgriMarket Intelligence AI · Final Year Project
          </p>
          <h1 className="title-xl">{t(s.heroTitle)}</h1>
          <p className="mt-6 max-w-[34rem] text-lg text-white/85">
            {t(s.heroBody)}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button
              asChild
              className="h-13 bg-marigold px-6 text-base has-[>svg]:px-6 font-semibold text-brinjal hover:bg-marigold/90"
            >
              <Link to="/market">
                {t(s.heroCta)}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-13 border border-white/40 px-6 text-base has-[>svg]:px-6 text-white hover:bg-white/10 hover:text-white"
            >
              <Link to="/ai-agents">{t({ en: 'Explore AI Agents', te: 'AI ఏజెంట్లను చూడండి' })}</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-13 border border-white/40 px-6 text-base has-[>svg]:px-6 text-white hover:bg-white/10 hover:text-white"
            >
              <Link to="/sell">{t(s.heroCta2)}</Link>
            </Button>
          </div>
        </div>
        <div className="relative min-h-[24rem] lg:min-h-[38rem]">
          <img
            src={heroImage(895)}
            srcSet={`${heroImage(480)} 480w, ${heroImage(895)} 895w`}
            sizes="(min-width: 64rem) 36rem, 100vw"
            alt={t(s.heroAlt)}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover lg:right-auto lg:w-[max(100%,calc(50vw-2rem))]"
          />
          <Link
            to="/market"
            search={{ crop: 'chilli' }}
            className="slip-in absolute -top-14 left-4 w-64 rounded-md bg-card p-5 text-foreground shadow-xl outline-none focus-visible:ring-4 focus-visible:ring-marigold sm:left-6 lg:top-auto lg:bottom-12 lg:-left-16 lg:w-72"
          >
            <span className="flex items-baseline justify-between gap-3">
              <strong className="text-lg">{t(crops.chilli.name)}</strong>
              <span className="text-sm text-muted-foreground">
                {t(market.name)}
              </span>
            </span>
            <span className="mt-3 block text-4xl font-bold tabular-nums">
              {rupees(todayPrice(market))}
            </span>
            <span className="block text-sm text-muted-foreground">
              {t(s.today)}, {t(s.perQuintal)}
            </span>
            <span className="mt-3 block border-t pt-3 text-sm">
              {t(s.forecast)}, 7 {t({ en: 'days', te: 'రోజులు' })}
              <strong className="block text-base tabular-nums">
                {rupees(last.low)} – {rupees(last.high)}
              </strong>
            </span>
            <span className="mt-2 inline-block bg-marigold px-1.5 text-xs font-medium text-brinjal">
              {t(s.sample)}
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}

function CropStrip() {
  const { t } = useLang()
  return (
    <section className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:py-24">
      <h2 className="title-lg">{t(s.cropsTitle)}</h2>
      <ul className="mt-8 grid gap-1 overflow-hidden rounded-md md:grid-cols-5">
        {CROP_IDS.map((id) => {
          const market = crops[id].markets[0]
          return (
            <li key={id}>
              <Link
                to="/market"
                search={{ crop: id }}
                className="group flex h-28 items-end bg-muted outline-none focus-visible:ring-4 focus-visible:ring-marigold focus-visible:ring-inset md:h-96"
                style={cropPhoto(id)}
              >
                <span className="flex w-full items-baseline justify-between gap-3 bg-brinjal/90 px-4 py-3 text-white group-hover:bg-brinjal md:block">
                  <strong className="text-lg">{t(crops[id].name)}</strong>
                  <span className="block text-sm">
                    {rupees(todayPrice(market))}, {t(market.name)}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">{t(s.sampleNotice)}</p>
    </section>
  )
}

function WorkedExample() {
  const { t } = useLang()
  const { qty, cultivation, mandi, direct } = workedExample
  return (
    <section className="bg-secondary">
      <div className="mx-auto grid max-w-content gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-24">
        <div>
          <h2 className="title-lg">{t(s.exampleTitle)}</h2>
          <p className="mt-5 text-lg">{t(s.exampleBody)}</p>
          <Button asChild className="mt-7 h-12 px-6 text-base has-[>svg]:px-6">
            <Link to="/sell">
              {t(s.exampleCta)}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
        <div>
          <Ledger
            qty={qty}
            cultivation={cultivation}
            mandi={mandi}
            direct={direct}
          />
          <p className="mt-3 text-sm text-muted-foreground">
            {t(s.exampleNote)}
          </p>
        </div>
      </div>
    </section>
  )
}

function Journey() {
  const { t } = useLang()
  return (
    <section className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:py-24">
      <h2 className="title-lg max-w-[22ch]">{t(s.journeyTitle)}</h2>
      <ul className="mt-8 border-t">
        {journey.map((step) => {
          const row = (
            <>
              <strong className="text-xl">{t(step.title)}</strong>
              <span className="text-muted-foreground">{t(step.body)}</span>
              <span
                className={cn(
                  'flex items-center gap-2 text-sm md:justify-self-end',
                  step.to
                    ? 'font-semibold text-primary'
                    : 'text-muted-foreground',
                )}
              >
                {t(step.to ? s.open : s.planned)}
                {step.to && <ArrowRight aria-hidden className="size-4" />}
              </span>
            </>
          )
          const layout =
            'grid gap-x-10 gap-y-1 py-5 md:grid-cols-[1fr_1.5fr_8rem] md:items-baseline'
          return (
            <li key={step.title.en} className="border-b">
              {step.to ? (
                <Link
                  to={step.to}
                  className={cn(
                    layout,
                    'outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/40',
                  )}
                >
                  {row}
                </Link>
              ) : (
                <div className={layout}>{row}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
