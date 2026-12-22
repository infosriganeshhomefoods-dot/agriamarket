import { l as crops, n as ListenButton, t as CropPicker } from "./controls-DuQPB7Ly.js";
import { i as SampleNotice } from "./router-C1PL2f7s.js";
import { r as rupees } from "./format-ncOLXRa0.js";
import { r as useLang } from "./i18n-DYHw9Oqc.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { AlertTriangle, MapPin, Warehouse } from "lucide-react";
// src/routes/storage.tsx?tsr-split=component
var GUIDANCE = {
	paddy: {
		sign: {
			en: "Most grains straw coloured",
			te: "దాదాపు గింజలు గడ్డి రంగులోకి మారడం"
		},
		method: {
			en: "Dry to 12–14% moisture; clean, raised, moisture-proof storage.",
			te: "12–14% తేమ వరకు ఆరబెట్టి, ఎత్తైన పొడి గిడ్డంగిలో నిల్వ చేయండి."
		},
		source: "ICAR post-harvest reference (DEMO)"
	},
	maize: {
		sign: {
			en: "Dry husk, hard grain",
			te: "ఎండిన పొట్టు, గట్టి గింజ"
		},
		method: {
			en: "Dry to ~12% moisture; control insects; use hermetic storage bags.",
			te: "12% తేమకు ఆరబెట్టి, పురుగుల నియంత్రణతో హెర్మెటిక్ సంచుల్లో నిల్వ చేయండి."
		},
		source: "ICAR post-harvest reference (DEMO)"
	},
	onion: {
		sign: {
			en: "Neck fall",
			te: "కాండం వాలిపోవడం"
		},
		method: {
			en: "Cure in shade and store in ventilated structures.",
			te: "నీడలో ఆరబెట్టి, గాలి తగిలేలా నిల్వ చేయండి."
		},
		source: "ICAR-DOGR reference (DEMO)"
	},
	tomato: {
		sign: {
			en: "Mature green to breaker stage for distance transport",
			te: "దూర రవాణా కోసం ఆకుపచ్చ-పసుపు దశ"
		},
		method: {
			en: "Shade, crates at 12–15°C; process surplus into puree.",
			te: "నీడలో క్రేట్లలో 12–15°C వద్ద ఉంచండి; మిగులును ప్యూరీగా మార్చండి."
		},
		source: "ICAR-IIHR reference (DEMO)"
	},
	chilli: {
		sign: {
			en: "Fully red for dry chilli",
			te: "ఎండు మిర్చి కోసం పూర్తిగా ఎర్రగా పండటం"
		},
		method: {
			en: "Dry to ~10% moisture; keep off damp floors; cold storage for long holding.",
			te: "10% తేమ వరకు ఆరబెట్టి, తడి లేని నేలపై లేదా కోల్డ్ స్టోరేజీలో నిల్వ చేయండి."
		},
		source: "Spice Board / ICAR reference (DEMO)"
	}
};
var DEMO_FACILITIES = [
	{
		id: "1",
		name: "Madanapalle Cold Room (DEMO)",
		type: "cold",
		district: "Annamayya",
		distanceKm: 6.2,
		contact: "DEMO-08571-220111",
		verifiedAt: "2026-11-15"
	},
	{
		id: "2",
		name: "Guntur Mirchi Yard Cold Storage (DEMO)",
		type: "cold",
		district: "Guntur",
		distanceKm: 9.8,
		contact: "DEMO-0863-220222",
		verifiedAt: "2026-11-10"
	},
	{
		id: "3",
		name: "Kurnool State Warehouse (DEMO)",
		type: "warehouse",
		district: "Kurnool",
		distanceKm: 11.4,
		contact: "DEMO-08518-220333",
		verifiedAt: "2026-10-28"
	}
];
function StoragePage() {
	const { t, lang } = useLang();
	const [crop, setCrop] = useState("chilli");
	const [qty, setQty] = useState(20);
	const [todayPrice, setTodayPrice] = useState(14500);
	const [laterPrice, setLaterPrice] = useState(15400);
	const [lossPct, setLossPct] = useState(3);
	const [days, setDays] = useState(7);
	const [storageCost, setStorageCost] = useState(2200);
	const [extraTransport, setExtraTransport] = useState(800);
	const [typeFilter, setTypeFilter] = useState("all");
	const g = GUIDANCE[crop];
	const remainingQty = qty * (1 - lossPct / 100);
	const gain = Math.round(laterPrice * remainingQty - todayPrice * qty - storageCost - extraTransport);
	const filteredFacilities = DEMO_FACILITIES.filter((f) => typeFilter === "all" || f.type === typeFilter);
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-content px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "title-lg",
				children: t({
					en: "Preservation, Store-or-Sell & Nearby Storage",
					te: "నిల్వ పద్ధతులు, నిల్వ-అమ్మకం పోలిక & సమీప కేంద్రాలు"
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6",
				children: /* @__PURE__ */ jsx(CropPicker, {
					value: crop,
					onChange: setCrop
				})
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-8 rounded-md border bg-card p-6",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsxs("h2", {
							className: "text-xl font-bold",
							children: [
								t(crops[crop].name),
								" — ",
								t({
									en: "Harvest & Preservation",
									te: "కోత మరియు నిల్వ సూచనలు"
								})
							]
						}), /* @__PURE__ */ jsx(ListenButton, { text: `${t(crops[crop].name)}. ${t(g.sign)}. ${t(g.method)}` })]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							/* @__PURE__ */ jsx("strong", { children: t({
								en: "Harvest sign:",
								te: "కోత సంకేతం:"
							}) }),
							" ",
							t(g.sign)
						]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "mt-2",
						children: [
							/* @__PURE__ */ jsx("strong", { children: t({
								en: "Preservation:",
								te: "నిల్వ విధానం:"
							}) }),
							" ",
							t(g.method)
						]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "mt-2 text-xs text-muted-foreground",
						children: [
							t({
								en: "Source:",
								te: "మూలం:"
							}),
							" ",
							g.source
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-card p-6",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "text-xl font-bold",
						children: t({
							en: "Store or Sell Calculator",
							te: "నిల్వ చేయాలా లేదా ఇప్పుడే అమ్మాలా?"
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-4 grid gap-3 sm:grid-cols-3 md:grid-cols-4 text-sm",
						children: [
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "Qty (qtl)",
								te: "పరిమాణం"
							}) }), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								value: qty,
								onChange: (e) => setQty(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "Today's price",
								te: "నేటి ధర"
							}) }), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								value: todayPrice,
								onChange: (e) => setTodayPrice(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "Expected later price",
								te: "తర్వాత ధర"
							}) }), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								value: laterPrice,
								onChange: (e) => setLaterPrice(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "Loss (%)",
								te: "నష్టం (%)"
							}) }), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 0,
								max: 100,
								value: lossPct,
								onChange: (e) => setLossPct(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "Days",
								te: "రోజులు"
							}) }), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								value: days,
								onChange: (e) => setDays(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "Storage cost",
								te: "నిల్వ ఖర్చు"
							}) }), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 0,
								value: storageCost,
								onChange: (e) => setStorageCost(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "Extra transport",
								te: "అదనపు రవాణా"
							}) }), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 0,
								value: extraTransport,
								onChange: (e) => setExtraTransport(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] })
						]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "mt-4 text-lg font-bold",
						children: [
							t({
								en: "Net gain from storing:",
								te: "నిల్వ ద్వారా నికర లాభం:"
							}),
							" ",
							rupees(gain),
							" (",
							gain > 0 ? lang === "te" ? "నిల్వ లాభదాయకం" : "Store" : lang === "te" ? "ఇప్పుడే అమ్మండి" : "Sell now",
							")"
						]
					}),
					days > 7 && /* @__PURE__ */ jsxs("p", {
						role: "alert",
						className: "mt-2 flex items-center gap-2 rounded-md bg-marigold/20 p-2 text-sm font-semibold text-brinjal",
						children: [/* @__PURE__ */ jsx(AlertTriangle, { className: "size-4 shrink-0" }), t({
							en: "Price forecast covers 7 days only; do not use it to advise months of storage.",
							te: "ధర అంచనా 7 రోజులకు మాత్రమే; నెలల తరబడి నిల్వకు దీనిని వాడకండి."
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-card p-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ jsxs("h2", {
						className: "flex items-center gap-2 text-xl font-bold",
						children: [/* @__PURE__ */ jsx(Warehouse, { className: "size-5 text-primary" }), t({
							en: "Nearby Storage Facilities (DEMO)",
							te: "సమీప నిల్వ కేంద్రాలు (DEMO)"
						})]
					}), /* @__PURE__ */ jsxs("select", {
						value: typeFilter,
						onChange: (e) => setTypeFilter(e.target.value),
						className: "rounded-md border p-2 text-sm",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "all",
								children: t({
									en: "All types",
									te: "అన్ని రకాలు"
								})
							}),
							/* @__PURE__ */ jsx("option", {
								value: "cold",
								children: t({
									en: "Cold storage",
									te: "కోల్డ్ స్టోరేజ్"
								})
							}),
							/* @__PURE__ */ jsx("option", {
								value: "warehouse",
								children: t({
									en: "Warehouse",
									te: "గిడ్డంగి"
								})
							})
						]
					})]
				}), /* @__PURE__ */ jsx("ul", {
					className: "mt-4 space-y-3",
					children: filteredFacilities.map((f) => /* @__PURE__ */ jsxs("li", {
						className: "rounded-md border p-4 text-sm",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap justify-between gap-2",
							children: [/* @__PURE__ */ jsx("strong", {
								className: "text-base",
								children: f.name
							}), /* @__PURE__ */ jsxs("span", {
								className: "flex items-center gap-1 text-muted-foreground",
								children: [
									/* @__PURE__ */ jsx(MapPin, { className: "size-4" }),
									" ",
									f.distanceKm,
									" km · ",
									f.district
								]
							})]
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-muted-foreground",
							children: [
								"Contact: ",
								f.contact,
								" · Verified: ",
								f.verifiedAt,
								" · ",
								t({
									en: "Confirm capacity by phone.",
									te: "ఖాళీ స్థలాన్ని ఫోన్‌లో నిర్ధారించుకోండి."
								})
							]
						})]
					}, f.id))
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-secondary p-6 text-sm",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-lg font-bold",
					children: t({
						en: "Global Agricultural Technologies (Ch 13)",
						te: "ఆధునిక ప్రపంచ వ్యవసాయ పద్ధతులు (Ch 13)"
					})
				}), /* @__PURE__ */ jsxs("ul", {
					className: "mt-2 list-disc space-y-1 pl-5 text-muted-foreground",
					children: [
						/* @__PURE__ */ jsx("li", { children: "Drip irrigation & fertigation — moisture-based irrigation advice" }),
						/* @__PURE__ */ jsx("li", { children: "Solar-powered cold rooms — low-cost cooling option" }),
						/* @__PURE__ */ jsx("li", { children: "Hermetic storage bags — recommended for paddy and maize" }),
						/* @__PURE__ */ jsx("li", { children: "Future scope: Satellite NDVI crop monitoring and licensed drones" })
					]
				})]
			})
		]
	})] });
}
export { StoragePage as component };
