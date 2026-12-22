import { a as cn, i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as s } from "./strings-CCqjijUp.js";
import { useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Square, Volume2 } from "lucide-react";
import { toast } from "sonner";
// src/data/fixtures.ts
var AS_OF = "2026-12-22";
var CROP_IDS = [
	"tomato",
	"onion",
	"chilli",
	"paddy",
	"maize"
];
var DRIVER_LABELS = {
	arrivals: {
		en: "Arrivals at the mandi",
		te: "మార్కెట్‌కు వచ్చిన సరుకు"
	},
	recent: {
		en: "Price over the last week",
		te: "గత వారం ధర"
	},
	rain: {
		en: "Rain in the last 7 days",
		te: "గత 7 రోజుల వర్షం"
	},
	season: {
		en: "Time of year",
		te: "సీజన్ ప్రభావం"
	}
};
var PLACES = {
	madanapalle: {
		en: "Madanapalle",
		te: "మదనపల్లె"
	},
	pattikonda: {
		en: "Pattikonda",
		te: "పత్తికొండ"
	},
	vijayawada: {
		en: "Vijayawada",
		te: "విజయవాడ"
	},
	kurnool: {
		en: "Kurnool",
		te: "కర్నూలు"
	},
	tadepalligudem: {
		en: "Tadepalligudem",
		te: "తాడేపల్లిగూడెం"
	},
	guntur: {
		en: "Guntur",
		te: "గుంటూరు"
	},
	markapur: {
		en: "Markapur",
		te: "మార్కాపురం"
	},
	nandigama: {
		en: "Nandigama",
		te: "నందిగామ"
	},
	tenali: {
		en: "Tenali",
		te: "తెనాలి"
	},
	eluru: {
		en: "Eluru",
		te: "ఏలూరు"
	},
	nellore: {
		en: "Nellore",
		te: "నెల్లూరు"
	},
	vizianagaram: {
		en: "Vizianagaram",
		te: "విజయనగరం"
	},
	nandyal: {
		en: "Nandyal",
		te: "నంద్యాల"
	},
	chittoor: {
		en: "Chittoor",
		te: "చిత్తూరు"
	}
};
var mandi = (id, price, transport, arrivals, pull = 1) => ({
	id,
	name: PLACES[id],
	price,
	transport,
	arrivals,
	pull
});
var SEEDS = [
	{
		id: "tomato",
		name: {
			en: "Tomato",
			te: "టమాటా"
		},
		spoilagePct: 3,
		storageCost: 10,
		cultivationCost: 1150,
		roundTo: 10,
		trend: -7.4,
		supply: 1.42,
		spread: 3.4,
		drivers: {
			arrivals: -8.7,
			recent: -3.6,
			rain: 1.4
		},
		markets: [
			mandi("madanapalle", 1840, 60, 7400),
			mandi("pattikonda", 1710, 45, 2150, .9),
			mandi("vijayawada", 2060, 190, 1380, .6)
		]
	},
	{
		id: "onion",
		name: {
			en: "Onion",
			te: "ఉల్లిపాయ"
		},
		spoilagePct: .4,
		storageCost: 4,
		cultivationCost: 1280,
		roundTo: 10,
		trend: 5.2,
		supply: .74,
		spread: 2.3,
		drivers: {
			arrivals: 5.1,
			recent: 2.6,
			season: -.9
		},
		markets: [
			mandi("kurnool", 2160, 55, 5200),
			mandi("tadepalligudem", 2310, 175, 3900, .8),
			mandi("vijayawada", 2380, 160, 1720, .7)
		]
	},
	{
		id: "chilli",
		name: {
			en: "Dry chilli",
			te: "ఎండు మిర్చి"
		},
		spoilagePct: .05,
		storageCost: 6,
		cultivationCost: 9200,
		roundTo: 50,
		trend: 3.1,
		supply: 1.26,
		spread: 1.5,
		drivers: {
			recent: 2.9,
			season: 1.7,
			arrivals: -1.2
		},
		markets: [
			mandi("guntur", 14350, 90, 18600),
			mandi("markapur", 13900, 70, 2240, .8),
			mandi("nandigama", 14050, 85, 1860, .7)
		]
	},
	{
		id: "paddy",
		name: {
			en: "Paddy",
			te: "వరి ధాన్యం"
		},
		spoilagePct: .05,
		storageCost: 2,
		cultivationCost: 1620,
		roundTo: 5,
		trend: .3,
		supply: 1.05,
		spread: .7,
		drivers: {
			season: -.8,
			recent: .7,
			rain: .4
		},
		markets: [
			mandi("tenali", 2385, 40, 6100),
			mandi("eluru", 2370, 45, 7300, 1.2),
			mandi("nellore", 2425, 130, 5400, .8)
		]
	},
	{
		id: "maize",
		name: {
			en: "Maize",
			te: "మొక్కజొన్న"
		},
		spoilagePct: .08,
		storageCost: 2,
		cultivationCost: 1390,
		roundTo: 5,
		trend: -2.8,
		supply: .76,
		spread: 1.3,
		drivers: {
			recent: -2.4,
			arrivals: 1.1,
			season: -.7
		},
		markets: [
			mandi("vizianagaram", 2240, 50, 3300),
			mandi("eluru", 2275, 95, 2800, .9),
			mandi("nandyal", 2195, 60, 2450, 1.1)
		]
	}
];
function shiftDate(days) {
	const date = /* @__PURE__ */ new Date(`${AS_OF}T00:00:00Z`);
	date.setUTCDate(date.getUTCDate() + days);
	return date.toISOString().slice(0, 10);
}
/** Small seeded generator, so the server and the browser draw the same data. */
function noise(seedText) {
	let state = 7;
	for (const char of seedText) state = (state * 31 + char.charCodeAt(0)) % 2147483647;
	return () => {
		state = state * 48271 % 2147483647;
		return state / 2147483647 * 2 - 1;
	};
}
function buildMarket(crop, seed) {
	const next = noise(crop.id + seed.id);
	const round = (n) => Math.round(n / crop.roundTo) * crop.roundTo;
	const history = [];
	for (let ago = 29; ago >= 0; ago--) {
		const recentMove = crop.trend / 100 * Math.min(ago / 7, 1);
		const olderMove = ago > 7 ? Math.sin((ago - 7) / 5) * crop.spread * .011 : 0;
		const jitter = ago === 0 || ago === 7 ? 0 : next() * crop.spread * .004;
		const load = ago < 7 ? crop.supply : 1 + (crop.supply - 1) * .15;
		history.push({
			date: shiftDate(-ago),
			price: round(seed.price * (1 - recentMove + olderMove + jitter)),
			arrivals: Math.round(seed.arrivals * load * (1 + next() * .09) / 10) * 10
		});
	}
	const drivers = Object.entries(crop.drivers).map(([key, pct]) => ({
		label: DRIVER_LABELS[key],
		amount: Math.round(seed.price * pct * seed.pull / 100)
	}));
	const totalMove = drivers.reduce((sum, driver) => sum + driver.amount, 0);
	const forecast = Array.from({ length: 7 }, (_, i) => {
		const day = i + 1;
		const mid = seed.price + totalMove * Math.pow(day / 7, .85);
		const half = seed.price * crop.spread * Math.sqrt(day) / 100;
		return {
			date: shiftDate(day),
			low: round(mid - half * 1.08),
			mid: round(mid),
			high: round(mid + half)
		};
	});
	return {
		id: seed.id,
		name: seed.name,
		transport: seed.transport,
		normalArrivals: seed.arrivals,
		history,
		forecast,
		drivers
	};
}
var crops = Object.fromEntries(SEEDS.map((seed) => [seed.id, {
	id: seed.id,
	name: seed.name,
	spoilagePct: seed.spoilagePct,
	storageCost: seed.storageCost,
	cultivationCost: seed.cultivationCost,
	markets: seed.markets.map((m) => buildMarket(seed, m))
}]));
var buyer = (id, letter, kind, place, distanceKm, wantedQty, price, history, verifiedOn) => ({
	id,
	name: {
		en: `Sample buyer ${letter}, ${kind.en}`,
		te: `నమూనా కొనుగోలుదారు ${letter}, ${kind.te}`
	},
	place: PLACES[place],
	distanceKm,
	wantedQty,
	price,
	history,
	verifiedOn
});
var KINDS = {
	puree: {
		en: "tomato purée unit",
		te: "టమాటా ప్యూరీ యూనిట్"
	},
	retail: {
		en: "vegetable retailer",
		te: "కూరగాయల రిటైలర్"
	},
	hotel: {
		en: "hotel supplier",
		te: "హోటల్ సరఫరాదారు"
	},
	dehydration: {
		en: "onion drying unit",
		te: "ఉల్లి ఎండబెట్టే యూనిట్"
	},
	masala: {
		en: "spice grinding mill",
		te: "మసాలా మిల్లు"
	},
	oleoresin: {
		en: "chilli extract plant",
		te: "మిర్చి ఎక్స్‌ట్రాక్ట్ ప్లాంట్"
	},
	exporter: {
		en: "exporter",
		te: "ఎగుమతిదారు"
	},
	rice: {
		en: "rice mill",
		te: "రైస్ మిల్లు"
	},
	poha: {
		en: "flattened rice unit",
		te: "అటుకుల యూనిట్"
	},
	feed: {
		en: "poultry feed mill",
		te: "కోళ్ల దాణా మిల్లు"
	},
	starch: {
		en: "starch factory",
		te: "స్టార్చ్ ఫ్యాక్టరీ"
	}
};
var buyers = {
	tomato: [
		buyer("t1", "A", KINDS.puree, "chittoor", 84, 120, 1930, .94, "2026-11-18"),
		buyer("t2", "B", KINDS.retail, "madanapalle", 12, 14, 1885, .81, "2026-12-03"),
		buyer("t3", "C", KINDS.hotel, "nellore", 236, 40, 1880, .88, "2026-10-27"),
		buyer("t4", "D", KINDS.puree, "kurnool", 210, 60, 2240, 0, null)
	],
	onion: [
		buyer("o1", "A", KINDS.dehydration, "kurnool", 26, 85, 2240, .9, "2026-11-09"),
		buyer("o2", "B", KINDS.retail, "vijayawada", 318, 30, 2250, .86, "2026-12-01"),
		buyer("o3", "C", KINDS.hotel, "nandyal", 71, 12, 2325, .72, "2026-10-14")
	],
	chilli: [
		buyer("c1", "A", KINDS.masala, "guntur", 18, 45, 14600, .92, "2026-11-24"),
		buyer("c2", "B", KINDS.oleoresin, "eluru", 127, 150, 14950, .96, "2026-12-08"),
		buyer("c3", "C", KINDS.exporter, "nellore", 241, 18, 15100, .78, "2026-09-30"),
		buyer("c4", "D", KINDS.exporter, "vijayawada", 38, 200, 15800, 0, null)
	],
	paddy: [
		buyer("p1", "A", KINDS.rice, "tenali", 9, 240, 2410, .95, "2026-12-05"),
		buyer("p2", "B", KINDS.poha, "guntur", 31, 55, 2475, .83, "2026-11-12"),
		buyer("p3", "C", KINDS.rice, "eluru", 104, 400, 2490, .89, "2026-10-21")
	],
	maize: [
		buyer("m1", "A", KINDS.feed, "vizianagaram", 22, 180, 2315, .91, "2026-11-27"),
		buyer("m2", "B", KINDS.starch, "eluru", 262, 500, 2240, .97, "2026-12-02"),
		buyer("m3", "C", KINDS.feed, "vizianagaram", 47, 16, 2340, .76, "2026-10-08")
	]
};
/** The worked example from chapter 15 of the project report. */
var workedExample = {
	qty: 20,
	cultivation: 3e4,
	mandi: {
		price: 2e3,
		commissionPct: 6,
		transport: 1e3,
		packing: 600
	},
	direct: {
		price: 2100,
		commissionPct: 0,
		transport: 2500,
		packing: 800
	}
};
// src/lib/speech.ts
/** Reads text aloud. Returns false when this browser cannot speak. */
function speak(text, lang, onEnd) {
	if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
	const locale = lang === "te" ? "te-IN" : "en-IN";
	const voices = window.speechSynthesis.getVoices();
	if (lang === "te" && voices.length > 0 && !voices.some((voice) => voice.lang.toLowerCase().startsWith("te"))) return false;
	const utterance = new SpeechSynthesisUtterance(text);
	utterance.lang = locale;
	utterance.rate = .92;
	utterance.onend = onEnd;
	utterance.onerror = onEnd;
	window.speechSynthesis.cancel();
	window.speechSynthesis.speak(utterance);
	return true;
}
function stopSpeaking() {
	if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
// src/components/site/controls.tsx
/** One photo holds all five crops side by side; this frames a single column. */
function cropPhoto(id, width = 1344) {
	const zoom = 5.2;
	const centre = (CROP_IDS.indexOf(id) + .5) / 5 * zoom;
	return {
		backgroundImage: `url("${`/.netlify/images?url=/img/crops.jpg&w=${width}&fm=webp`}")`,
		backgroundSize: `${zoom * 100}% auto`,
		backgroundPosition: `${(centre - .5) / 4.2 * 100}% 40%`
	};
}
function CropPicker({ value, onChange }) {
	const { t } = useLang();
	return /* @__PURE__ */ jsxs("fieldset", {
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("legend", {
			className: "mb-2 text-sm font-medium",
			children: t(s.crop)
		}), /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-5 gap-1.5 sm:gap-2",
			children: CROP_IDS.map((id) => /* @__PURE__ */ jsxs("label", {
				className: cn("cursor-pointer rounded-md border-2 bg-card p-1 text-center text-xs leading-tight has-focus-visible:ring-[3px] has-focus-visible:ring-ring/40 sm:text-sm", value === id ? "border-primary font-semibold" : "border-transparent hover:border-border"),
				children: [
					/* @__PURE__ */ jsx("input", {
						type: "radio",
						name: "crop",
						value: id,
						checked: value === id,
						onChange: () => onChange(id),
						className: "sr-only"
					}),
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "block h-12 rounded-sm bg-muted sm:h-14",
						style: cropPhoto(id, 828)
					}),
					/* @__PURE__ */ jsx("span", {
						className: "block py-1.5",
						children: t(crops[id].name)
					})
				]
			}, id))
		})]
	});
}
function NumberField({ id, label, value, onChange, error }) {
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx("label", {
			htmlFor: id,
			className: "mb-2 block text-sm font-medium",
			children: label
		}),
		/* @__PURE__ */ jsx("input", {
			id,
			inputMode: "decimal",
			autoComplete: "off",
			className: "field",
			value,
			onChange: (event) => onChange(event.target.value),
			"aria-invalid": error ? true : void 0,
			"aria-describedby": error ? `${id}-error` : void 0
		}),
		error && /* @__PURE__ */ jsx("p", {
			id: `${id}-error`,
			role: "alert",
			className: "mt-1.5 text-sm text-destructive",
			children: error
		})
	] });
}
function parseQuantity(text) {
	const value = Number(text);
	return text.trim() !== "" && value >= 1 && value <= 5e3 ? value : null;
}
/** Speaks the advice in the chosen language. Stops when the advice changes. */
function ListenButton({ text }) {
	const { lang, t } = useLang();
	const [spoken, setSpoken] = useState(null);
	const speaking = spoken === text;
	useEffect(() => stopSpeaking, [text]);
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		variant: "secondary",
		className: "h-12 px-5 text-base has-[>svg]:px-5",
		onClick: () => {
			if (speaking) {
				stopSpeaking();
				setSpoken(null);
				return;
			}
			if (speak(text, lang, () => setSpoken(null))) setSpoken(text);
			else toast.error(t(s.noVoice));
		},
		children: [speaking ? /* @__PURE__ */ jsx(Square, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Volume2, { "aria-hidden": true }), t(speaking ? s.stop : s.listen)]
	});
}
export { parseQuantity as a, buyers as c, cropPhoto as i, crops as l, ListenButton as n, AS_OF as o, NumberField as r, CROP_IDS as s, CropPicker as t, workedExample as u };
