import type { SupplySignal } from './decisions'
import type { Text } from './i18n'

/** Every label in the product, English and Telugu side by side. */
export const s = {
  // Shell
  navMarket: { en: 'Prices', te: 'ధరలు' },
  navSell: { en: 'Sell', te: 'అమ్మకం' },
  navHealth: { en: 'Health', te: 'ఆరోగ్యం' },
  navStorage: { en: 'Storage', te: 'నిల్వ' },
  navInsurance: { en: 'Insurance', te: 'బీమా' },
  navAnalytics: { en: 'Analytics', te: 'అనలిటిక్స్' },
  chooseLanguage: { en: 'Choose language', te: 'భాష ఎంచుకోండి' },
  mainMenu: { en: 'Main menu', te: 'ప్రధాన మెనూ' },
  sampleNotice: {
    en: 'Sample data. These are not real mandi prices or real buyers.',
    te: 'ఇది నమూనా సమాచారం. ఇవి నిజమైన మార్కెట్ ధరలు లేదా నిజమైన కొనుగోలుదారులు కాదు.',
  },
  credit: {
    en: 'A CSE (Data Science) project by S. Pravallika, guided by Mrs. G. Durvasi. Andhra Loyola Institute of Engineering and Technology.',
    te: 'ఎస్. ప్రవల్లిక రూపొందించిన CSE (డేటా సైన్స్) ప్రాజెక్ట్. మార్గదర్శకులు: జి. దుర్వాసి. ఆంధ్ర లయోలా ఇన్‌స్టిట్యూట్ ఆఫ్ ఇంజనీరింగ్ అండ్ టెక్నాలజీ.',
  },
  credit2: {
    en: 'Forecasts are estimates, not a promise of price or income.',
    te: 'అంచనాలు కేవలం అంచనాలే. ధరకు లేదా ఆదాయానికి హామీ కాదు.',
  },

  // Landing
  heroTitle: {
    en: 'Know the price before you load the truck.',
    te: 'బండి ఎక్కించే ముందే ధర తెలుసుకోండి.',
  },
  heroBody: {
    en: 'See where mandi prices may go over the next 7 days, then compare what you keep from the mandi and from a direct buyer.',
    te: 'రాబోయే 7 రోజుల్లో మార్కెట్ ధర ఎలా ఉండవచ్చో చూడండి. మార్కెట్‌లో అమ్మితే ఎంత మిగులుతుందో, నేరుగా అమ్మితే ఎంత మిగులుతుందో పోల్చండి.',
  },
  heroCta: { en: 'See the 7-day forecast', te: '7 రోజుల అంచనా చూడండి' },
  heroCta2: { en: 'Compare buyers', te: 'కొనుగోలుదారులను పోల్చండి' },
  heroAlt: {
    en: 'A farmer checks dried red chillies between open sacks in a market yard',
    te: 'మార్కెట్ యార్డులో ఎండు మిర్చిని పరిశీలిస్తున్న రైతు',
  },
  perQuintal: { en: 'per quintal', te: 'క్వింటాల్‌కు' },
  today: { en: 'Today', te: 'ఈ రోజు' },
  sample: { en: 'Sample', te: 'నమూనా' },
  cropsTitle: { en: 'Pick your crop', te: 'మీ పంటను ఎంచుకోండి' },
  exampleTitle: {
    en: 'The higher price is not always the better sale',
    te: 'ఎక్కువ ధర ఉన్నంత మాత్రాన ఎక్కువ లాభం కాదు',
  },
  exampleBody: {
    en: 'Here a direct buyer pays ₹100 more per quintal but is further away. After every cost, the farmer still keeps ₹2,700 more on 20 quintals. With a longer trip or a rejected load, it could go the other way, so you always see both.',
    te: 'ఇక్కడ నేరుగా కొనేవారు క్వింటాల్‌కు ₹100 ఎక్కువ ఇస్తారు, కానీ దూరం ఎక్కువ. అన్ని ఖర్చులు పోయాక 20 క్వింటాళ్లకు రైతుకు ₹2,700 ఎక్కువ మిగులుతుంది. దూరం పెరిగినా, సరుకు తిరస్కరించినా ఫలితం మారవచ్చు. అందుకే రెండూ చూపిస్తాం.',
  },
  exampleCta: { en: 'Try it with your costs', te: 'మీ ఖర్చులతో లెక్కించండి' },
  exampleNote: {
    en: 'Assumed figures from the project report.',
    te: 'ప్రాజెక్ట్ నివేదికలోని ఊహాత్మక అంకెలు.',
  },
  journeyTitle: {
    en: 'From standing crop to money in hand',
    te: 'పొలంలో పంట నుంచి చేతికి డబ్బు వరకు',
  },
  open: { en: 'Open now', te: 'ఇప్పుడు ఉంది' },
  planned: { en: 'Planned', te: 'త్వరలో' },

  // Market
  marketTitle: { en: 'Sell now or wait?', te: 'ఇప్పుడే అమ్మాలా, ఆగాలా?' },
  crop: { en: 'Crop', te: 'పంట' },
  mandi: { en: 'Mandi', te: 'మార్కెట్' },
  quantity: { en: 'Quantity in quintals', te: 'పరిమాణం (క్వింటాళ్లు)' },
  quantityError: {
    en: 'Enter a quantity from 1 to 5,000 quintals.',
    te: '1 నుంచి 5,000 క్వింటాళ్ల మధ్య పరిమాణం ఇవ్వండి.',
  },
  listen: { en: 'Listen', te: 'వినండి' },
  stop: { en: 'Stop', te: 'ఆపండి' },
  noVoice: {
    en: 'This device has no voice for this language. The same advice is written on the screen.',
    te: 'ఈ పరికరంలో తెలుగు వాయిస్ లేదు. ఇదే సలహా తెరపై రాసి ఉంది.',
  },
  priceChart: {
    en: 'Price: last 30 days and next 7',
    te: 'ధర: గత 30 రోజులు, రాబోయే 7 రోజులు',
  },
  priceChartHint: {
    en: 'Rupees per quintal. The shaded area is the likely range.',
    te: 'క్వింటాల్‌కు రూపాయల్లో. రంగు వేసిన భాగం ధర ఉండగల పరిధి.',
  },
  pastPrice: { en: 'Past price', te: 'గత ధర' },
  forecast: { en: 'Forecast', te: 'అంచనా' },
  range: { en: 'Likely range', te: 'ధర పరిధి' },
  chartKeys: {
    en: 'Use the left and right arrow keys to read each day.',
    te: 'ప్రతి రోజు వివరాలకు ఎడమ, కుడి బాణం కీలు వాడండి.',
  },
  showTable: {
    en: 'Show the forecast as a table',
    te: 'అంచనాను పట్టికగా చూపించు',
  },
  day: { en: 'Day', te: 'రోజు' },
  low: { en: 'Low', te: 'కనిష్ఠం' },
  middle: { en: 'Middle', te: 'మధ్యస్థం' },
  high: { en: 'High', te: 'గరిష్ఠం' },
  driversTitle: {
    en: 'What moves this forecast',
    te: 'ఈ అంచనాను ఏవి మారుస్తున్నాయి',
  },
  driversHint: {
    en: 'Effect on the price in 7 days, rupees per quintal. This shows what the forecast used, not proof of the cause.',
    te: '7 రోజుల తర్వాతి ధరపై ప్రభావం, క్వింటాల్‌కు రూపాయల్లో. ఇది అంచనాకు వాడిన అంశాలు మాత్రమే, కారణానికి రుజువు కాదు.',
  },
  arrivalsTitle: { en: 'Arrivals, last 14 days', te: 'గత 14 రోజుల సరుకు రాక' },
  arrivalsHint: { en: 'Quintals per day', te: 'రోజుకు క్వింటాళ్లు' },
  arrivals: { en: 'Arrivals', te: 'సరుకు రాక' },
  usual: { en: 'Usual', te: 'సాధారణం' },
  marketsTitle: {
    en: 'Other mandis for this crop',
    te: 'ఈ పంటకు ఇతర మార్కెట్లు',
  },
  weekChange: { en: '7-day change', te: '7 రోజుల మార్పు' },
  transport: { en: 'Transport', te: 'రవాణా' },
  afterTransport: { en: 'After transport', te: 'రవాణా పోగా' },
  bestToday: { en: 'Most after transport', te: 'రవాణా పోగా ఎక్కువ' },
  shockTitle: { en: 'Price-shock alert', te: 'ధర హెచ్చరిక' },
  goSell: { en: 'Find a direct buyer', te: 'నేరుగా కొనేవారిని చూడండి' },
  modelNote: {
    en: 'Sample forecast. Measured accuracy will appear here once the models are trained and tested.',
    te: 'నమూనా అంచనా. మోడళ్లను శిక్షణ ఇచ్చి పరీక్షించాక వాటి కచ్చితత్వం ఇక్కడ కనిపిస్తుంది.',
  },

  // Sell
  sellTitle: {
    en: 'Who leaves you with more?',
    te: 'ఎవరికి అమ్మితే ఎక్కువ మిగులుతుంది?',
  },
  sellBody: {
    en: 'Choose a buyer to weigh the offer against your mandi.',
    te: 'మీ మార్కెట్‌తో పోల్చడానికి ఒక కొనుగోలుదారును ఎంచుకోండి.',
  },
  offers: { en: 'Direct offers', te: 'నేరుగా వచ్చిన ఆఫర్లు' },
  offersHint: {
    en: 'Ranked by price, distance, quantity and past record.',
    te: 'ధర, దూరం, పరిమాణం, గత రికార్డు ఆధారంగా వరుస.',
  },
  verified: { en: 'Verified', te: 'ధృవీకరించబడింది' },
  notVerified: { en: 'Not verified yet', te: 'ఇంకా ధృవీకరించలేదు' },
  notVerifiedBody: {
    en: 'You cannot accept this offer until an administrator checks the company.',
    te: 'నిర్వాహకులు ఈ కంపెనీని తనిఖీ చేసే వరకు ఈ ఆఫర్‌ను అంగీకరించలేరు.',
  },
  match: { en: 'match', te: 'సరిపోలిక' },
  throughMandi: { en: 'Through the mandi', te: 'మార్కెట్ ద్వారా' },
  direct: { en: 'Direct to buyer', te: 'నేరుగా కొనుగోలుదారుకు' },
  price: { en: 'Price per quintal', te: 'క్వింటాల్ ధర' },
  gross: { en: 'Sale value', te: 'అమ్మకం విలువ' },
  commission: { en: 'Commission', te: 'కమీషన్' },
  packing: { en: 'Loading and packing', te: 'లోడింగ్, ప్యాకింగ్' },
  net: { en: 'You receive', te: 'మీకు వచ్చేది' },
  cultivation: { en: 'Growing cost', te: 'సాగు ఖర్చు' },
  profit: { en: 'Profit', te: 'లాభం' },
  item: { en: 'Item', te: 'వివరం' },
  editCosts: { en: 'Change the costs', te: 'ఖర్చులు మార్చండి' },
  commissionPct: { en: 'Mandi commission, %', te: 'మార్కెట్ కమీషన్, %' },
  mandiTransport: {
    en: 'Transport to mandi, ₹ in total',
    te: 'మార్కెట్‌కు రవాణా, మొత్తం ₹',
  },
  directTransport: {
    en: 'Transport to buyer, ₹ in total',
    te: 'కొనుగోలుదారుకు రవాణా, మొత్తం ₹',
  },
  growingTotal: { en: 'Growing cost, ₹ in total', te: 'సాగు ఖర్చు, మొత్తం ₹' },
  costError: {
    en: 'Enter zero or a positive number. Commission can be at most 100%.',
    te: 'సున్నా లేదా అంతకంటే ఎక్కువ సంఖ్య ఇవ్వండి. కమీషన్ 100% మించకూడదు.',
  },
  accept: { en: 'Accept this offer', te: 'ఈ ఆఫర్‌ను అంగీకరించండి' },
  accepted: { en: 'Accepted', te: 'అంగీకరించారు' },
  confirmTitle: { en: 'Accept this offer?', te: 'ఈ ఆఫర్‌ను అంగీకరిస్తారా?' },
  confirmBody: {
    en: 'Your phone number and the buyer’s are shared only after you accept. This is a sample offer, so nothing is sent and it clears when you reload the page.',
    te: 'మీరు అంగీకరించిన తర్వాతే ఇద్దరి ఫోన్ నంబర్లు పంచబడతాయి. ఇది నమూనా ఆఫర్ కాబట్టి ఏమీ పంపబడదు; పేజీ మళ్లీ తెరిస్తే తొలగిపోతుంది.',
  },
  cancel: { en: 'Go back', te: 'వెనక్కి' },
  acceptedToast: {
    en: 'Sample offer accepted. Nothing was sent.',
    te: 'నమూనా ఆఫర్ అంగీకరించారు. ఏమీ పంపలేదు.',
  },
} satisfies Record<string, Text>

export const signalText: Record<SupplySignal, { title: Text; body: Text }> = {
  oversupply: {
    title: { en: 'Too much supply', te: 'సరుకు ఎక్కువగా ఉంది' },
    body: {
      en: 'Arrivals are high and the price is falling. Consider storage or an industry buyer.',
      te: 'సరుకు రాక ఎక్కువ, ధర తగ్గుతోంది. నిల్వ లేదా పరిశ్రమ కొనుగోలుదారును పరిశీలించండి.',
    },
  },
  tight: {
    title: { en: 'Supply is short', te: 'సరుకు తక్కువగా ఉంది' },
    body: {
      en: 'Arrivals are low and the price is rising. Compare it with selling now.',
      te: 'సరుకు రాక తక్కువ, ధర పెరుగుతోంది. ఇప్పుడే అమ్మడంతో పోల్చి చూడండి.',
    },
  },
  strong: {
    title: { en: 'Strong demand', te: 'గిరాకీ బాగుంది' },
    body: {
      en: 'Arrivals are high and the price is still rising.',
      te: 'సరుకు రాక ఎక్కువగా ఉన్నా ధర పెరుగుతోంది.',
    },
  },
  weak: {
    title: { en: 'Weak demand', te: 'గిరాకీ తక్కువగా ఉంది' },
    body: {
      en: 'Arrivals are low and the price is still falling. Check other mandis.',
      te: 'సరుకు రాక తక్కువగా ఉన్నా ధర తగ్గుతోంది. ఇతర మార్కెట్లు చూడండి.',
    },
  },
  balanced: {
    title: { en: 'Normal supply', te: 'సరుకు సాధారణంగా ఉంది' },
    body: {
      en: 'Arrivals are close to usual for this time of year.',
      te: 'ఈ సమయానికి సరుకు రాక సాధారణ స్థాయిలోనే ఉంది.',
    },
  },
}

export const journey: {
  title: Text
  body: Text
  to?: '/market' | '/sell' | '/health' | '/storage' | '/insurance' | '/analytics'
}[] = [
  {
    title: { en: '7-day prices and alerts', te: '7 రోజుల ధరలు, హెచ్చరికలు' },
    body: {
      en: 'A likely range for each day, with a warning when a sharp move is expected.',
      te: 'ప్రతి రోజుకు ధర పరిధి. ధర బాగా మారేలా ఉంటే ముందే హెచ్చరిక.',
    },
    to: '/market',
  },
  {
    title: { en: 'Direct buyers and profit', te: 'నేరుగా అమ్మకం, లాభం' },
    body: {
      en: 'Verified industry buyers, weighed against your mandi after all costs.',
      te: 'ధృవీకరించిన పరిశ్రమ కొనుగోలుదారులు. అన్ని ఖర్చులు పోగా మార్కెట్‌తో పోలిక.',
    },
    to: '/sell',
  },
  {
    title: { en: 'Leaf and soil check', te: 'ఆకు, నేల పరీక్ష' },
    body: {
      en: 'Possible causes from a leaf photo, read together with your soil report and IoT.',
      te: 'ఆకు ఫోటో, నేల నివేదిక మరియు IoT కలిపి చూసి ఉండగల కారణాలు.',
    },
    to: '/health',
  },
  {
    title: { en: 'Storage nearby', te: 'దగ్గరలోని నిల్వ కేంద్రాలు' },
    body: {
      en: 'Warehouses and cold rooms, with drying and storage advice for each crop.',
      te: 'గోదాములు, కోల్డ్ స్టోరేజీలు. ప్రతి పంటకు ఎండబెట్టే, నిల్వ చేసే సలహాలు.',
    },
    to: '/storage',
  },
  {
    title: { en: 'Crop insurance papers', te: 'పంట బీమా వివరాలు' },
    body: {
      en: 'Your details prepared for the official PMFBY portal, where you submit them.',
      te: 'అధికారిక PMFBY పోర్టల్‌లో మీరు సమర్పించడానికి వివరాలు సిద్ధం.',
    },
    to: '/insurance',
  },
  {
    title: { en: 'BI Analytics & Power BI', te: 'డేటా అనలిటిక్స్ & Power BI' },
    body: {
      en: '4-level analytics, Supply Index KPIs, cross-mandi matrix, and 1-click Power BI CSV export.',
      te: '4 స్థాయిల విశ్లేషణ, సరఫరా సూచిక KPIలు మరియు Power BI CSV ఎగుమతి.',
    },
    to: '/analytics',
  },
]
