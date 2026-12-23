import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, TriangleAlert } from 'lucide-react'
import { ArrivalsChart, DriverBars, PriceChart } from '@/components/site/charts'
import { LiveMandiBoard } from '@/components/site/LiveMandiBoard'
import { DlForecast } from '@/components/site/DlForecast'
import {
  CropPicker,
  ListenButton,
  NumberField,
  parseQuantity,
} from '@/components/site/controls'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import {
  AS_OF,
  CROP_IDS,
  crops,
  type Crop,
  type CropId,
  type Market,
} from '@/data/fixtures'
import {
  compareWaiting,
  readShock,
  readSupply,
  todayPrice,
  weekChangePct,
} from '@/lib/decisions'
import {
  count,
  longDate,
  rupees,
  shortDate,
  signedPct,
  weekday,
} from '@/lib/format'
import { useLang, type Text } from '@/lib/i18n'
import { useLiveMarketData } from '@/lib/useLiveMarketData'
import { s, signalText } from '@/lib/strings'
import { cn } from '@/lib/utils'

type MarketSearch = { crop?: CropId; mandi?: string }

export const Route = createFileRoute('/market')({
  validateSearch: (search: Record<string, unknown>): MarketSearch => ({
    crop: CROP_IDS.find((id) => id === search.crop),
    mandi: typeof search.mandi === 'string' ? search.mandi : undefined,
  }),
  head: () => ({ meta: [{ title: '7-day prices | AgriMarket' }] }),
  component: MarketPage,
})

function MarketPage() {
  const { t } = useLang()
  const search = Route.useSearch()
  const navigate = useNavigate()
  const [quantityText, setQuantityText] = useState('20')

  const crop = crops[search.crop ?? 'tomato']
  const market =
    crop.markets.find((m) => m.id === search.mandi) ?? crop.markets[0]
  const quantity = parseQuantity(quantityText)
  const live = useLiveMarketData(crop.id)
  const latestWeather = live.weather[0]

  const show = (next: MarketSearch) =>
    void navigate({ to: '/market', search: next, resetScroll: false })

  return (
    <>
      <SampleNotice />
      {live.connected && (
        <div className="border-b bg-emerald-50 px-4 py-2 text-xs text-emerald-950 sm:px-6">
          <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Live Dataset Feed (MongoDB Atlas):</strong> {live.prices.length} price rows for {crop.id}
              {live.prices[0] ? ` · Latest: ${live.prices[0].market} ${rupees(live.prices[0].modalPrice)} (${live.prices[0].source})` : ''}
            </span>
            {latestWeather && (
              <span>
                <strong>Open-Meteo ({latestWeather.district}):</strong> {latestWeather.tempMin}–{latestWeather.tempMax}°C · Rain {latestWeather.rainfallMm} mm
              </span>
            )}
          </div>
        </div>
      )}
      <main className="mx-auto max-w-content px-4 py-8 sm:px-6 lg:py-12">
        <h1 className="title-lg">{t(s.marketTitle)}</h1>

        <LiveMandiBoard crop={crop.id} />
        <DlForecast />

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr_1fr] lg:items-start">
          <CropPicker value={crop.id} onChange={(id) => show({ crop: id })} />
          <div>
            <label htmlFor="mandi" className="mb-2 block text-sm font-medium">
              {t(s.mandi)}
            </label>
            <select
              id="mandi"
              className="field"
              value={market.id}
              onChange={(event) =>
                show({ crop: crop.id, mandi: event.target.value })
              }
            >
              {crop.markets.map((m) => (
                <option key={m.id} value={m.id}>
                  {t(m.name)}
                </option>
              ))}
            </select>
          </div>
          <NumberField
            id="quantity"
            label={t(s.quantity)}
            value={quantityText}
            onChange={setQuantityText}
            error={quantity === null ? t(s.quantityError) : undefined}
          />
        </div>

        <Advice
          crop={crop}
          market={market}
          quantity={quantity ?? 20}
          stale={quantity === null}
        />

        <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[1.75fr_1fr]">
          <div className="min-w-0">
            <PriceChart key={`${crop.id}-${market.id}`} market={market} />
            <ForecastTable market={market} />
          </div>
          <DriverBars market={market} />
        </div>

        <div className="mt-12 grid gap-x-12 gap-y-10 border-t pt-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="min-w-0">
            <ArrivalsChart key={`${crop.id}-${market.id}`} market={market} />
            <SupplyNote market={market} />
          </div>
          <MarketTable
            crop={crop}
            current={market.id}
            onPick={(id) => show({ crop: crop.id, mandi: id })}
          />
        </div>
      </main>
    </>
  )
}

function buildAdvice(crop: Crop, market: Market, quantity: number) {
  const { best, sellNow } = compareWaiting(crop, market, quantity)
  const last = market.forecast[6]
  const qty = count(quantity)
  const price = rupees(todayPrice(market))
  const low = rupees(last.low)
  const high = rupees(last.high)

  const headline: Text = sellNow
    ? { en: 'Selling now looks better', te: 'ఇప్పుడే అమ్మడం మేలు' }
    : {
        en: `Waiting until ${weekday(best.date, 'en')} may pay more`,
        te: `${weekday(best.date, 'te')} వరకు ఆగితే ఎక్కువ రావచ్చు`,
      }

  const wait = Math.abs(best.gain)
  const loss = Math.abs(best.gainIfLow)
  const body: Text = sellNow
    ? {
        en: `If you hold ${qty} quintals, even the best day ahead leaves you about ${rupees(wait)} worse off once weight loss and storage are counted.`,
        te: `${qty} క్వింటాళ్లు నిల్వ ఉంచితే, బరువు తగ్గడం, నిల్వ ఖర్చు కలిపి చూస్తే మంచి రోజున కూడా సుమారు ${rupees(wait)} నష్టం రావచ్చు.`,
      }
    : {
        en: `On ${qty} quintals you could gain about ${rupees(best.gain)} after storage and weight loss. If the price lands at the low end, you would ${best.gainIfLow < 0 ? 'lose' : 'still gain'} about ${rupees(loss)}.`,
        te: `${qty} క్వింటాళ్లకు నిల్వ ఖర్చు, బరువు తగ్గుదల పోగా సుమారు ${rupees(best.gain)} ఎక్కువ రావచ్చు. ధర కనిష్ఠ స్థాయికి వస్తే సుమారు ${rupees(loss)} ${best.gainIfLow < 0 ? 'నష్టం రావచ్చు' : 'లాభమే వస్తుంది'}.`,
      }

  const spoken: Text = {
    en: `${crop.name.en}, ${market.name.en}. Today's price is ${price} per quintal. In 7 days it may be between ${low} and ${high}. ${headline.en}. ${body.en}`,
    te: `${crop.name.te}, ${market.name.te}. ఈ రోజు ధర క్వింటాల్‌కు ${price}. 7 రోజుల్లో ${low} నుంచి ${high} మధ్య ఉండవచ్చు. ${headline.te}. ${body.te}`,
  }
  return { headline, body, spoken, price, low, high }
}

function Advice({
  crop,
  market,
  quantity,
  stale,
}: {
  crop: Crop
  market: Market
  quantity: number
  stale: boolean
}) {
  const { lang, t } = useLang()
  const advice = buildAdvice(crop, market, quantity)
  const shock = readShock(market)
  const change = Math.abs(shock.pct).toFixed(0)
  const shockBody: Text = {
    en: `The forecast is ${change}% ${shock.pct < 0 ? 'below' : 'above'} today’s price in 7 days.`,
    te: `7 రోజుల్లో ధర ఈ రోజు కంటే ${change}% ${shock.pct < 0 ? 'తగ్గవచ్చు' : 'పెరగవచ్చు'}.`,
  }

  return (
    <section
      aria-live="polite"
      className={cn(
        'mt-8 overflow-hidden rounded-md bg-brinjal text-white transition-opacity motion-reduce:transition-none',
        stale && 'opacity-50',
      )}
    >
      {shock.alert && (
        <p className="flex items-start gap-3 bg-destructive px-5 py-3 sm:px-8">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <span>
            <strong>{t(s.shockTitle)}.</strong> {t(shockBody)}
          </span>
        </p>
      )}
      <div className="grid gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[1.6fr_1fr] lg:gap-14 lg:py-10">
        <div>
          <h2 className="title-lg">{t(advice.headline)}</h2>
          <p className="mt-3 max-w-reading text-lg text-white/90">
            {t(advice.body)}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ListenButton text={t(advice.spoken)} />
            <Button
              asChild
              className="h-12 bg-marigold px-5 text-base font-semibold text-brinjal hover:bg-marigold/90 has-[>svg]:px-5"
            >
              <Link to="/sell" search={{ crop: crop.id, mandi: market.id }}>
                {t(s.goSell)}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-6 lg:grid-cols-1 lg:border-l lg:border-white/20 lg:pl-10">
          <div>
            <dt className="text-sm text-white/80">
              {t(s.today)}, {t(s.perQuintal)}
            </dt>
            <dd className="text-4xl font-bold tabular-nums">{advice.price}</dd>
          </div>
          <div>
            <dt className="text-sm text-white/80">
              {t(s.forecast)}, {shortDate(market.forecast[6].date, lang)}
            </dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {advice.low} – {advice.high}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function ForecastTable({ market }: { market: Market }) {
  const { lang, t } = useLang()
  return (
    <>
      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-primary underline-offset-4 hover:underline">
          {t(s.showTable)}
        </summary>
        <table className="mt-2 w-full border-collapse text-right">
          <thead>
            <tr className="border-b-2 border-foreground text-sm">
              <th scope="col" className="py-2 text-left font-medium">
                {t(s.day)}
              </th>
              <th scope="col" className="py-2 font-medium">
                {t(s.low)}
              </th>
              <th scope="col" className="py-2 font-medium">
                {t(s.middle)}
              </th>
              <th scope="col" className="py-2 font-medium">
                {t(s.high)}
              </th>
            </tr>
          </thead>
          <tbody>
            {market.forecast.map((day) => (
              <tr key={day.date} className="border-b">
                <th scope="row" className="py-2 text-left font-normal">
                  {weekday(day.date, lang)}, {shortDate(day.date, lang)}
                </th>
                <td>{rupees(day.low)}</td>
                <td className="font-semibold">{rupees(day.mid)}</td>
                <td>{rupees(day.high)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="mt-2 text-sm text-muted-foreground">
        {longDate(AS_OF, lang)}. {t(s.modelNote)}
      </p>
    </>
  )
}

function SupplyNote({ market }: { market: Market }) {
  const { t } = useLang()
  const { index, signal } = readSupply(market)
  const compared: Text = {
    en: `Last week’s arrivals were ${Math.round(index * 100)}% of usual.`,
    te: `గత వారం సరుకు రాక సాధారణంలో ${Math.round(index * 100)}%.`,
  }
  return (
    <div className="mt-4 rounded-md bg-secondary px-5 py-4">
      <strong className="text-lg">{t(signalText[signal].title)}</strong>
      <p className="mt-1">
        {t(compared)} {t(signalText[signal].body)}
      </p>
    </div>
  )
}

function MarketTable({
  crop,
  current,
  onPick,
}: {
  crop: Crop
  current: string
  onPick: (id: string) => void
}) {
  const { t } = useLang()
  const rows = crop.markets.map((m) => ({
    market: m,
    after: todayPrice(m) - m.transport,
  }))
  const best = Math.max(...rows.map((row) => row.after))
  return (
    <section className="min-w-0">
      <h2 className="title-md">{t(s.marketsTitle)}</h2>
      <p className="text-sm text-muted-foreground">
        {t(s.today)}, {t(s.perQuintal)}
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-right">
          <thead>
            <tr className="border-b-2 border-foreground align-bottom text-sm">
              <th scope="col" className="py-2 pr-3 text-left font-medium">
                {t(s.mandi)}
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                {t(s.today)}
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                {t(s.weekChange)}
              </th>
              <th
                scope="col"
                className="hidden px-2 py-2 font-medium sm:table-cell"
              >
                {t(s.transport)}
              </th>
              <th scope="col" className="py-2 pl-2 font-medium">
                {t(s.afterTransport)}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ market, after }) => (
              <tr
                key={market.id}
                className={cn(
                  'border-b',
                  market.id === current && 'bg-secondary',
                )}
              >
                <th scope="row" className="pr-3 text-left font-normal">
                  <button
                    type="button"
                    onClick={() => onPick(market.id)}
                    aria-pressed={market.id === current}
                    className="min-h-12 px-2 text-left font-semibold text-primary underline decoration-primary/40 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
                  >
                    {t(market.name)}
                  </button>
                </th>
                <td className="px-2">{rupees(todayPrice(market))}</td>
                <td className="px-2">{signedPct(weekChangePct(market))}</td>
                <td className="hidden px-2 sm:table-cell">
                  {rupees(market.transport)}
                </td>
                <td className="py-2 pl-2">
                  <strong>{rupees(after)}</strong>
                  {after === best && (
                    <span className="block text-xs text-leaf">
                      {t(s.bestToday)}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
