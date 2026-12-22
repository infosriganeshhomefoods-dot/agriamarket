import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { BadgeCheck, Clock } from 'lucide-react'
import { toast } from 'sonner'
import {
  CropPicker,
  ListenButton,
  NumberField,
  parseQuantity,
} from '@/components/site/controls'
import { Ledger } from '@/components/site/ledger'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  buyers,
  CROP_IDS,
  crops,
  type Buyer,
  type Crop,
  type CropId,
  type Market,
} from '@/data/fixtures'
import {
  directTransport,
  rankBuyers,
  settleSale,
  todayPrice,
} from '@/lib/decisions'
import { count, longDate, rupees } from '@/lib/format'
import { useAuth } from '@/lib/auth'
import { useLang, type Text } from '@/lib/i18n'
import { useLiveMarketData } from '@/lib/useLiveMarketData'
import { s } from '@/lib/strings'
import { cn } from '@/lib/utils'

type SellSearch = { crop?: CropId; mandi?: string }

export const Route = createFileRoute('/sell')({
  validateSearch: (search: Record<string, unknown>): SellSearch => ({
    crop: CROP_IDS.find((id) => id === search.crop),
    mandi: typeof search.mandi === 'string' ? search.mandi : undefined,
  }),
  head: () => ({ meta: [{ title: 'Compare buyers | AgriMarket' }] }),
  component: SellPage,
})

const MANDI_PACKING_PER_QUINTAL = 30
const DIRECT_PACKING_PER_QUINTAL = 40

function SellPage() {
  const { t } = useLang()
  const search = Route.useSearch()
  const { user, apiFetch } = useAuth()
  const live = useLiveMarketData(search.crop ?? 'chilli')
  const [listingSaved, setListingSaved] = useState(false)
  const navigate = useNavigate()
  const [quantityText, setQuantityText] = useState('20')
  const [chosen, setChosen] = useState<string | null>(null)
  const [accepted, setAccepted] = useState<string[]>([])

  const crop = crops[search.crop ?? 'tomato']
  const market =
    crop.markets.find((m) => m.id === search.mandi) ?? crop.markets[0]
  const parsed = parseQuantity(quantityText)
  const quantity = parsed ?? 20

  const all = buyers[crop.id]
  const ranked = rankBuyers(
    all.filter((buyer) => buyer.verifiedOn),
    quantity,
  )
  const waiting = all.filter((buyer) => !buyer.verifiedOn)
  const buyer =
    ranked.find((row) => row.buyer.id === chosen)?.buyer ?? ranked[0].buyer
  const sold = Math.min(quantity, buyer.wantedQty)

  const show = (next: SellSearch) =>
    void navigate({ to: '/sell', search: next, resetScroll: false })

  return (
    <>
      <SampleNotice />
      {live.connected && (
        <div className="border-b bg-emerald-50 px-4 py-2 text-xs text-emerald-950 sm:px-6">
          <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Live Marketplace Feed (MongoDB Atlas):</strong> {live.prices.length} dataset price rows · {live.requirements.length} verified buyer requirements
            </span>
            {user?.role === 'farmer' && (
              <button
                type="button"
                disabled={listingSaved}
                onClick={async () => {
                  const cid = search.crop ?? 'chilli'
                  const m = crops[cid].markets[0]
                  await apiFetch('/listings', {
                    method: 'POST',
                    body: JSON.stringify({
                      crop: cid,
                      quantity: 20,
                      expectedPrice: todayPrice(m),
                    }),
                  })
                  setListingSaved(true)
                  toast.success('Listing saved to MongoDB Atlas')
                }}
                className="rounded bg-emerald-700 px-2.5 py-1 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {listingSaved ? 'Listing Saved in Atlas' : 'Publish 20q Listing to Atlas'}
              </button>
            )}
          </div>
        </div>
      )}
      <main className="mx-auto max-w-content px-4 py-8 sm:px-6 lg:py-12">
        <h1 className="title-lg">{t(s.sellTitle)}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t(s.sellBody)}</p>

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
            error={parsed === null ? t(s.quantityError) : undefined}
          />
        </div>

        <div
          className={cn(
            'mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.15fr] lg:items-start',
            parsed === null && 'opacity-50',
          )}
        >
          <fieldset className="min-w-0">
            <legend className="title-md font-bold">{t(s.offers)}</legend>
            <p className="text-sm text-muted-foreground">{t(s.offersHint)}</p>
            <div className="mt-4 space-y-2">
              {ranked.map((row) => (
                <OfferOption
                  key={row.buyer.id}
                  buyer={row.buyer}
                  score={row.score}
                  selected={row.buyer.id === buyer.id}
                  accepted={accepted.includes(row.buyer.id)}
                  onSelect={() => setChosen(row.buyer.id)}
                />
              ))}
            </div>
            {waiting.map((pending) => (
              <div
                key={pending.id}
                className="mt-2 rounded-md border border-dashed border-input px-4 py-4"
              >
                <strong>{t(pending.name)}</strong>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                  <Clock aria-hidden className="size-4" />
                  {t(s.notVerified)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t(s.notVerifiedBody)}
                </p>
              </div>
            ))}
          </fieldset>

          <Weighing
            key={`${crop.id}-${market.id}-${buyer.id}-${sold}`}
            crop={crop}
            market={market}
            buyer={buyer}
            quantity={quantity}
            sold={sold}
            accepted={accepted.includes(buyer.id)}
            blocked={parsed === null}
            onAccept={() => {
              setAccepted((ids) => [...ids, buyer.id])
              toast.success(t(s.acceptedToast))
            }}
          />
        </div>
      </main>
    </>
  )
}

function OfferOption({
  buyer,
  score,
  selected,
  accepted,
  onSelect,
}: {
  buyer: Buyer
  score: number
  selected: boolean
  accepted: boolean
  onSelect: () => void
}) {
  const { lang, t } = useLang()
  const detail: Text = {
    en: `${buyer.place.en}, ${buyer.distanceKm} km. Wants ${count(buyer.wantedQty)} quintals.`,
    te: `${buyer.place.te}, ${buyer.distanceKm} కి.మీ. ${count(buyer.wantedQty)} క్వింటాళ్లు కావాలి.`,
  }
  return (
    <label
      className={cn(
        'grid cursor-pointer grid-cols-[1fr_auto] gap-x-4 rounded-md border-2 bg-card px-4 py-4 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/40',
        selected ? 'border-primary' : 'border-transparent hover:border-border',
      )}
    >
      <input
        type="radio"
        name="offer"
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="min-w-0">
        <strong className="block leading-snug">{t(buyer.name)}</strong>
        <span className="mt-1 block text-sm text-muted-foreground">
          {t(detail)}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-sm text-leaf">
          <BadgeCheck aria-hidden className="size-4" />
          {t(accepted ? s.accepted : s.verified)}
          {!accepted &&
            buyer.verifiedOn &&
            `, ${longDate(buyer.verifiedOn, lang)}`}
        </span>
      </span>
      <span className="text-right">
        <strong className="block text-xl tabular-nums">
          {rupees(buyer.price)}
        </strong>
        <span className="block text-xs text-muted-foreground">
          {t(s.perQuintal)}
        </span>
        <span className="mt-1.5 block text-sm tabular-nums">
          {Math.round(score * 100)}% {t(s.match)}
        </span>
      </span>
    </label>
  )
}

function parseCost(text: string, max = Infinity) {
  const value = Number(text)
  return text.trim() !== '' && value >= 0 && value <= max ? value : null
}

function Weighing({
  crop,
  market,
  buyer,
  quantity,
  sold,
  accepted,
  blocked,
  onAccept,
}: {
  crop: Crop
  market: Market
  buyer: Buyer
  quantity: number
  sold: number
  accepted: boolean
  blocked: boolean
  onAccept: () => void
}) {
  const { t } = useLang()
  const [costs, setCosts] = useState({
    commission: '6',
    toMandi: String(Math.round(market.transport * sold)),
    toBuyer: String(directTransport(buyer.distanceKm, sold)),
    growing: String(Math.round(crop.cultivationCost * sold)),
  })
  const edit = (key: keyof typeof costs) => (value: string) =>
    setCosts((current) => ({ ...current, [key]: value }))

  const commission = parseCost(costs.commission, 100)
  const toMandi = parseCost(costs.toMandi)
  const toBuyer = parseCost(costs.toBuyer)
  const growing = parseCost(costs.growing)
  const invalid = [commission, toMandi, toBuyer, growing].includes(null)
  const costError = (value: number | null) =>
    value === null ? t(s.costError) : undefined

  const mandi = {
    price: todayPrice(market),
    commissionPct: commission ?? 0,
    transport: toMandi ?? 0,
    packing: MANDI_PACKING_PER_QUINTAL * sold,
  }
  const direct = {
    price: buyer.price,
    commissionPct: 0,
    transport: toBuyer ?? 0,
    packing: DIRECT_PACKING_PER_QUINTAL * sold,
  }
  const gap = Math.round(
    settleSale({ ...direct, qty: sold }).net -
      settleSale({ ...mandi, qty: sold }).net,
  )
  const amount = rupees(Math.abs(gap))

  const verdict: Text =
    gap > 0
      ? {
          en: `This buyer leaves you ${amount} more`,
          te: `ఈ కొనుగోలుదారుతో ${amount} ఎక్కువ మిగులుతుంది`,
        }
      : gap < 0
        ? {
            en: `The mandi leaves you ${amount} more`,
            te: `మార్కెట్‌లో అమ్మితే ${amount} ఎక్కువ మిగులుతుంది`,
          }
        : {
            en: 'Both leave you with the same amount',
            te: 'రెండింటిలోనూ ఒకే మొత్తం మిగులుతుంది',
          }
  const basis: Text =
    sold < quantity
      ? {
          en: `This buyer takes ${count(sold)} of your ${count(quantity)} quintals, so both sides are worked out on ${count(sold)}.`,
          te: `ఈ కొనుగోలుదారు మీ ${count(quantity)} క్వింటాళ్లలో ${count(sold)} మాత్రమే తీసుకుంటారు. అందుకే రెండు వైపులా ${count(sold)} క్వింటాళ్లకే లెక్కించాం.`,
        }
      : {
          en: `Worked out on ${count(sold)} quintals, after every cost below.`,
          te: `${count(sold)} క్వింటాళ్లకు, కింది ఖర్చులన్నీ పోగా.`,
        }

  return (
    <section className="min-w-0 lg:sticky lg:top-6">
      <div
        aria-live="polite"
        className={cn(
          'rounded-t-md bg-brinjal px-5 py-6 text-white sm:px-7',
          invalid && 'opacity-60',
        )}
      >
        <h2 className="title-lg">{t(verdict)}</h2>
        <p className="mt-2 text-white/90">{t(basis)}</p>
      </div>
      <Ledger
        qty={sold}
        cultivation={growing ?? 0}
        mandi={mandi}
        direct={direct}
      />

      <details className="border-b bg-card px-3 sm:px-4">
        <summary className="min-h-12 cursor-pointer py-3 font-medium text-primary underline-offset-4 hover:underline">
          {t(s.editCosts)}
        </summary>
        <div className="grid gap-4 pt-1 pb-5 sm:grid-cols-2">
          <NumberField
            id="commission"
            label={t(s.commissionPct)}
            value={costs.commission}
            onChange={edit('commission')}
            error={costError(commission)}
          />
          <NumberField
            id="growing"
            label={t(s.growingTotal)}
            value={costs.growing}
            onChange={edit('growing')}
            error={costError(growing)}
          />
          <NumberField
            id="to-mandi"
            label={t(s.mandiTransport)}
            value={costs.toMandi}
            onChange={edit('toMandi')}
            error={costError(toMandi)}
          />
          <NumberField
            id="to-buyer"
            label={t(s.directTransport)}
            value={costs.toBuyer}
            onChange={edit('toBuyer')}
            error={costError(toBuyer)}
          />
        </div>
      </details>

      <div className="mt-5 flex flex-wrap gap-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button
              className="h-12 px-6 text-base"
              disabled={accepted || invalid || blocked}
            >
              {t(accepted ? s.accepted : s.accept)}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t(s.confirmTitle)}</DialogTitle>
              <DialogDescription className="text-base">
                {t(buyer.name)}: {count(sold)} × {rupees(buyer.price)}.{' '}
                {t(s.confirmBody)}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" className="h-12 px-5 text-base">
                  {t(s.cancel)}
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button className="h-12 px-5 text-base" onClick={onAccept}>
                  {t(s.accept)}
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <ListenButton text={`${t(verdict)}. ${t(basis)}`} />
      </div>
    </section>
  )
}
