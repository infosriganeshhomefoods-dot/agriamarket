import { l as crops, s as CROP_IDS, t as CropPicker } from "./controls-DuQPB7Ly.js";
import { i as SampleNotice } from "./router-C1PL2f7s.js";
import { i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { a as readSupply, c as weekChangePct, s as todayPrice } from "./decisions-CtxOjWi3.js";
import { r as rupees } from "./format-ncOLXRa0.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { BarChart3, Download, TrendingUp } from "lucide-react";
// src/routes/analytics.tsx?tsr-split=component
var ANALYTICS_LEVELS = [
	{
		level: {
			en: "Descriptive",
			te: "వివరణాత్మక (What happened?)"
		},
		question: {
			en: "Monthly average & 30-day trend per mandi",
			te: "మండి వారీ నెలవారీ సగటు ధర"
		}
	},
	{
		level: {
			en: "Diagnostic",
			te: "కారణ విశ్లేషణ (Why did it happen?)"
		},
		question: {
			en: "Price drop with arrival surge + rainfall lags (3, 7, 14d)",
			te: "సరుకు రాక పెరుగుదల & వర్షపాతం ప్రభావం"
		}
	},
	{
		level: {
			en: "Predictive",
			te: "భవిష్యత్ అంచనా (What may happen?)"
		},
		question: {
			en: "7-day XGBoost + LightGBM quantile range + Isolation Forest shock",
			te: "7 రోజుల అంచనా పరిధి + ఆకస్మిక హెచ్చరిక"
		}
	},
	{
		level: {
			en: "Prescriptive",
			te: "సూచనాత్మక (What can the farmer do?)"
		},
		question: {
			en: "Compare sell now, store, or sell to verified industry buyer",
			te: "ఇప్పుడే అమ్మకం, నిల్వ, లేదా కంపెనీకి అమ్మకం పోలిక"
		}
	}
];
function AnalyticsPage() {
	const { t, lang } = useLang();
	const [crop, setCrop] = useState("chilli");
	const selected = crops[crop];
	const primaryMarket = selected.markets[0];
	const { index: rawSupplyIndex, signal } = readSupply(primaryMarket);
	const supplyIndex = Number(rawSupplyIndex.toFixed(2));
	const changePct = Number(weekChangePct(primaryMarket).toFixed(1));
	const downloadPowerBiCsv = () => {
		const header = "crop,market,date,modal_price,arrivals,usual_arrivals,supply_index\n";
		const rows = [];
		for (const id of CROP_IDS) {
			const c = crops[id];
			for (const m of c.markets) {
				const idx = readSupply(m).index.toFixed(2);
				m.history.forEach((h) => {
					rows.push(`${id},${m.name.en},${h.date},${h.price},${h.arrivals},${m.normalArrivals},${idx}`);
				});
			}
		}
		const blob = new Blob([header + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "agrimarket_powerbi_demo.csv";
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-content px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h1", {
					className: "title-lg flex items-center gap-2",
					children: [/* @__PURE__ */ jsx(BarChart3, { className: "size-7 text-primary" }), t({
						en: "BI Analytics & Power BI Export",
						te: "డేటా అనలిటిక్స్ & Power BI ఎగుమతి"
					})]
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-2 max-w-reading text-muted-foreground",
					children: t({
						en: "Four levels of agricultural analytics (Ch 9) with KPIs and 1-click CSV export for Microsoft Power BI.",
						te: "అధ్యాయం 9 ప్రకారం 4 స్థాయిల విశ్లేషణ మరియు Power BI కోసం CSV డౌన్‌లోడ్."
					})
				})] }), /* @__PURE__ */ jsxs(Button, {
					type: "button",
					onClick: downloadPowerBiCsv,
					className: "bg-marigold font-semibold text-brinjal hover:bg-marigold/90",
					children: [/* @__PURE__ */ jsx(Download, { className: "size-4" }), t({
						en: "Export Power BI CSV (DEMO)",
						te: "Power BI CSV డౌన్‌లోడ్ (DEMO)"
					})]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6",
				children: /* @__PURE__ */ jsx(CropPicker, {
					value: crop,
					onChange: setCrop
				})
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "rounded-md border bg-card p-5",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "text-xs font-medium text-muted-foreground",
								children: t({
									en: "Latest Modal Price",
									te: "తాజా మోడల్ ధర"
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-3xl font-bold tabular-nums",
								children: rupees(todayPrice(primaryMarket))
							}),
							/* @__PURE__ */ jsx("span", {
								className: "text-xs text-muted-foreground",
								children: t(primaryMarket.name)
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "rounded-md border bg-card p-5",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "text-xs font-medium text-muted-foreground",
								children: t({
									en: "7-Day Price Change",
									te: "7 రోజుల ధర మార్పు"
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-3xl font-bold tabular-nums",
								children: changePct >= 0 ? `+${changePct}%` : `${changePct}%`
							}),
							/* @__PURE__ */ jsx("span", {
								className: "text-xs text-muted-foreground",
								children: lang === "te" ? "గత వారం తో పోలిస్తే" : "vs 7 days ago"
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "rounded-md border bg-card p-5",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "text-xs font-medium text-muted-foreground",
								children: t({
									en: "Supply Index",
									te: "సరఫరా సూచిక"
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-3xl font-bold tabular-nums",
								children: supplyIndex
							}),
							/* @__PURE__ */ jsx("span", {
								className: "text-xs text-muted-foreground",
								children: supplyIndex > 1.2 ? "High (>1.2)" : supplyIndex < .8 ? "Low (<0.8)" : "Normal (0.8–1.2)"
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "rounded-md border bg-card p-5",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "text-xs font-medium text-muted-foreground",
								children: t({
									en: "Market Signal",
									te: "మార్కెట్ సూచన"
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-lg font-bold capitalize",
								children: signal
							}),
							/* @__PURE__ */ jsx("span", {
								className: "text-xs text-muted-foreground",
								children: t({
									en: "Arrivals vs price trend",
									te: "రాక & ధర ధోరణి"
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-card p-6",
				children: [/* @__PURE__ */ jsxs("h2", {
					className: "flex items-center gap-2 text-xl font-bold",
					children: [/* @__PURE__ */ jsx(TrendingUp, { className: "size-5 text-primary" }), t({
						en: "Cross-Mandi Comparison Matrix",
						te: "మండీల వారీ ధరల పోలిక"
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-4 overflow-x-auto",
					children: /* @__PURE__ */ jsxs("table", {
						className: "w-full text-left text-sm",
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
							className: "border-b text-muted-foreground",
							children: [
								/* @__PURE__ */ jsx("th", {
									className: "py-2 pr-4",
									children: t({
										en: "Mandi",
										te: "మండి"
									})
								}),
								/* @__PURE__ */ jsx("th", {
									className: "py-2 pr-4",
									children: t({
										en: "Modal Price",
										te: "మోడల్ ధర"
									})
								}),
								/* @__PURE__ */ jsx("th", {
									className: "py-2 pr-4",
									children: t({
										en: "7d Forecast Mid",
										te: "7 రోజుల అంచనా"
									})
								}),
								/* @__PURE__ */ jsx("th", {
									className: "py-2 pr-4",
									children: t({
										en: "7d Change",
										te: "7 రోజుల మార్పు"
									})
								}),
								/* @__PURE__ */ jsx("th", {
									className: "py-2",
									children: t({
										en: "Signal",
										te: "సూచన"
									})
								})
							]
						}) }), /* @__PURE__ */ jsx("tbody", { children: selected.markets.map((m) => {
							const lastFc = m.forecast[6];
							const chg = Number(weekChangePct(m).toFixed(1));
							const { signal: mSignal } = readSupply(m);
							return /* @__PURE__ */ jsxs("tr", {
								className: "border-b last:border-0",
								children: [
									/* @__PURE__ */ jsx("td", {
										className: "py-3 pr-4 font-semibold",
										children: t(m.name)
									}),
									/* @__PURE__ */ jsx("td", {
										className: "py-3 pr-4 tabular-nums",
										children: rupees(todayPrice(m))
									}),
									/* @__PURE__ */ jsx("td", {
										className: "py-3 pr-4 tabular-nums",
										children: rupees(lastFc.mid)
									}),
									/* @__PURE__ */ jsx("td", {
										className: "py-3 pr-4 tabular-nums",
										children: chg >= 0 ? `+${chg}%` : `${chg}%`
									}),
									/* @__PURE__ */ jsx("td", {
										className: "py-3 capitalize",
										children: mSignal
									})
								]
							}, m.id);
						}) })]
					})
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-card p-6",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-xl font-bold",
					children: t({
						en: "Four Levels of Analytics (Ch 9.1)",
						te: "విశ్లేషణ యొక్క 4 స్థాయిలు (Ch 9.1)"
					})
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-4 grid gap-4 md:grid-cols-2",
					children: ANALYTICS_LEVELS.map((item) => /* @__PURE__ */ jsxs("div", {
						className: "rounded-md border p-4",
						children: [/* @__PURE__ */ jsx("strong", {
							className: "text-base",
							children: t(item.level)
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: t(item.question)
						})]
					}, item.level.en))
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-secondary p-6 text-sm",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-lg font-bold",
					children: t({
						en: "Power BI Desktop Setup (Ch 9)",
						te: "Power BI డెస్క్‌టాప్ సెటప్"
					})
				}), /* @__PURE__ */ jsxs("ol", {
					className: "mt-2 list-decimal space-y-1 pl-5 text-muted-foreground",
					children: [
						/* @__PURE__ */ jsxs("li", { children: [
							"Click ",
							/* @__PURE__ */ jsx("strong", { children: "Export Power BI CSV (DEMO)" }),
							" above (or use your cleaned AGMARKNET CSV)."
						] }),
						/* @__PURE__ */ jsxs("li", { children: [
							"Open ",
							/* @__PURE__ */ jsx("strong", { children: "Power BI Desktop → Get Data → Text/CSV" }),
							" and load ",
							/* @__PURE__ */ jsx("code", { children: "agrimarket_powerbi_demo.csv" }),
							"."
						] }),
						/* @__PURE__ */ jsxs("li", { children: [
							"Create DAX measure: ",
							/* @__PURE__ */ jsx("code", { children: "Supply Index = DIVIDE(AVERAGE(arrivals), AVERAGE(usual_arrivals))" }),
							"."
						] }),
						/* @__PURE__ */ jsx("li", { children: "Add visuals: Line chart (Price over Date), Clustered Bar (Arrivals vs Usual), Matrix (Crop × Mandi), KPI Card (Supply Index)." })
					]
				})]
			})
		]
	})] });
}
export { AnalyticsPage as component };
