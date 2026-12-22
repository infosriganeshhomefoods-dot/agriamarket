import { i as cropPhoto, l as crops, s as CROP_IDS, u as workedExample } from "./controls-DuQPB7Ly.js";
import { t as Ledger } from "./ledger-NVjx-WTs.js";
import { a as cn, i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { s as todayPrice } from "./decisions-CtxOjWi3.js";
import { r as rupees } from "./format-ncOLXRa0.js";
import { n as s, t as journey } from "./strings-CCqjijUp.js";
import { Link } from "@tanstack/react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight } from "lucide-react";
// src/routes/index.tsx?tsr-split=component
function Home() {
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(Hero, {}),
		/* @__PURE__ */ jsx(CropStrip, {}),
		/* @__PURE__ */ jsx(WorkedExample, {}),
		/* @__PURE__ */ jsx(Journey, {})
	] });
}
var heroImage = (width) => `/.netlify/images?url=/img/hero-chilli-yard.jpg&w=${width}&fm=webp`;
function Hero() {
	const { t } = useLang();
	const market = crops.chilli.markets[0];
	const last = market.forecast[6];
	return /* @__PURE__ */ jsx("section", {
		className: "overflow-hidden bg-brinjal text-white",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto grid max-w-content lg:grid-cols-[1.15fr_1fr]",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "px-4 pt-10 pb-24 sm:px-6 lg:py-24 lg:pr-16",
				children: [
					/* @__PURE__ */ jsx("h1", {
						className: "title-xl",
						children: t(s.heroTitle)
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-6 max-w-[34rem] text-lg text-white/85",
						children: t(s.heroBody)
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-9 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ jsx(Button, {
							asChild: true,
							className: "h-13 bg-marigold px-6 text-base has-[>svg]:px-6 font-semibold text-brinjal hover:bg-marigold/90",
							children: /* @__PURE__ */ jsxs(Link, {
								to: "/market",
								children: [t(s.heroCta), /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true })]
							})
						}), /* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "ghost",
							className: "h-13 border border-white/40 px-6 text-base has-[>svg]:px-6 text-white hover:bg-white/10 hover:text-white",
							children: /* @__PURE__ */ jsx(Link, {
								to: "/sell",
								children: t(s.heroCta2)
							})
						})]
					})
				]
			}), /* @__PURE__ */ jsxs("div", {
				className: "relative min-h-[24rem] lg:min-h-[38rem]",
				children: [/* @__PURE__ */ jsx("img", {
					src: heroImage(895),
					srcSet: `${heroImage(480)} 480w, ${heroImage(895)} 895w`,
					sizes: "(min-width: 64rem) 36rem, 100vw",
					alt: t(s.heroAlt),
					fetchPriority: "high",
					className: "absolute inset-0 size-full object-cover lg:right-auto lg:w-[max(100%,calc(50vw-2rem))]"
				}), /* @__PURE__ */ jsxs(Link, {
					to: "/market",
					search: { crop: "chilli" },
					className: "slip-in absolute -top-14 left-4 w-64 rounded-md bg-card p-5 text-foreground shadow-xl outline-none focus-visible:ring-4 focus-visible:ring-marigold sm:left-6 lg:top-auto lg:bottom-12 lg:-left-16 lg:w-72",
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: "flex items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ jsx("strong", {
								className: "text-lg",
								children: t(crops.chilli.name)
							}), /* @__PURE__ */ jsx("span", {
								className: "text-sm text-muted-foreground",
								children: t(market.name)
							})]
						}),
						/* @__PURE__ */ jsx("span", {
							className: "mt-3 block text-4xl font-bold tabular-nums",
							children: rupees(todayPrice(market))
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "block text-sm text-muted-foreground",
							children: [
								t(s.today),
								", ",
								t(s.perQuintal)
							]
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "mt-3 block border-t pt-3 text-sm",
							children: [
								t(s.forecast),
								", 7 ",
								t({
									en: "days",
									te: "రోజులు"
								}),
								/* @__PURE__ */ jsxs("strong", {
									className: "block text-base tabular-nums",
									children: [
										rupees(last.low),
										" – ",
										rupees(last.high)
									]
								})
							]
						}),
						/* @__PURE__ */ jsx("span", {
							className: "mt-2 inline-block bg-marigold px-1.5 text-xs font-medium text-brinjal",
							children: t(s.sample)
						})
					]
				})]
			})]
		})
	});
}
function CropStrip() {
	const { t } = useLang();
	return /* @__PURE__ */ jsxs("section", {
		className: "mx-auto max-w-content px-4 py-16 sm:px-6 lg:py-24",
		children: [
			/* @__PURE__ */ jsx("h2", {
				className: "title-lg",
				children: t(s.cropsTitle)
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "mt-8 grid gap-1 overflow-hidden rounded-md md:grid-cols-5",
				children: CROP_IDS.map((id) => {
					const market = crops[id].markets[0];
					return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
						to: "/market",
						search: { crop: id },
						className: "group flex h-28 items-end bg-muted outline-none focus-visible:ring-4 focus-visible:ring-marigold focus-visible:ring-inset md:h-96",
						style: cropPhoto(id),
						children: /* @__PURE__ */ jsxs("span", {
							className: "flex w-full items-baseline justify-between gap-3 bg-brinjal/90 px-4 py-3 text-white group-hover:bg-brinjal md:block",
							children: [/* @__PURE__ */ jsx("strong", {
								className: "text-lg",
								children: t(crops[id].name)
							}), /* @__PURE__ */ jsxs("span", {
								className: "block text-sm",
								children: [
									rupees(todayPrice(market)),
									", ",
									t(market.name)
								]
							})]
						})
					}) }, id);
				})
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-3 text-sm text-muted-foreground",
				children: t(s.sampleNotice)
			})
		]
	});
}
function WorkedExample() {
	const { t } = useLang();
	const { qty, cultivation, mandi, direct } = workedExample;
	return /* @__PURE__ */ jsx("section", {
		className: "bg-secondary",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto grid max-w-content gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-24",
			children: [/* @__PURE__ */ jsxs("div", { children: [
				/* @__PURE__ */ jsx("h2", {
					className: "title-lg",
					children: t(s.exampleTitle)
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-5 text-lg",
					children: t(s.exampleBody)
				}),
				/* @__PURE__ */ jsx(Button, {
					asChild: true,
					className: "mt-7 h-12 px-6 text-base has-[>svg]:px-6",
					children: /* @__PURE__ */ jsxs(Link, {
						to: "/sell",
						children: [t(s.exampleCta), /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true })]
					})
				})
			] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Ledger, {
				qty,
				cultivation,
				mandi,
				direct
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-3 text-sm text-muted-foreground",
				children: t(s.exampleNote)
			})] })]
		})
	});
}
function Journey() {
	const { t } = useLang();
	return /* @__PURE__ */ jsxs("section", {
		className: "mx-auto max-w-content px-4 py-16 sm:px-6 lg:py-24",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "title-lg max-w-[22ch]",
			children: t(s.journeyTitle)
		}), /* @__PURE__ */ jsx("ul", {
			className: "mt-8 border-t",
			children: journey.map((step) => {
				const row = /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx("strong", {
						className: "text-xl",
						children: t(step.title)
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: t(step.body)
					}),
					/* @__PURE__ */ jsxs("span", {
						className: cn("flex items-center gap-2 text-sm md:justify-self-end", step.to ? "font-semibold text-primary" : "text-muted-foreground"),
						children: [t(step.to ? s.open : s.planned), step.to && /* @__PURE__ */ jsx(ArrowRight, {
							"aria-hidden": true,
							className: "size-4"
						})]
					})
				] });
				const layout = "grid gap-x-10 gap-y-1 py-5 md:grid-cols-[1fr_1.5fr_8rem] md:items-baseline";
				return /* @__PURE__ */ jsx("li", {
					className: "border-b",
					children: step.to ? /* @__PURE__ */ jsx(Link, {
						to: step.to,
						className: cn(layout, "outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/40"),
						children: row
					}) : /* @__PURE__ */ jsx("div", {
						className: layout,
						children: row
					})
				}, step.title.en);
			})
		})]
	});
}
export { Home as component };
