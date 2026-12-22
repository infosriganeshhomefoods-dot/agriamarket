/**
 * SAMPLE DATA. Every price, arrival, buyer and forecast in the product comes
 * from this one file. None of it is a real mandi record or a real company.
 * PLAN.md milestones 2 to 5 replace these exports with database queries.
 */
import type { Text } from '@/lib/i18n'

export const AS_OF = '2026-12-22'

export type CropId = 'tomato' | 'onion' | 'chilli' | 'paddy' | 'maize'
export const CROP_IDS: CropId[] = [
  'tomato',
  'onion',
  'chilli',
  'paddy',
  'maize',
]

export type PricePoint = { date: string; price: number; arrivals: number }
export type ForecastPoint = {
  date: string
  low: number
  mid: number
  high: number
}
export type Driver = { label: Text; amount: number }

export type Market = {
  id: string
  name: Text
  /** Typical transport cost from farm to this mandi, Rs per quintal. */
  transport: number
  /** Usual arrivals for this week of the year, quintals per day. */
  normalArrivals: number
  history: PricePoint[]
  forecast: ForecastPoint[]
  drivers: Driver[]
}

export type Crop = {
  id: CropId
  name: Text
  /** Share of weight lost per day in ordinary farm storage, percent. */
  spoilagePct: number
  /** Storage cost, Rs per quintal per day. */
  storageCost: number
  /** Typical cost of growing one quintal, Rs. */
  cultivationCost: number
  markets: Market[]
}

export type Buyer = {
  id: string
  name: Text
  place: Text
  distanceKm: number
  wantedQty: number
  price: number
  /** Share of past orders completed without a dispute, 0 to 1. */
  history: number
  verifiedOn: string | null
}

const DRIVER_LABELS = {
  arrivals: { en: 'Arrivals at the mandi', te: 'మార్కెట్‌కు వచ్చిన సరుకు' },
  recent: { en: 'Price over the last week', te: 'గత వారం ధర' },
  rain: { en: 'Rain in the last 7 days', te: 'గత 7 రోజుల వర్షం' },
  season: { en: 'Time of year', te: 'సీజన్ ప్రభావం' },
} satisfies Record<string, Text>

type DriverKey = keyof typeof DRIVER_LABELS

type MarketSeed = {
  id: string
  name: Text
  price: number
  transport: number
  arrivals: number
  /** Scales the crop-level forecast movement for this mandi. */
  pull: number
}

type CropSeed = Omit<Crop, 'markets'> & {
  roundTo: number
  /** Percent change over the last 7 days. */
  trend: number
  /** Recent arrivals divided by normal arrivals. */
  supply: number
  /** Range half-width on day 1, percent of today's price. */
  spread: number
  /** Percent effect of each factor on the 7-day forecast. */
  drivers: Partial<Record<DriverKey, number>>
  markets: MarketSeed[]
}

const PLACES = {
  madanapalle: { en: 'Madanapalle', te: 'మదనపల్లె' },
  pattikonda: { en: 'Pattikonda', te: 'పత్తికొండ' },
  vijayawada: { en: 'Vijayawada', te: 'విజయవాడ' },
  kurnool: { en: 'Kurnool', te: 'కర్నూలు' },
  tadepalligudem: { en: 'Tadepalligudem', te: 'తాడేపల్లిగూడెం' },
  guntur: { en: 'Guntur', te: 'గుంటూరు' },
  markapur: { en: 'Markapur', te: 'మార్కాపురం' },
  nandigama: { en: 'Nandigama', te: 'నందిగామ' },
  tenali: { en: 'Tenali', te: 'తెనాలి' },
  eluru: { en: 'Eluru', te: 'ఏలూరు' },
  nellore: { en: 'Nellore', te: 'నెల్లూరు' },
  vizianagaram: { en: 'Vizianagaram', te: 'విజయనగరం' },
  nandyal: { en: 'Nandyal', te: 'నంద్యాల' },
  chittoor: { en: 'Chittoor', te: 'చిత్తూరు' },
} satisfies Record<string, Text>

type PlaceId = keyof typeof PLACES

const mandi = (
  id: PlaceId,
  price: number,
  transport: number,
  arrivals: number,
  pull = 1,
): MarketSeed => ({ id, name: PLACES[id], price, transport, arrivals, pull })

const SEEDS: CropSeed[] = [
  {
    id: 'tomato',
    name: { en: 'Tomato', te: 'టమాటా' },
    spoilagePct: 3,
    storageCost: 10,
    cultivationCost: 1150,
    roundTo: 10,
    trend: -7.4,
    supply: 1.42,
    spread: 3.4,
    drivers: { arrivals: -8.7, recent: -3.6, rain: 1.4 },
    markets: [
      mandi('madanapalle', 1840, 60, 7400),
      mandi('pattikonda', 1710, 45, 2150, 0.9),
      mandi('vijayawada', 2060, 190, 1380, 0.6),
    ],
  },
  {
    id: 'onion',
    name: { en: 'Onion', te: 'ఉల్లిపాయ' },
    spoilagePct: 0.4,
    storageCost: 4,
    cultivationCost: 1280,
    roundTo: 10,
    trend: 5.2,
    supply: 0.74,
    spread: 2.3,
    drivers: { arrivals: 5.1, recent: 2.6, season: -0.9 },
    markets: [
      mandi('kurnool', 2160, 55, 5200),
      mandi('tadepalligudem', 2310, 175, 3900, 0.8),
      mandi('vijayawada', 2380, 160, 1720, 0.7),
    ],
  },
  {
    id: 'chilli',
    name: { en: 'Dry chilli', te: 'ఎండు మిర్చి' },
    spoilagePct: 0.05,
    storageCost: 6,
    cultivationCost: 9200,
    roundTo: 50,
    trend: 3.1,
    supply: 1.26,
    spread: 1.5,
    drivers: { recent: 2.9, season: 1.7, arrivals: -1.2 },
    markets: [
      mandi('guntur', 14350, 90, 18600),
      mandi('markapur', 13900, 70, 2240, 0.8),
      mandi('nandigama', 14050, 85, 1860, 0.7),
    ],
  },
  {
    id: 'paddy',
    name: { en: 'Paddy', te: 'వరి ధాన్యం' },
    spoilagePct: 0.05,
    storageCost: 2,
    cultivationCost: 1620,
    roundTo: 5,
    trend: 0.3,
    supply: 1.05,
    spread: 0.7,
    drivers: { season: -0.8, recent: 0.7, rain: 0.4 },
    markets: [
      mandi('tenali', 2385, 40, 6100),
      mandi('eluru', 2370, 45, 7300, 1.2),
      mandi('nellore', 2425, 130, 5400, 0.8),
    ],
  },
  {
    id: 'maize',
    name: { en: 'Maize', te: 'మొక్కజొన్న' },
    spoilagePct: 0.08,
    storageCost: 2,
    cultivationCost: 1390,
    roundTo: 5,
    trend: -2.8,
    supply: 0.76,
    spread: 1.3,
    drivers: { recent: -2.4, arrivals: 1.1, season: -0.7 },
    markets: [
      mandi('vizianagaram', 2240, 50, 3300),
      mandi('eluru', 2275, 95, 2800, 0.9),
      mandi('nandyal', 2195, 60, 2450, 1.1),
    ],
  },
]

function shiftDate(days: number) {
  const date = new Date(`${AS_OF}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** Small seeded generator, so the server and the browser draw the same data. */
function noise(seedText: string) {
  let state = 7
  for (const char of seedText)
    state = (state * 31 + char.charCodeAt(0)) % 2147483647
  return () => {
    state = (state * 48271) % 2147483647
    return (state / 2147483647) * 2 - 1
  }
}

function buildMarket(crop: CropSeed, seed: MarketSeed): Market {
  const next = noise(crop.id + seed.id)
  const round = (n: number) => Math.round(n / crop.roundTo) * crop.roundTo

  const history: PricePoint[] = []
  for (let ago = 29; ago >= 0; ago--) {
    const recentMove = (crop.trend / 100) * Math.min(ago / 7, 1)
    const olderMove =
      ago > 7 ? Math.sin((ago - 7) / 5) * crop.spread * 0.011 : 0
    const jitter = ago === 0 || ago === 7 ? 0 : next() * crop.spread * 0.004
    const load = ago < 7 ? crop.supply : 1 + (crop.supply - 1) * 0.15
    history.push({
      date: shiftDate(-ago),
      price: round(seed.price * (1 - recentMove + olderMove + jitter)),
      arrivals:
        Math.round((seed.arrivals * load * (1 + next() * 0.09)) / 10) * 10,
    })
  }

  const drivers = Object.entries(crop.drivers).map(([key, pct]) => ({
    label: DRIVER_LABELS[key as DriverKey],
    amount: Math.round((seed.price * pct * seed.pull) / 100),
  }))
  const totalMove = drivers.reduce((sum, driver) => sum + driver.amount, 0)

  const forecast = Array.from({ length: 7 }, (_, i) => {
    const day = i + 1
    const mid = seed.price + totalMove * Math.pow(day / 7, 0.85)
    const half = (seed.price * crop.spread * Math.sqrt(day)) / 100
    return {
      date: shiftDate(day),
      low: round(mid - half * 1.08),
      mid: round(mid),
      high: round(mid + half),
    }
  })

  return {
    id: seed.id,
    name: seed.name,
    transport: seed.transport,
    normalArrivals: seed.arrivals,
    history,
    forecast,
    drivers,
  }
}

export const crops = Object.fromEntries(
  SEEDS.map((seed) => [
    seed.id,
    {
      id: seed.id,
      name: seed.name,
      spoilagePct: seed.spoilagePct,
      storageCost: seed.storageCost,
      cultivationCost: seed.cultivationCost,
      markets: seed.markets.map((m) => buildMarket(seed, m)),
    },
  ]),
) as Record<CropId, Crop>

const buyer = (
  id: string,
  letter: string,
  kind: Text,
  place: PlaceId,
  distanceKm: number,
  wantedQty: number,
  price: number,
  history: number,
  verifiedOn: string | null,
): Buyer => ({
  id,
  name: {
    en: `Sample buyer ${letter}, ${kind.en}`,
    te: `నమూనా కొనుగోలుదారు ${letter}, ${kind.te}`,
  },
  place: PLACES[place],
  distanceKm,
  wantedQty,
  price,
  history,
  verifiedOn,
})

const KINDS = {
  puree: { en: 'tomato purée unit', te: 'టమాటా ప్యూరీ యూనిట్' },
  retail: { en: 'vegetable retailer', te: 'కూరగాయల రిటైలర్' },
  hotel: { en: 'hotel supplier', te: 'హోటల్ సరఫరాదారు' },
  dehydration: { en: 'onion drying unit', te: 'ఉల్లి ఎండబెట్టే యూనిట్' },
  masala: { en: 'spice grinding mill', te: 'మసాలా మిల్లు' },
  oleoresin: {
    en: 'chilli extract plant',
    te: 'మిర్చి ఎక్స్‌ట్రాక్ట్ ప్లాంట్',
  },
  exporter: { en: 'exporter', te: 'ఎగుమతిదారు' },
  rice: { en: 'rice mill', te: 'రైస్ మిల్లు' },
  poha: { en: 'flattened rice unit', te: 'అటుకుల యూనిట్' },
  feed: { en: 'poultry feed mill', te: 'కోళ్ల దాణా మిల్లు' },
  starch: { en: 'starch factory', te: 'స్టార్చ్ ఫ్యాక్టరీ' },
} satisfies Record<string, Text>

export const buyers: Record<CropId, Buyer[]> = {
  tomato: [
    buyer(
      't1',
      'A',
      KINDS.puree,
      'chittoor',
      84,
      120,
      1930,
      0.94,
      '2026-11-18',
    ),
    buyer(
      't2',
      'B',
      KINDS.retail,
      'madanapalle',
      12,
      14,
      1885,
      0.81,
      '2026-12-03',
    ),
    buyer('t3', 'C', KINDS.hotel, 'nellore', 236, 40, 1880, 0.88, '2026-10-27'),
    buyer('t4', 'D', KINDS.puree, 'kurnool', 210, 60, 2240, 0, null),
  ],
  onion: [
    buyer(
      'o1',
      'A',
      KINDS.dehydration,
      'kurnool',
      26,
      85,
      2240,
      0.9,
      '2026-11-09',
    ),
    buyer(
      'o2',
      'B',
      KINDS.retail,
      'vijayawada',
      318,
      30,
      2250,
      0.86,
      '2026-12-01',
    ),
    buyer('o3', 'C', KINDS.hotel, 'nandyal', 71, 12, 2325, 0.72, '2026-10-14'),
  ],
  chilli: [
    buyer('c1', 'A', KINDS.masala, 'guntur', 18, 45, 14600, 0.92, '2026-11-24'),
    buyer(
      'c2',
      'B',
      KINDS.oleoresin,
      'eluru',
      127,
      150,
      14950,
      0.96,
      '2026-12-08',
    ),
    buyer(
      'c3',
      'C',
      KINDS.exporter,
      'nellore',
      241,
      18,
      15100,
      0.78,
      '2026-09-30',
    ),
    buyer('c4', 'D', KINDS.exporter, 'vijayawada', 38, 200, 15800, 0, null),
  ],
  paddy: [
    buyer('p1', 'A', KINDS.rice, 'tenali', 9, 240, 2410, 0.95, '2026-12-05'),
    buyer('p2', 'B', KINDS.poha, 'guntur', 31, 55, 2475, 0.83, '2026-11-12'),
    buyer('p3', 'C', KINDS.rice, 'eluru', 104, 400, 2490, 0.89, '2026-10-21'),
  ],
  maize: [
    buyer(
      'm1',
      'A',
      KINDS.feed,
      'vizianagaram',
      22,
      180,
      2315,
      0.91,
      '2026-11-27',
    ),
    buyer('m2', 'B', KINDS.starch, 'eluru', 262, 500, 2240, 0.97, '2026-12-02'),
    buyer(
      'm3',
      'C',
      KINDS.feed,
      'vizianagaram',
      47,
      16,
      2340,
      0.76,
      '2026-10-08',
    ),
  ],
}

/** The worked example from chapter 15 of the project report. */
export const workedExample = {
  qty: 20,
  cultivation: 30000,
  mandi: { price: 2000, commissionPct: 6, transport: 1000, packing: 600 },
  direct: { price: 2100, commissionPct: 0, transport: 2500, packing: 800 },
}
