import { a as cn, i as Button, n as setLang, r as useLang, t as LangSync } from "./i18n-DYHw9Oqc.js";
import { n as useAuth, t as AuthProvider } from "./auth-CkRY_STU.js";
import { n as s } from "./strings-CCqjijUp.js";
import { l as crops, n as ListenButton, s as CROP_IDS, t as CropPicker } from "./controls-DuQPB7Ly.js";
import { useState } from "react";
import { HeadContent, Link, Scripts, createFileRoute, createRootRoute, createRouter, lazyRouteComponent, useRouter } from "@tanstack/react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { CircleCheckIcon, ExternalLink, InfoIcon, Loader2Icon, Mic, OctagonXIcon, ShieldCheck, TriangleAlertIcon } from "lucide-react";
import { Toaster } from "sonner";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
// src/components/error-pages.tsx
function NotFoundPage() {
	return /* @__PURE__ */ jsx("main", {
		className: "grid min-h-svh place-items-center px-6 py-16",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-md space-y-6 text-center",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-sm font-medium text-muted-foreground",
					children: "404"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "text-3xl font-semibold tracking-tight",
					children: "Page not found"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-muted-foreground",
					children: "This page doesn’t exist. Check the address or return to the home page."
				}),
				/* @__PURE__ */ jsx(Button, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Link, {
						to: "/",
						children: "Go home"
					})
				})
			]
		})
	});
}
function RouteErrorPage({ reset }) {
	const router = useRouter();
	return /* @__PURE__ */ jsx("main", {
		className: "grid min-h-svh place-items-center px-6 py-16",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-md space-y-6 text-center",
			children: [
				/* @__PURE__ */ jsx("h1", {
					className: "text-3xl font-semibold tracking-tight",
					children: "This page couldn’t load"
				}),
				/* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "text-muted-foreground",
					children: "Please try again, or return to the home page."
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap justify-center gap-3",
					children: [/* @__PURE__ */ jsx(Button, {
						onClick: () => {
							router.invalidate();
							reset();
						},
						children: "Try again"
					}), /* @__PURE__ */ jsx(Button, {
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ jsx("a", {
							href: "/",
							children: "Go home"
						})
					})]
				})
			]
		})
	});
}
// src/components/ui/sonner.tsx
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ jsx(Toaster, {
		theme: "light",
		className: "toaster group",
		icons: {
			success: /* @__PURE__ */ jsx(CircleCheckIcon, { className: "size-4" }),
			info: /* @__PURE__ */ jsx(InfoIcon, { className: "size-4" }),
			warning: /* @__PURE__ */ jsx(TriangleAlertIcon, { className: "size-4" }),
			error: /* @__PURE__ */ jsx(OctagonXIcon, { className: "size-4" }),
			loading: /* @__PURE__ */ jsx(Loader2Icon, { className: "size-4 animate-spin" })
		},
		style: {
			"--normal-bg": "var(--popover)",
			"--normal-text": "var(--popover-foreground)",
			"--normal-border": "var(--border)",
			"--border-radius": "var(--radius)"
		},
		...props
	});
};
// src/components/ui/tooltip.tsx
function TooltipProvider({ delayDuration = 0, ...props }) {
	return /* @__PURE__ */ jsx(TooltipPrimitive.Provider, {
		"data-slot": "tooltip-provider",
		delayDuration,
		...props
	});
}
// src/components/site/shell.tsx
var LANGUAGES = [{
	id: "te",
	label: "తెలుగు"
}, {
	id: "en",
	label: "English"
}];
function SiteHeader() {
	const { lang, t } = useLang();
	const { user, clearSession } = useAuth();
	return /* @__PURE__ */ jsx("header", {
		className: "bg-brinjal text-white",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto flex max-w-content flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6",
			children: [
				/* @__PURE__ */ jsxs(Link, {
					to: "/",
					className: "mr-auto flex min-h-11 items-center gap-2.5 rounded-sm text-xl font-bold outline-none focus-visible:ring-2 focus-visible:ring-marigold sm:mr-0",
					children: [/* @__PURE__ */ jsx("img", {
						src: "/favicon.svg",
						alt: "",
						className: "size-7"
					}), "AgriMarket"]
				}),
				/* @__PURE__ */ jsx("nav", {
					"aria-label": t(s.mainMenu),
					className: "order-last flex w-full flex-wrap gap-x-5 gap-y-1 sm:order-none sm:mr-auto sm:w-auto",
					children: [
						["/market", s.navMarket],
						["/sell", s.navSell],
						["/health", s.navHealth],
						["/storage", s.navStorage],
						["/insurance", s.navInsurance],
						["/analytics", s.navAnalytics],
						["/buyer", {
							en: "Buyer",
							te: "కొనుగోలు"
						}],
						["/admin", {
							en: "Admin",
							te: "అడ్మిన్"
						}]
					].map(([to, label]) => /* @__PURE__ */ jsx(Link, {
						to,
						className: "flex min-h-11 items-center border-b-2 border-transparent text-sm text-white/85 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-marigold aria-[current=page]:border-marigold aria-[current=page]:text-white",
						children: t(label)
					}, to))
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex items-center gap-2 text-xs",
					children: user ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Link, {
						to: "/settings",
						className: "rounded bg-white/10 px-2.5 py-1.5 font-medium hover:bg-white/20",
						children: [
							user.name,
							" (",
							user.role,
							")"
						]
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: clearSession,
						className: "rounded border border-white/25 px-2 py-1 text-white/85 hover:bg-white/10",
						children: t({
							en: "Sign out",
							te: "లాగ్ అవుట్"
						})
					})] }) : /* @__PURE__ */ jsx(Link, {
						to: "/login",
						className: "rounded bg-marigold px-3 py-1.5 font-semibold text-brinjal hover:bg-marigold/90",
						children: t({
							en: "Sign in",
							te: "లాగిన్"
						})
					})
				}),
				/* @__PURE__ */ jsx("div", {
					role: "group",
					"aria-label": t(s.chooseLanguage),
					className: "flex rounded-md bg-white/10 p-1",
					children: LANGUAGES.map(({ id, label }) => /* @__PURE__ */ jsx("button", {
						type: "button",
						lang: id,
						"aria-pressed": lang === id,
						onClick: () => setLang(id),
						className: cn("min-h-10 rounded-sm px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-marigold", lang === id ? "bg-marigold font-semibold text-brinjal" : "text-white/85 hover:text-white"),
						children: label
					}, id))
				})
			]
		})
	});
}
function SiteFooter() {
	const { t } = useLang();
	return /* @__PURE__ */ jsx("footer", {
		className: "border-t bg-background",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto grid max-w-content gap-3 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:grid-cols-2 md:gap-12",
			children: [/* @__PURE__ */ jsx("p", {
				className: "max-w-reading",
				children: t(s.credit)
			}), /* @__PURE__ */ jsx("p", {
				className: "md:text-right",
				children: t(s.credit2)
			})]
		})
	});
}
function SampleNotice() {
	const { t } = useLang();
	return /* @__PURE__ */ jsx("p", {
		className: "bg-marigold px-4 py-2 text-center text-sm font-medium text-brinjal",
		children: t(s.sampleNotice)
	});
}
// src/routes/__root.tsx
var siteName = "AgriMarket Intelligence AI";
var siteDescription = "7-day mandi price forecasts and direct-buyer comparison for farmers in Andhra Pradesh, in Telugu and English.";
var Route$12 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: siteName },
			{
				name: "description",
				content: siteDescription
			},
			{
				property: "og:title",
				content: siteName
			},
			{
				property: "og:description",
				content: siteDescription
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [{
			rel: "icon",
			type: "image/svg+xml",
			href: "/favicon.svg"
		}]
	}),
	shellComponent: RootDocument,
	notFoundComponent: NotFoundPage
});
function RootDocument({ children }) {
	return /* @__PURE__ */ jsxs("html", {
		lang: "en",
		children: [/* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }), /* @__PURE__ */ jsxs("body", { children: [
			/* @__PURE__ */ jsx(AuthProvider, { children: /* @__PURE__ */ jsxs(TooltipProvider, { children: [
				/* @__PURE__ */ jsx(LangSync, {}),
				/* @__PURE__ */ jsx(SiteHeader, {}),
				children,
				/* @__PURE__ */ jsx(SiteFooter, {})
			] }) }),
			/* @__PURE__ */ jsx(Toaster$1, {}),
			/* @__PURE__ */ jsx(Scripts, {})
		] })]
	});
}
// src/routes/index.tsx
var $$splitComponentImporter$10 = () => import("./routes-DIaWGj3g.js");
var Route$11 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
// src/routes/admin.tsx
var $$splitComponentImporter$9 = () => import("./admin-D-Lg5E1n.js");
var Route$10 = createFileRoute("/admin")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
// src/routes/analytics.tsx
var $$splitComponentImporter$8 = () => import("./analytics-DLNcetkq.js");
var Route$9 = createFileRoute("/analytics")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
// src/routes/buyer.tsx
var $$splitComponentImporter$7 = () => import("./buyer-CiLVgnNj.js");
var Route$8 = createFileRoute("/buyer")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
// src/routes/health.tsx
var $$splitComponentImporter$6 = () => import("./health-BKHhrxYx.js");
var Route$7 = createFileRoute("/health")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
// src/routes/insurance.tsx
var Route$6 = createFileRoute("/insurance")({ component: InsurancePage });
function InsurancePage() {
	const { t, lang } = useLang();
	const [crop, setCrop] = useState("paddy");
	const [season, setSeason] = useState("kharif");
	const [year, setYear] = useState(2026);
	const [surveyNumber, setSurveyNumber] = useState("");
	const [areaAcres, setAreaAcres] = useState("");
	const [village, setVillage] = useState("");
	const [sowingDate, setSowingDate] = useState("");
	const [voiceNote, setVoiceNote] = useState("");
	const [error, setError] = useState("");
	const [prepared, setPrepared] = useState(false);
	const handleListen = (setter) => {
		const w = window;
		const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
		if (!Rec) {
			setVoiceNote(lang === "te" ? "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ లేదు; దయచేసి టైప్ చేయండి." : "Voice input is not supported in this browser; please type instead.");
			return;
		}
		const rec = new Rec();
		rec.lang = lang === "te" ? "te-IN" : "en-IN";
		rec.onresult = (e) => {
			const txt = e.results?.[0]?.[0]?.transcript;
			if (txt) setter(txt);
		};
		rec.start();
	};
	const handleSubmit = (e) => {
		e.preventDefault();
		setError("");
		if (!surveyNumber.trim() || !village.trim() || !sowingDate || !areaAcres || Number(areaAcres) <= 0) {
			setError(lang === "te" ? "దయచేసి సర్వే నంబర్, విస్తీర్ణం (ఎకరాలు > 0), గ్రామం మరియు విత్తన తేదీ నమోదు చేయండి." : "Please enter survey number, area (> 0 acres), village, and sowing date.");
			return;
		}
		setPrepared(true);
	};
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-content px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "title-lg",
				children: t({
					en: "PMFBY Crop Insurance Preparation",
					te: "PMFBY పంట బీమా వివరాల తయారీ"
				})
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 max-w-reading text-muted-foreground",
				children: t({
					en: "Aadhaar and bank details are never collected here. Prepare your summary, then submit on pmfby.gov.in.",
					te: "ఆధార్ లేదా బ్యాంక్ వివరాలు ఇక్కడ సేకరించబడవు. వివరాలు సిద్ధం చేసి pmfby.gov.in లో సమర్పించండి."
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6",
				children: /* @__PURE__ */ jsx(CropPicker, {
					value: crop,
					onChange: setCrop
				})
			}),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: handleSubmit,
				className: "mt-6 rounded-md border bg-card p-6 space-y-4",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-xl font-bold",
							children: t({
								en: "Land & Sowing Details",
								te: "భూమి మరియు విత్తన వివరాలు"
							})
						}), /* @__PURE__ */ jsx(ListenButton, { text: lang === "te" ? "దయచేసి మీ సర్వే నంబర్, విస్తీర్ణం, గ్రామం మరియు విత్తన తేదీ నమోదు చేయండి." : "Please enter your survey number, cultivated area in acres, village, and sowing date." })]
					}),
					voiceNote && /* @__PURE__ */ jsx("p", {
						role: "status",
						className: "text-sm text-muted-foreground",
						children: voiceNote
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid gap-4 sm:grid-cols-2 text-sm",
						children: [
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: t({
									en: "Season",
									te: "సీజన్"
								})
							}), /* @__PURE__ */ jsxs("select", {
								value: season,
								onChange: (e) => setSeason(e.target.value),
								className: "mt-1 block w-full rounded-md border bg-background p-2",
								children: [
									/* @__PURE__ */ jsx("option", {
										value: "kharif",
										children: "Kharif (2% cap)"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "rabi",
										children: "Rabi (1.5% cap)"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "annual",
										children: "Annual / Commercial (5% cap)"
									})
								]
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: t({
									en: "Year",
									te: "సంవత్సరం"
								})
							}), /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 2020,
								max: 2100,
								value: year,
								onChange: (e) => setYear(Number(e.target.value)),
								className: "mt-1 block w-full rounded-md border p-2"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: t({
									en: "Survey Number",
									te: "సర్వే నంబర్"
								})
							}), /* @__PURE__ */ jsxs("div", {
								className: "mt-1 flex gap-2",
								children: [/* @__PURE__ */ jsx("input", {
									type: "text",
									value: surveyNumber,
									onChange: (e) => setSurveyNumber(e.target.value),
									className: "block w-full rounded-md border p-2",
									placeholder: "124/A"
								}), /* @__PURE__ */ jsx(Button, {
									type: "button",
									variant: "outline",
									onClick: () => handleListen(setSurveyNumber),
									"aria-label": "Speak survey number",
									children: /* @__PURE__ */ jsx(Mic, { className: "size-4" })
								})]
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: t({
									en: "Area (acres)",
									te: "విస్తీర్ణం (ఎకరాలు)"
								})
							}), /* @__PURE__ */ jsx("input", {
								type: "number",
								step: "any",
								min: .01,
								value: areaAcres,
								onChange: (e) => setAreaAcres(e.target.value),
								className: "mt-1 block w-full rounded-md border p-2",
								placeholder: "2.5"
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: t({
									en: "Village",
									te: "గ్రామం"
								})
							}), /* @__PURE__ */ jsxs("div", {
								className: "mt-1 flex gap-2",
								children: [/* @__PURE__ */ jsx("input", {
									type: "text",
									value: village,
									onChange: (e) => setVillage(e.target.value),
									className: "block w-full rounded-md border p-2",
									placeholder: "Tenali"
								}), /* @__PURE__ */ jsx(Button, {
									type: "button",
									variant: "outline",
									onClick: () => handleListen(setVillage),
									"aria-label": "Speak village",
									children: /* @__PURE__ */ jsx(Mic, { className: "size-4" })
								})]
							})] }),
							/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: t({
									en: "Sowing Date",
									te: "విత్తన తేదీ"
								})
							}), /* @__PURE__ */ jsx("input", {
								type: "date",
								value: sowingDate,
								onChange: (e) => setSowingDate(e.target.value),
								className: "mt-1 block w-full rounded-md border p-2"
							})] })
						]
					}),
					error && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "text-sm font-medium text-destructive",
						children: error
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						className: "bg-marigold font-semibold text-brinjal hover:bg-marigold/90",
						children: t({
							en: "Prepare Insurance Summary",
							te: "బీమా సారాంశం సిద్ధం చేయండి"
						})
					})
				]
			}),
			prepared && /* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border-2 border-marigold bg-card p-6",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ jsxs("h2", {
						className: "flex items-center gap-2 text-xl font-bold",
						children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "size-5 text-primary" }), t({
							en: "Prepared Summary",
							te: "సిద్ధం చేసిన సారాంశం"
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						role: "status",
						className: "mt-2 font-bold text-destructive",
						children: t({
							en: "Your details are prepared. The application is not yet submitted.",
							te: "మీ వివరాలు సిద్ధంగా ఉన్నాయి. దరఖాస్తు ఇంకా సమర్పించబడలేదు."
						})
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "mt-3 text-sm",
						children: [
							t(crops[crop].name),
							" (",
							season,
							" ",
							year,
							") · Survey: ",
							surveyNumber,
							" · ",
							areaAcres,
							" acres · ",
							village,
							" · Sowing: ",
							sowingDate
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-2 text-xs text-muted-foreground",
						children: t({
							en: "PMFBY farmer premium share is generally capped at 2% (Kharif), 1.5% (Rabi), and 5% (Annual commercial/horticultural). Verify notified crops and deadlines on pmfby.gov.in.",
							te: "PMFBY కింద రైతు ప్రీమియం వాటా సాధారణంగా ఖరీఫ్ 2%, రబీ 1.5%, వాణిజ్య/ఉద్యాన పంటలకు 5% వరకు ఉంటుంది. చివరి తేదీలు pmfby.gov.in లో చూడండి."
						})
					}),
					/* @__PURE__ */ jsx(Button, {
						asChild: true,
						className: "mt-4",
						children: /* @__PURE__ */ jsxs("a", {
							href: "https://pmfby.gov.in",
							target: "_blank",
							rel: "noopener noreferrer",
							children: [t({
								en: "Proceed to Official PMFBY Portal",
								te: "అధికారిక PMFBY పోర్టల్‌కు వెళ్ళండి"
							}), /* @__PURE__ */ jsx(ExternalLink, { className: "size-4" })]
						})
					})
				]
			})
		]
	})] });
}
// src/routes/login.tsx
var $$splitComponentImporter$5 = () => import("./login-GlM0vHL0.js");
var Route$5 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
// src/routes/market.tsx
var $$splitComponentImporter$4 = () => import("./market-BzPGKHnY.js");
var Route$4 = createFileRoute("/market")({
	validateSearch: (search) => ({
		crop: CROP_IDS.find((id) => id === search.crop),
		mandi: typeof search.mandi === "string" ? search.mandi : void 0
	}),
	head: () => ({ meta: [{ title: "7-day prices | AgriMarket" }] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
// src/routes/register.tsx
var $$splitComponentImporter$3 = () => import("./register-CyyGOYJa.js");
var Route$3 = createFileRoute("/register")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
// src/routes/sell.tsx
var $$splitComponentImporter$2 = () => import("./sell-CBgLYcZ_.js");
var Route$2 = createFileRoute("/sell")({
	validateSearch: (search) => ({
		crop: CROP_IDS.find((id) => id === search.crop),
		mandi: typeof search.mandi === "string" ? search.mandi : void 0
	}),
	head: () => ({ meta: [{ title: "Compare buyers | AgriMarket" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
// src/routes/settings.tsx
var $$splitComponentImporter$1 = () => import("./settings-CcYCz7FC.js");
var Route$1 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
// src/routes/storage.tsx
var $$splitComponentImporter = () => import("./storage-Bk2KSSPp.js");
var Route = createFileRoute("/storage")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
// src/routeTree.gen.ts
var rootRouteChildren = {
	IndexRoute: Route$11.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$12
	}),
	AdminRoute: Route$10.update({
		id: "/admin",
		path: "/admin",
		getParentRoute: () => Route$12
	}),
	AnalyticsRoute: Route$9.update({
		id: "/analytics",
		path: "/analytics",
		getParentRoute: () => Route$12
	}),
	BuyerRoute: Route$8.update({
		id: "/buyer",
		path: "/buyer",
		getParentRoute: () => Route$12
	}),
	HealthRoute: Route$7.update({
		id: "/health",
		path: "/health",
		getParentRoute: () => Route$12
	}),
	InsuranceRoute: Route$6.update({
		id: "/insurance",
		path: "/insurance",
		getParentRoute: () => Route$12
	}),
	LoginRoute: Route$5.update({
		id: "/login",
		path: "/login",
		getParentRoute: () => Route$12
	}),
	MarketRoute: Route$4.update({
		id: "/market",
		path: "/market",
		getParentRoute: () => Route$12
	}),
	RegisterRoute: Route$3.update({
		id: "/register",
		path: "/register",
		getParentRoute: () => Route$12
	}),
	SellRoute: Route$2.update({
		id: "/sell",
		path: "/sell",
		getParentRoute: () => Route$12
	}),
	SettingsRoute: Route$1.update({
		id: "/settings",
		path: "/settings",
		getParentRoute: () => Route$12
	}),
	StorageRoute: Route.update({
		id: "/storage",
		path: "/storage",
		getParentRoute: () => Route$12
	})
};
var routeTree = Route$12._addFileChildren(rootRouteChildren)._addFileTypes();
// src/router.tsx
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var getRouter = () => {
	return createRouter({
		routeTree,
		defaultErrorComponent: RouteErrorPage,
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
export { getRouter, SampleNotice as i, Route$2 as n, Route$4 as r, router_exports as t };
