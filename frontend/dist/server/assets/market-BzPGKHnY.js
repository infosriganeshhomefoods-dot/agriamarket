import { a as signedPct, i as shortDate, n as longDate, o as signedRupees, r as rupees, s as weekday, t as count } from "./format-ncOLXRa0.js";
import { a as cn, i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as s, r as signalText } from "./strings-CCqjijUp.js";
import { a as parseQuantity, l as crops, n as ListenButton, o as AS_OF, r as NumberField, t as CropPicker } from "./controls-DuQPB7Ly.js";
import { i as SampleNotice, r as Route } from "./router-C1PL2f7s.js";
import { a as readSupply, c as weekChangePct, i as readShock, s as todayPrice, t as compareWaiting } from "./decisions-CtxOjWi3.js";
import { useCallback, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, TriangleAlert } from "lucide-react";
// src/components/site/charts.tsx
var LEFT = 58;
var RIGHT = 14;
/** Draws at real pixel size, so labels stay readable on a phone. */
function useWidth() {
	const [width, setWidth] = useState(680);
	return {
		ref: useCallback((node) => {
			if (!node) return;
			const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, Math.round(entry.contentRect.width))));
			observer.observe(node);
			return () => observer.disconnect();
		}, []),
		width
	};
}
function niceTicks(min, max) {
	const rough = (max - min) / 4 || 1;
	const power = Math.pow(10, Math.floor(Math.log10(rough)));
	const step = [
		1,
		2,
		2.5,
		5,
		10
	].map((m) => m * power).find((n) => n >= rough) ?? rough;
	const ticks = [];
	for (let v = Math.floor(min / step) * step; v < max + step; v += step) ticks.push(Math.round(v));
	return ticks;
}
/** Pointer and arrow keys both move the same reading position. */
function useReading(length, start) {
	const [index, setIndex] = useState(null);
	const move = (step) => setIndex((i) => Math.min(length - 1, Math.max(0, (i ?? start) + step)));
	return {
		index: index === null ? null : Math.min(index, length - 1),
		setIndex,
		handlers: {
			tabIndex: 0,
			onFocus: () => setIndex((i) => i ?? start),
			onBlur: () => setIndex(null),
			onPointerLeave: () => setIndex(null),
			onKeyDown: (event) => {
				if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
				event.preventDefault();
				move(event.key === "ArrowLeft" ? -1 : 1);
			}
		}
	};
}
function Tooltip({ x, width, children }) {
	const flip = x > width / 2;
	return /* @__PURE__ */ jsx("div", {
		role: "status",
		className: "pointer-events-none absolute top-1 rounded-md border bg-popover px-3 py-2 text-sm shadow-md",
		style: flip ? { right: width - x + 10 } : { left: x + 10 },
		children
	});
}
var line = (points) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
function PriceChart({ market }) {
	const { lang, t } = useLang();
	const { ref, width } = useWidth();
	const { history, forecast } = market;
	const total = history.length + forecast.length;
	const todayIndex = history.length - 1;
	const { index, setIndex, handlers } = useReading(total, todayIndex);
	const height = 320;
	const top = 26;
	const ticks = niceTicks(Math.min(...history.map((d) => d.price), ...forecast.map((d) => d.low)), Math.max(...history.map((d) => d.price), ...forecast.map((d) => d.high)));
	const min = ticks[0];
	const max = ticks[ticks.length - 1];
	const x = (i) => LEFT + i / (total - 1) * (width - LEFT - RIGHT);
	const y = (v) => top + (1 - (v - min) / (max - min)) * 264;
	const today = history[todayIndex];
	const start = [x(todayIndex), y(today.price)];
	const at = (i) => x(todayIndex + 1 + i);
	const band = line([start, ...forecast.map((d, i) => [at(i), y(d.high)])]) + [...forecast].map((d, i) => `L${at(i).toFixed(1)} ${y(d.low).toFixed(1)}`).reverse().join("") + "Z";
	const past = index !== null && index <= todayIndex ? history[index] : null;
	const next = index !== null && index > todayIndex ? forecast[index - todayIndex - 1] : null;
	const last = forecast[forecast.length - 1];
	const dateLabels = width < 480 ? [0, 15] : [
		0,
		7,
		14,
		21
	];
	return /* @__PURE__ */ jsxs("figure", { children: [/* @__PURE__ */ jsxs("figcaption", { children: [
		/* @__PURE__ */ jsx("h2", {
			className: "title-md",
			children: t(s.priceChart)
		}),
		/* @__PURE__ */ jsx("p", {
			className: "text-sm text-muted-foreground",
			children: t(s.priceChartHint)
		}),
		/* @__PURE__ */ jsxs("ul", {
			className: "mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm",
			children: [
				/* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "h-0.5 w-5 bg-chart-1"
					}), t(s.pastPrice)]
				}),
				/* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "h-0.5 w-5 bg-chart-2"
					}), t(s.forecast)]
				}),
				/* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "h-3 w-5 rounded-xs bg-chart-2/20"
					}), t(s.range)]
				})
			]
		})
	] }), /* @__PURE__ */ jsxs("div", {
		ref,
		className: "relative mt-2",
		children: [/* @__PURE__ */ jsxs("svg", {
			width,
			height,
			role: "group",
			"aria-label": `${t(s.priceChart)}. ${t(s.chartKeys)}`,
			className: "block max-w-full touch-pan-y rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
			...handlers,
			onPointerMove: (event) => {
				const box = event.currentTarget.getBoundingClientRect();
				const share = (event.clientX - box.left - LEFT) / (width - LEFT - RIGHT);
				setIndex(Math.min(total - 1, Math.max(0, Math.round(share * (total - 1)))));
			},
			children: [
				ticks.map((tick) => /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
					x1: LEFT,
					x2: width - RIGHT,
					y1: y(tick),
					y2: y(tick),
					className: "stroke-border"
				}), /* @__PURE__ */ jsx("text", {
					x: 50,
					y: y(tick) + 4,
					textAnchor: "end",
					className: "fill-muted-foreground text-[0.75rem]",
					children: count(tick)
				})] }, tick)),
				dateLabels.map((i) => /* @__PURE__ */ jsx("text", {
					x: x(i),
					y: 312,
					textAnchor: i ? "middle" : "start",
					className: "fill-muted-foreground text-[0.75rem]",
					children: shortDate(history[i].date, lang)
				}, i)),
				/* @__PURE__ */ jsx("text", {
					x: width - RIGHT,
					y: 312,
					textAnchor: "end",
					className: "fill-muted-foreground text-[0.75rem]",
					children: shortDate(last.date, lang)
				}),
				/* @__PURE__ */ jsx("line", {
					x1: start[0],
					x2: start[0],
					y1: 20,
					y2: 290,
					className: "stroke-input"
				}),
				/* @__PURE__ */ jsx("text", {
					x: start[0],
					y: 14,
					textAnchor: "middle",
					className: "fill-foreground text-[0.75rem] font-semibold",
					children: t(s.today)
				}),
				/* @__PURE__ */ jsx("path", {
					d: band,
					className: "fill-chart-2/20"
				}),
				/* @__PURE__ */ jsx("path", {
					d: line(history.map((d, i) => [x(i), y(d.price)])),
					className: "fill-none stroke-chart-1",
					strokeWidth: 2,
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ jsx("path", {
					d: line([start, ...forecast.map((d, i) => [at(i), y(d.mid)])]),
					className: "fill-none stroke-chart-2",
					strokeWidth: 2,
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ jsx("circle", {
					cx: start[0],
					cy: start[1],
					r: 5,
					className: "fill-chart-1 stroke-card",
					strokeWidth: 2
				}),
				/* @__PURE__ */ jsx("circle", {
					cx: at(6),
					cy: y(last.mid),
					r: 5,
					className: "fill-chart-2 stroke-card",
					strokeWidth: 2
				}),
				index !== null && /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
					x1: x(index),
					x2: x(index),
					y1: top,
					y2: 290,
					className: "stroke-foreground/50"
				}), /* @__PURE__ */ jsx("circle", {
					cx: x(index),
					cy: y(past ? past.price : next?.mid ?? today.price),
					r: 5,
					className: past ? "fill-chart-1 stroke-card" : "fill-chart-2 stroke-card",
					strokeWidth: 2
				})] })
			]
		}), index !== null && (past || next) && /* @__PURE__ */ jsxs(Tooltip, {
			x: x(index),
			width,
			children: [
				/* @__PURE__ */ jsx("strong", {
					className: "block text-base",
					children: rupees(past ? past.price : next.mid)
				}),
				next && /* @__PURE__ */ jsxs("span", {
					className: "block",
					children: [
						rupees(next.low),
						" – ",
						rupees(next.high)
					]
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "text-muted-foreground",
					children: [
						shortDate((past ?? next).date, lang),
						",",
						" ",
						t(past ? s.pastPrice : s.forecast)
					]
				})
			]
		})]
	})] });
}
function ArrivalsChart({ market }) {
	const { lang, t } = useLang();
	const { ref, width } = useWidth();
	const days = market.history.slice(-14);
	const { index, setIndex, handlers } = useReading(days.length, days.length - 1);
	const height = 220;
	const top = 24;
	const usual = market.normalArrivals;
	const ticks = niceTicks(0, Math.max(usual, ...days.map((d) => d.arrivals)));
	const max = ticks[ticks.length - 1];
	const y = (v) => top + (1 - v / max) * 168;
	const slot = (width - LEFT - RIGHT) / days.length;
	const bar = Math.min(24, slot - 3);
	const x = (i) => LEFT + slot * i + (slot - bar) / 2;
	return /* @__PURE__ */ jsxs("figure", { children: [/* @__PURE__ */ jsxs("figcaption", { children: [/* @__PURE__ */ jsx("h2", {
		className: "title-md",
		children: t(s.arrivalsTitle)
	}), /* @__PURE__ */ jsx("p", {
		className: "text-sm text-muted-foreground",
		children: t(s.arrivalsHint)
	})] }), /* @__PURE__ */ jsxs("div", {
		ref,
		className: "relative mt-2",
		children: [/* @__PURE__ */ jsxs("svg", {
			width,
			height,
			role: "group",
			"aria-label": `${t(s.arrivalsTitle)}. ${t(s.usual)} ${count(usual)}. ${t(s.chartKeys)}`,
			className: "block max-w-full touch-pan-y rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
			...handlers,
			onPointerMove: (event) => {
				const box = event.currentTarget.getBoundingClientRect();
				const i = Math.floor((event.clientX - box.left - LEFT) / slot);
				setIndex(i >= 0 && i < days.length ? i : null);
			},
			children: [
				ticks.map((tick) => /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
					x1: LEFT,
					x2: width - RIGHT,
					y1: y(tick),
					y2: y(tick),
					className: "stroke-border"
				}), /* @__PURE__ */ jsx("text", {
					x: 50,
					y: y(tick) + 4,
					textAnchor: "end",
					className: "fill-muted-foreground text-[0.75rem]",
					children: count(tick)
				})] }, tick)),
				days.map((d, i) => {
					const barTop = y(d.arrivals);
					const base = 192;
					const r = Math.min(4, bar / 2);
					return /* @__PURE__ */ jsx("path", {
						d: `M${x(i)} ${base}V${barTop + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${base}Z`,
						className: index === i ? "fill-primary" : "fill-chart-1"
					}, d.date);
				}),
				/* @__PURE__ */ jsx("line", {
					x1: LEFT,
					x2: width - RIGHT,
					y1: y(usual),
					y2: y(usual),
					className: "stroke-foreground",
					strokeWidth: 1.5,
					strokeDasharray: "6 4"
				}),
				/* @__PURE__ */ jsxs("text", {
					x: width - RIGHT,
					y: 14,
					textAnchor: "end",
					className: "fill-foreground text-[0.75rem] font-semibold",
					children: [
						"- - ",
						t(s.usual),
						": ",
						count(usual)
					]
				}),
				/* @__PURE__ */ jsx("text", {
					x: LEFT,
					y: 212,
					className: "fill-muted-foreground text-[0.75rem]",
					children: shortDate(days[0].date, lang)
				}),
				/* @__PURE__ */ jsx("text", {
					x: width - RIGHT,
					y: 212,
					textAnchor: "end",
					className: "fill-muted-foreground text-[0.75rem]",
					children: t(s.today)
				})
			]
		}), index !== null && /* @__PURE__ */ jsxs(Tooltip, {
			x: x(index) + bar / 2,
			width,
			children: [/* @__PURE__ */ jsx("strong", {
				className: "block text-base",
				children: count(days[index].arrivals)
			}), /* @__PURE__ */ jsxs("span", {
				className: "text-muted-foreground",
				children: [
					shortDate(days[index].date, lang),
					". ",
					t(s.usual),
					": ",
					count(usual)
				]
			})]
		})]
	})] });
}
/** Each factor pushes the 7-day price up (right) or down (left). */
function DriverBars({ market }) {
	const { t } = useLang();
	const largest = Math.max(...market.drivers.map((d) => Math.abs(d.amount)), 1);
	return /* @__PURE__ */ jsxs("section", { children: [
		/* @__PURE__ */ jsx("h2", {
			className: "title-md",
			children: t(s.driversTitle)
		}),
		/* @__PURE__ */ jsx("p", {
			className: "mt-1 text-sm text-muted-foreground",
			children: t(s.driversHint)
		}),
		/* @__PURE__ */ jsx("ul", {
			className: "mt-5 space-y-4",
			children: market.drivers.map((driver) => {
				const share = Math.abs(driver.amount) / largest * 50;
				const up = driver.amount >= 0;
				return /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("div", {
					className: "flex justify-between gap-4",
					children: [/* @__PURE__ */ jsx("span", { children: t(driver.label) }), /* @__PURE__ */ jsx("span", {
						className: "font-semibold tabular-nums",
						children: signedRupees(driver.amount)
					})]
				}), /* @__PURE__ */ jsxs("div", {
					"aria-hidden": true,
					className: "relative mt-1.5 h-3",
					children: [/* @__PURE__ */ jsx("span", { className: "absolute inset-y-[-3px] left-1/2 w-px bg-input" }), /* @__PURE__ */ jsx("span", {
						className: up ? "absolute inset-y-0 rounded-r-sm bg-leaf" : "absolute inset-y-0 rounded-l-sm bg-destructive",
						style: up ? {
							left: "50%",
							width: `${share}%`
						} : {
							right: "50%",
							width: `${share}%`
						}
					})]
				})] }, driver.label.en);
			})
		})
	] });
}
// src/routes/market.tsx?tsr-split=component
function MarketPage() {
	const { t } = useLang();
	const search = Route.useSearch();
	const navigate = useNavigate();
	const [quantityText, setQuantityText] = useState("20");
	const crop = crops[search.crop ?? "tomato"];
	const market = crop.markets.find((m) => m.id === search.mandi) ?? crop.markets[0];
	const quantity = parseQuantity(quantityText);
	const show = (next) => void navigate({
		to: "/market",
		search: next,
		resetScroll: false
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("main", {
		className: "mx-auto max-w-content px-4 py-8 sm:px-6 lg:py-12",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "title-lg",
				children: t(s.marketTitle)
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr_1fr] lg:items-start",
				children: [
					/* @__PURE__ */ jsx(CropPicker, {
						value: crop.id,
						onChange: (id) => show({ crop: id })
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "mandi",
						className: "mb-2 block text-sm font-medium",
						children: t(s.mandi)
					}), /* @__PURE__ */ jsx("select", {
						id: "mandi",
						className: "field",
						value: market.id,
						onChange: (event) => show({
							crop: crop.id,
							mandi: event.target.value
						}),
						children: crop.markets.map((m) => /* @__PURE__ */ jsx("option", {
							value: m.id,
							children: t(m.name)
						}, m.id))
					})] }),
					/* @__PURE__ */ jsx(NumberField, {
						id: "quantity",
						label: t(s.quantity),
						value: quantityText,
						onChange: setQuantityText,
						error: quantity === null ? t(s.quantityError) : void 0
					})
				]
			}),
			/* @__PURE__ */ jsx(Advice, {
				crop,
				market,
				quantity: quantity ?? 20,
				stale: quantity === null
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[1.75fr_1fr]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx(PriceChart, { market }, `${crop.id}-${market.id}`), /* @__PURE__ */ jsx(ForecastTable, { market })]
				}), /* @__PURE__ */ jsx(DriverBars, { market })]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-12 grid gap-x-12 gap-y-10 border-t pt-10 lg:grid-cols-[1fr_1.4fr]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx(ArrivalsChart, { market }, `${crop.id}-${market.id}`), /* @__PURE__ */ jsx(SupplyNote, { market })]
				}), /* @__PURE__ */ jsx(MarketTable, {
					crop,
					current: market.id,
					onPick: (id) => show({
						crop: crop.id,
						mandi: id
					})
				})]
			})
		]
	})] });
}
function buildAdvice(crop, market, quantity) {
	const { best, sellNow } = compareWaiting(crop, market, quantity);
	const last = market.forecast[6];
	const qty = count(quantity);
	const price = rupees(todayPrice(market));
	const low = rupees(last.low);
	const high = rupees(last.high);
	const headline = sellNow ? {
		en: "Selling now looks better",
		te: "ఇప్పుడే అమ్మడం మేలు"
	} : {
		en: `Waiting until ${weekday(best.date, "en")} may pay more`,
		te: `${weekday(best.date, "te")} వరకు ఆగితే ఎక్కువ రావచ్చు`
	};
	const wait = Math.abs(best.gain);
	const loss = Math.abs(best.gainIfLow);
	const body = sellNow ? {
		en: `If you hold ${qty} quintals, even the best day ahead leaves you about ${rupees(wait)} worse off once weight loss and storage are counted.`,
		te: `${qty} క్వింటాళ్లు నిల్వ ఉంచితే, బరువు తగ్గడం, నిల్వ ఖర్చు కలిపి చూస్తే మంచి రోజున కూడా సుమారు ${rupees(wait)} నష్టం రావచ్చు.`
	} : {
		en: `On ${qty} quintals you could gain about ${rupees(best.gain)} after storage and weight loss. If the price lands at the low end, you would ${best.gainIfLow < 0 ? "lose" : "still gain"} about ${rupees(loss)}.`,
		te: `${qty} క్వింటాళ్లకు నిల్వ ఖర్చు, బరువు తగ్గుదల పోగా సుమారు ${rupees(best.gain)} ఎక్కువ రావచ్చు. ధర కనిష్ఠ స్థాయికి వస్తే సుమారు ${rupees(loss)} ${best.gainIfLow < 0 ? "నష్టం రావచ్చు" : "లాభమే వస్తుంది"}.`
	};
	return {
		headline,
		body,
		spoken: {
			en: `${crop.name.en}, ${market.name.en}. Today's price is ${price} per quintal. In 7 days it may be between ${low} and ${high}. ${headline.en}. ${body.en}`,
			te: `${crop.name.te}, ${market.name.te}. ఈ రోజు ధర క్వింటాల్‌కు ${price}. 7 రోజుల్లో ${low} నుంచి ${high} మధ్య ఉండవచ్చు. ${headline.te}. ${body.te}`
		},
		price,
		low,
		high
	};
}
function Advice({ crop, market, quantity, stale }) {
	const { lang, t } = useLang();
	const advice = buildAdvice(crop, market, quantity);
	const shock = readShock(market);
	const change = Math.abs(shock.pct).toFixed(0);
	const shockBody = {
		en: `The forecast is ${change}% ${shock.pct < 0 ? "below" : "above"} today’s price in 7 days.`,
		te: `7 రోజుల్లో ధర ఈ రోజు కంటే ${change}% ${shock.pct < 0 ? "తగ్గవచ్చు" : "పెరగవచ్చు"}.`
	};
	return /* @__PURE__ */ jsxs("section", {
		"aria-live": "polite",
		className: cn("mt-8 overflow-hidden rounded-md bg-brinjal text-white transition-opacity motion-reduce:transition-none", stale && "opacity-50"),
		children: [shock.alert && /* @__PURE__ */ jsxs("p", {
			className: "flex items-start gap-3 bg-destructive px-5 py-3 sm:px-8",
			children: [/* @__PURE__ */ jsx(TriangleAlert, {
				"aria-hidden": true,
				className: "mt-0.5 size-5 shrink-0"
			}), /* @__PURE__ */ jsxs("span", { children: [
				/* @__PURE__ */ jsxs("strong", { children: [t(s.shockTitle), "."] }),
				" ",
				t(shockBody)
			] })]
		}), /* @__PURE__ */ jsxs("div", {
			className: "grid gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[1.6fr_1fr] lg:gap-14 lg:py-10",
			children: [/* @__PURE__ */ jsxs("div", { children: [
				/* @__PURE__ */ jsx("h2", {
					className: "title-lg",
					children: t(advice.headline)
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-3 max-w-reading text-lg text-white/90",
					children: t(advice.body)
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-6 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ jsx(ListenButton, { text: t(advice.spoken) }), /* @__PURE__ */ jsx(Button, {
						asChild: true,
						className: "h-12 bg-marigold px-5 text-base font-semibold text-brinjal hover:bg-marigold/90 has-[>svg]:px-5",
						children: /* @__PURE__ */ jsxs(Link, {
							to: "/sell",
							search: {
								crop: crop.id,
								mandi: market.id
							},
							children: [t(s.goSell), /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true })]
						})
					})]
				})
			] }), /* @__PURE__ */ jsxs("dl", {
				className: "grid grid-cols-2 gap-6 lg:grid-cols-1 lg:border-l lg:border-white/20 lg:pl-10",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("dt", {
					className: "text-sm text-white/80",
					children: [
						t(s.today),
						", ",
						t(s.perQuintal)
					]
				}), /* @__PURE__ */ jsx("dd", {
					className: "text-4xl font-bold tabular-nums",
					children: advice.price
				})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("dt", {
					className: "text-sm text-white/80",
					children: [
						t(s.forecast),
						", ",
						shortDate(market.forecast[6].date, lang)
					]
				}), /* @__PURE__ */ jsxs("dd", {
					className: "text-2xl font-semibold tabular-nums",
					children: [
						advice.low,
						" – ",
						advice.high
					]
				})] })]
			})]
		})]
	});
}
function ForecastTable({ market }) {
	const { lang, t } = useLang();
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("details", {
		className: "mt-3",
		children: [/* @__PURE__ */ jsx("summary", {
			className: "min-h-11 cursor-pointer py-2 font-medium text-primary underline-offset-4 hover:underline",
			children: t(s.showTable)
		}), /* @__PURE__ */ jsxs("table", {
			className: "mt-2 w-full border-collapse text-right",
			children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
				className: "border-b-2 border-foreground text-sm",
				children: [
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "py-2 text-left font-medium",
						children: t(s.day)
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "py-2 font-medium",
						children: t(s.low)
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "py-2 font-medium",
						children: t(s.middle)
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "py-2 font-medium",
						children: t(s.high)
					})
				]
			}) }), /* @__PURE__ */ jsx("tbody", { children: market.forecast.map((day) => /* @__PURE__ */ jsxs("tr", {
				className: "border-b",
				children: [
					/* @__PURE__ */ jsxs("th", {
						scope: "row",
						className: "py-2 text-left font-normal",
						children: [
							weekday(day.date, lang),
							", ",
							shortDate(day.date, lang)
						]
					}),
					/* @__PURE__ */ jsx("td", { children: rupees(day.low) }),
					/* @__PURE__ */ jsx("td", {
						className: "font-semibold",
						children: rupees(day.mid)
					}),
					/* @__PURE__ */ jsx("td", { children: rupees(day.high) })
				]
			}, day.date)) })]
		})]
	}), /* @__PURE__ */ jsxs("p", {
		className: "mt-2 text-sm text-muted-foreground",
		children: [
			longDate(AS_OF, lang),
			". ",
			t(s.modelNote)
		]
	})] });
}
function SupplyNote({ market }) {
	const { t } = useLang();
	const { index, signal } = readSupply(market);
	const compared = {
		en: `Last week’s arrivals were ${Math.round(index * 100)}% of usual.`,
		te: `గత వారం సరుకు రాక సాధారణంలో ${Math.round(index * 100)}%.`
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "mt-4 rounded-md bg-secondary px-5 py-4",
		children: [/* @__PURE__ */ jsx("strong", {
			className: "text-lg",
			children: t(signalText[signal].title)
		}), /* @__PURE__ */ jsxs("p", {
			className: "mt-1",
			children: [
				t(compared),
				" ",
				t(signalText[signal].body)
			]
		})]
	});
}
function MarketTable({ crop, current, onPick }) {
	const { t } = useLang();
	const rows = crop.markets.map((m) => ({
		market: m,
		after: todayPrice(m) - m.transport
	}));
	const best = Math.max(...rows.map((row) => row.after));
	return /* @__PURE__ */ jsxs("section", {
		className: "min-w-0",
		children: [
			/* @__PURE__ */ jsx("h2", {
				className: "title-md",
				children: t(s.marketsTitle)
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "text-sm text-muted-foreground",
				children: [
					t(s.today),
					", ",
					t(s.perQuintal)
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-3 overflow-x-auto",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full border-collapse text-right",
					children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "border-b-2 border-foreground align-bottom text-sm",
						children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-2 pr-3 text-left font-medium",
								children: t(s.mandi)
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "px-2 py-2 font-medium",
								children: t(s.today)
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "px-2 py-2 font-medium",
								children: t(s.weekChange)
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "hidden px-2 py-2 font-medium sm:table-cell",
								children: t(s.transport)
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-2 pl-2 font-medium",
								children: t(s.afterTransport)
							})
						]
					}) }), /* @__PURE__ */ jsx("tbody", { children: rows.map(({ market, after }) => /* @__PURE__ */ jsxs("tr", {
						className: cn("border-b", market.id === current && "bg-secondary"),
						children: [
							/* @__PURE__ */ jsx("th", {
								scope: "row",
								className: "pr-3 text-left font-normal",
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => onPick(market.id),
									"aria-pressed": market.id === current,
									className: "min-h-12 px-2 text-left font-semibold text-primary underline decoration-primary/40 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-[3px] focus-visible:ring-ring/40",
									children: t(market.name)
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-2",
								children: rupees(todayPrice(market))
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-2",
								children: signedPct(weekChangePct(market))
							}),
							/* @__PURE__ */ jsx("td", {
								className: "hidden px-2 sm:table-cell",
								children: rupees(market.transport)
							}),
							/* @__PURE__ */ jsxs("td", {
								className: "py-2 pl-2",
								children: [/* @__PURE__ */ jsx("strong", { children: rupees(after) }), after === best && /* @__PURE__ */ jsx("span", {
									className: "block text-xs text-leaf",
									children: t(s.bestToday)
								})]
							})
						]
					}, market.id)) })]
				})
			})
		]
	});
}
export { MarketPage as component };
