import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AlertTriangle, MapPin, Warehouse } from 'lucide-react'
import { CropPicker, ListenButton } from '@/components/site/controls'
import { SampleNotice } from '@/components/site/shell'
import { crops, type CropId } from '@/data/fixtures'
import { rupees } from '@/lib/format'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/storage')({
  component: StoragePage,
})

const GUIDANCE: Record<CropId, { sign: { en: string; te: string }; method: { en: string; te: string }; source: string }> = {
  paddy: {
    sign: { en: 'Most grains straw coloured', te: 'దాదాపు గింజలు గడ్డి రంగులోకి మారడం' },
    method: { en: 'Dry to 12–14% moisture; clean, raised, moisture-proof storage.', te: '12–14% తేమ వరకు ఆరబెట్టి, ఎత్తైన పొడి గిడ్డంగిలో నిల్వ చేయండి.' },
    source: 'ICAR post-harvest reference (DEMO)',
  },
  maize: {
    sign: { en: 'Dry husk, hard grain', te: 'ఎండిన పొట్టు, గట్టి గింజ' },
    method: { en: 'Dry to ~12% moisture; control insects; use hermetic storage bags.', te: '12% తేమకు ఆరబెట్టి, పురుగుల నియంత్రణతో హెర్మెటిక్ సంచుల్లో నిల్వ చేయండి.' },
    source: 'ICAR post-harvest reference (DEMO)',
  },
  onion: {
    sign: { en: 'Neck fall', te: 'కాండం వాలిపోవడం' },
    method: { en: 'Cure in shade and store in ventilated structures.', te: 'నీడలో ఆరబెట్టి, గాలి తగిలేలా నిల్వ చేయండి.' },
    source: 'ICAR-DOGR reference (DEMO)',
  },
  tomato: {
    sign: { en: 'Mature green to breaker stage for distance transport', te: 'దూర రవాణా కోసం ఆకుపచ్చ-పసుపు దశ' },
    method: { en: 'Shade, crates at 12–15°C; process surplus into puree.', te: 'నీడలో క్రేట్లలో 12–15°C వద్ద ఉంచండి; మిగులును ప్యూరీగా మార్చండి.' },
    source: 'ICAR-IIHR reference (DEMO)',
  },
  chilli: {
    sign: { en: 'Fully red for dry chilli', te: 'ఎండు మిర్చి కోసం పూర్తిగా ఎర్రగా పండటం' },
    method: { en: 'Dry to ~10% moisture; keep off damp floors; cold storage for long holding.', te: '10% తేమ వరకు ఆరబెట్టి, తడి లేని నేలపై లేదా కోల్డ్ స్టోరేజీలో నిల్వ చేయండి.' },
    source: 'Spice Board / ICAR reference (DEMO)',
  },
}

const DEMO_FACILITIES = [
  { id: '1', name: 'Madanapalle Cold Room (DEMO)', type: 'cold', district: 'Annamayya', distanceKm: 6.2, contact: 'DEMO-08571-220111', verifiedAt: '2026-11-15' },
  { id: '2', name: 'Guntur Mirchi Yard Cold Storage (DEMO)', type: 'cold', district: 'Guntur', distanceKm: 9.8, contact: 'DEMO-0863-220222', verifiedAt: '2026-11-10' },
  { id: '3', name: 'Kurnool State Warehouse (DEMO)', type: 'warehouse', district: 'Kurnool', distanceKm: 11.4, contact: 'DEMO-08518-220333', verifiedAt: '2026-10-28' },
]

function StoragePage() {
  const { t, lang } = useLang()
  const [crop, setCrop] = useState<CropId>('chilli')
  const [qty, setQty] = useState(20)
  const [todayPrice, setTodayPrice] = useState(14500)
  const [laterPrice, setLaterPrice] = useState(15400)
  const [lossPct, setLossPct] = useState(3)
  const [days, setDays] = useState(7)
  const [storageCost, setStorageCost] = useState(2200)
  const [extraTransport, setExtraTransport] = useState(800)
  const [typeFilter, setTypeFilter] = useState('all')

  const g = GUIDANCE[crop]
  const remainingQty = qty * (1 - lossPct / 100)
  const gain = Math.round(laterPrice * remainingQty - todayPrice * qty - storageCost - extraTransport)
  const filteredFacilities = DEMO_FACILITIES.filter((f) => typeFilter === 'all' || f.type === typeFilter)

  return (
    <main>
      <SampleNotice />
      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <h1 className="title-lg">
          {t({ en: 'Preservation, Store-or-Sell & Nearby Storage', te: 'నిల్వ పద్ధతులు, నిల్వ-అమ్మకం పోలిక & సమీప కేంద్రాలు' })}
        </h1>

        <div className="mt-6">
          <CropPicker value={crop} onChange={setCrop} />
        </div>

        <section className="mt-8 rounded-md border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              {t(crops[crop].name)} — {t({ en: 'Harvest & Preservation', te: 'కోత మరియు నిల్వ సూచనలు' })}
            </h2>
            <ListenButton text={`${t(crops[crop].name)}. ${t(g.sign)}. ${t(g.method)}`} />
          </div>
          <p className="mt-3"><strong>{t({ en: 'Harvest sign:', te: 'కోత సంకేతం:' })}</strong> {t(g.sign)}</p>
          <p className="mt-2"><strong>{t({ en: 'Preservation:', te: 'నిల్వ విధానం:' })}</strong> {t(g.method)}</p>
          <p className="mt-2 text-xs text-muted-foreground">{t({ en: 'Source:', te: 'మూలం:' })} {g.source}</p>
        </section>

        <section className="mt-6 rounded-md border bg-card p-6">
          <h2 className="text-xl font-bold">{t({ en: 'Store or Sell Calculator', te: 'నిల్వ చేయాలా లేదా ఇప్పుడే అమ్మాలా?' })}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 md:grid-cols-4 text-sm">
            <label><span>{t({ en: 'Qty (qtl)', te: 'పరిమాణం' })}</span><input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" /></label>
            <label><span>{t({ en: "Today's price", te: 'నేటి ధర' })}</span><input type="number" min={1} value={todayPrice} onChange={(e) => setTodayPrice(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" /></label>
            <label><span>{t({ en: 'Expected later price', te: 'తర్వాత ధర' })}</span><input type="number" min={1} value={laterPrice} onChange={(e) => setLaterPrice(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" /></label>
            <label><span>{t({ en: 'Loss (%)', te: 'నష్టం (%)' })}</span><input type="number" min={0} max={100} value={lossPct} onChange={(e) => setLossPct(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" /></label>
            <label><span>{t({ en: 'Days', te: 'రోజులు' })}</span><input type="number" min={1} value={days} onChange={(e) => setDays(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" /></label>
            <label><span>{t({ en: 'Storage cost', te: 'నిల్వ ఖర్చు' })}</span><input type="number" min={0} value={storageCost} onChange={(e) => setStorageCost(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" /></label>
            <label><span>{t({ en: 'Extra transport', te: 'అదనపు రవాణా' })}</span><input type="number" min={0} value={extraTransport} onChange={(e) => setExtraTransport(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" /></label>
          </div>
          <p className="mt-4 text-lg font-bold">
            {t({ en: 'Net gain from storing:', te: 'నిల్వ ద్వారా నికర లాభం:' })} {rupees(gain)} ({gain > 0 ? (lang === 'te' ? 'నిల్వ లాభదాయకం' : 'Store') : (lang === 'te' ? 'ఇప్పుడే అమ్మండి' : 'Sell now')})
          </p>
          {days > 7 && (
            <p role="alert" className="mt-2 flex items-center gap-2 rounded-md bg-marigold/20 p-2 text-sm font-semibold text-brinjal">
              <AlertTriangle className="size-4 shrink-0" />
              {t({
                en: 'Price forecast covers 7 days only; do not use it to advise months of storage.',
                te: 'ధర అంచనా 7 రోజులకు మాత్రమే; నెలల తరబడి నిల్వకు దీనిని వాడకండి.',
              })}
            </p>
          )}
        </section>

        <section className="mt-6 rounded-md border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Warehouse className="size-5 text-primary" />
              {t({ en: 'Nearby Storage Facilities (DEMO)', te: 'సమీప నిల్వ కేంద్రాలు (DEMO)' })}
            </h2>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-md border p-2 text-sm">
              <option value="all">{t({ en: 'All types', te: 'అన్ని రకాలు' })}</option>
              <option value="cold">{t({ en: 'Cold storage', te: 'కోల్డ్ స్టోరేజ్' })}</option>
              <option value="warehouse">{t({ en: 'Warehouse', te: 'గిడ్డంగి' })}</option>
            </select>
          </div>
          <ul className="mt-4 space-y-3">
            {filteredFacilities.map((f) => (
              <li key={f.id} className="rounded-md border p-4 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className="text-base">{f.name}</strong>
                  <span className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-4" /> {f.distanceKm} km · {f.district}</span>
                </div>
                <p className="mt-1 text-muted-foreground">
                  Contact: {f.contact} · Verified: {f.verifiedAt} · {t({ en: 'Confirm capacity by phone.', te: 'ఖాళీ స్థలాన్ని ఫోన్‌లో నిర్ధారించుకోండి.' })}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 rounded-md border bg-secondary p-6 text-sm">
          <h2 className="text-lg font-bold">{t({ en: 'Global Agricultural Technologies (Ch 13)', te: 'ఆధునిక ప్రపంచ వ్యవసాయ పద్ధతులు (Ch 13)' })}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>Drip irrigation & fertigation — moisture-based irrigation advice</li>
            <li>Solar-powered cold rooms — low-cost cooling option</li>
            <li>Hermetic storage bags — recommended for paddy and maize</li>
            <li>Future scope: Satellite NDVI crop monitoring and licensed drones</li>
          </ul>
        </section>
      </div>
    </main>
  )
}
