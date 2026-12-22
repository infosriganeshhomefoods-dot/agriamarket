import { a as parseQuantity, c as buyers, l as crops, n as ListenButton, r as NumberField, t as CropPicker } from "./controls-DuQPB7Ly.js";
import { t as Ledger } from "./ledger-NVjx-WTs.js";
import { i as SampleNotice, n as Route } from "./router-C1PL2f7s.js";
import { a as cn, i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as directTransport, o as settleSale, r as rankBuyers, s as todayPrice } from "./decisions-CtxOjWi3.js";
import { n as longDate, r as rupees, t as count } from "./format-ncOLXRa0.js";
import { n as s } from "./strings-CCqjijUp.js";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { BadgeCheck, Clock, XIcon } from "lucide-react";
import { toast } from "sonner";
import * as DialogPrimitive from "@radix-ui/react-dialog";
// src/components/ui/dialog.tsx
function Dialog({ ...props }) {
	return /* @__PURE__ */ jsx(DialogPrimitive.Root, {
		"data-slot": "dialog",
		...props
	});
}
function DialogTrigger({ ...props }) {
	return /* @__PURE__ */ jsx(DialogPrimitive.Trigger, {
		"data-slot": "dialog-trigger",
		...props
	});
}
function DialogPortal({ ...props }) {
	return /* @__PURE__ */ jsx(DialogPrimitive.Portal, {
		"data-slot": "dialog-portal",
		...props
	});
}
function DialogClose({ ...props }) {
	return /* @__PURE__ */ jsx(DialogPrimitive.Close, {
		"data-slot": "dialog-close",
		...props
	});
}
function DialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(DialogPrimitive.Overlay, {
		"data-slot": "dialog-overlay",
		className: cn("fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0", className),
		...props
	});
}
function DialogContent({ className, children, showCloseButton = true, ...props }) {
	return /* @__PURE__ */ jsxs(DialogPortal, {
		"data-slot": "dialog-portal",
		children: [/* @__PURE__ */ jsx(DialogOverlay, {}), /* @__PURE__ */ jsxs(DialogPrimitive.Content, {
			"data-slot": "dialog-content",
			className: cn("fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:max-w-lg", className),
			...props,
			children: [children, showCloseButton && /* @__PURE__ */ jsxs(DialogPrimitive.Close, {
				"data-slot": "dialog-close",
				className: "absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				children: [/* @__PURE__ */ jsx(XIcon, {}), /* @__PURE__ */ jsx("span", {
					className: "sr-only",
					children: "Close"
				})]
			})]
		})]
	});
}
function DialogHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-header",
		className: cn("flex flex-col gap-2 text-center sm:text-left", className),
		...props
	});
}
function DialogFooter({ className, showCloseButton = false, children, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "dialog-footer",
		className: cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className),
		...props,
		children: [children, showCloseButton && /* @__PURE__ */ jsx(DialogPrimitive.Close, {
			asChild: true,
			children: /* @__PURE__ */ jsx(Button, {
				variant: "outline",
				children: "Close"
			})
		})]
	});
}
function DialogTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(DialogPrimitive.Title, {
		"data-slot": "dialog-title",
		className: cn("text-lg leading-none font-semibold", className),
		...props
	});
}
function DialogDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(DialogPrimitive.Description, {
		"data-slot": "dialog-description",
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
// src/routes/sell.tsx?tsr-split=component
var MANDI_PACKING_PER_QUINTAL = 30;
var DIRECT_PACKING_PER_QUINTAL = 40;
function SellPage() {
	const { t } = useLang();
	const search = Route.useSearch();
	const navigate = useNavigate();
	const [quantityText, setQuantityText] = useState("20");
	const [chosen, setChosen] = useState(null);
	const [accepted, setAccepted] = useState([]);
	const crop = crops[search.crop ?? "tomato"];
	const market = crop.markets.find((m) => m.id === search.mandi) ?? crop.markets[0];
	const parsed = parseQuantity(quantityText);
	const quantity = parsed ?? 20;
	const all = buyers[crop.id];
	const ranked = rankBuyers(all.filter((buyer) => buyer.verifiedOn), quantity);
	const waiting = all.filter((buyer) => !buyer.verifiedOn);
	const buyer = ranked.find((row) => row.buyer.id === chosen)?.buyer ?? ranked[0].buyer;
	const sold = Math.min(quantity, buyer.wantedQty);
	const show = (next) => void navigate({
		to: "/sell",
		search: next,
		resetScroll: false
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("main", {
		className: "mx-auto max-w-content px-4 py-8 sm:px-6 lg:py-12",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "title-lg",
				children: t(s.sellTitle)
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 text-lg text-muted-foreground",
				children: t(s.sellBody)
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
						error: parsed === null ? t(s.quantityError) : void 0
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: cn("mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.15fr] lg:items-start", parsed === null && "opacity-50"),
				children: [/* @__PURE__ */ jsxs("fieldset", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ jsx("legend", {
							className: "title-md font-bold",
							children: t(s.offers)
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-muted-foreground",
							children: t(s.offersHint)
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-4 space-y-2",
							children: ranked.map((row) => /* @__PURE__ */ jsx(OfferOption, {
								buyer: row.buyer,
								score: row.score,
								selected: row.buyer.id === buyer.id,
								accepted: accepted.includes(row.buyer.id),
								onSelect: () => setChosen(row.buyer.id)
							}, row.buyer.id))
						}),
						waiting.map((pending) => /* @__PURE__ */ jsxs("div", {
							className: "mt-2 rounded-md border border-dashed border-input px-4 py-4",
							children: [
								/* @__PURE__ */ jsx("strong", { children: t(pending.name) }),
								/* @__PURE__ */ jsxs("p", {
									className: "mt-1 flex items-center gap-1.5 text-sm font-medium",
									children: [/* @__PURE__ */ jsx(Clock, {
										"aria-hidden": true,
										className: "size-4"
									}), t(s.notVerified)]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: t(s.notVerifiedBody)
								})
							]
						}, pending.id))
					]
				}), /* @__PURE__ */ jsx(Weighing, {
					crop,
					market,
					buyer,
					quantity,
					sold,
					accepted: accepted.includes(buyer.id),
					blocked: parsed === null,
					onAccept: () => {
						setAccepted((ids) => [...ids, buyer.id]);
						toast.success(t(s.acceptedToast));
					}
				}, `${crop.id}-${market.id}-${buyer.id}-${sold}`)]
			})
		]
	})] });
}
function OfferOption({ buyer, score, selected, accepted, onSelect }) {
	const { lang, t } = useLang();
	const detail = {
		en: `${buyer.place.en}, ${buyer.distanceKm} km. Wants ${count(buyer.wantedQty)} quintals.`,
		te: `${buyer.place.te}, ${buyer.distanceKm} కి.మీ. ${count(buyer.wantedQty)} క్వింటాళ్లు కావాలి.`
	};
	return /* @__PURE__ */ jsxs("label", {
		className: cn("grid cursor-pointer grid-cols-[1fr_auto] gap-x-4 rounded-md border-2 bg-card px-4 py-4 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/40", selected ? "border-primary" : "border-transparent hover:border-border"),
		children: [
			/* @__PURE__ */ jsx("input", {
				type: "radio",
				name: "offer",
				checked: selected,
				onChange: onSelect,
				className: "sr-only"
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ jsx("strong", {
						className: "block leading-snug",
						children: t(buyer.name)
					}),
					/* @__PURE__ */ jsx("span", {
						className: "mt-1 block text-sm text-muted-foreground",
						children: t(detail)
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "mt-1.5 flex flex-wrap items-center gap-x-1.5 text-sm text-leaf",
						children: [
							/* @__PURE__ */ jsx(BadgeCheck, {
								"aria-hidden": true,
								className: "size-4"
							}),
							t(accepted ? s.accepted : s.verified),
							!accepted && buyer.verifiedOn && `, ${longDate(buyer.verifiedOn, lang)}`
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "text-right",
				children: [
					/* @__PURE__ */ jsx("strong", {
						className: "block text-xl tabular-nums",
						children: rupees(buyer.price)
					}),
					/* @__PURE__ */ jsx("span", {
						className: "block text-xs text-muted-foreground",
						children: t(s.perQuintal)
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "mt-1.5 block text-sm tabular-nums",
						children: [
							Math.round(score * 100),
							"% ",
							t(s.match)
						]
					})
				]
			})
		]
	});
}
function parseCost(text, max = Infinity) {
	const value = Number(text);
	return text.trim() !== "" && value >= 0 && value <= max ? value : null;
}
function Weighing({ crop, market, buyer, quantity, sold, accepted, blocked, onAccept }) {
	const { t } = useLang();
	const [costs, setCosts] = useState({
		commission: "6",
		toMandi: String(Math.round(market.transport * sold)),
		toBuyer: String(directTransport(buyer.distanceKm, sold)),
		growing: String(Math.round(crop.cultivationCost * sold))
	});
	const edit = (key) => (value) => setCosts((current) => ({
		...current,
		[key]: value
	}));
	const commission = parseCost(costs.commission, 100);
	const toMandi = parseCost(costs.toMandi);
	const toBuyer = parseCost(costs.toBuyer);
	const growing = parseCost(costs.growing);
	const invalid = [
		commission,
		toMandi,
		toBuyer,
		growing
	].includes(null);
	const costError = (value) => value === null ? t(s.costError) : void 0;
	const mandi = {
		price: todayPrice(market),
		commissionPct: commission ?? 0,
		transport: toMandi ?? 0,
		packing: MANDI_PACKING_PER_QUINTAL * sold
	};
	const direct = {
		price: buyer.price,
		commissionPct: 0,
		transport: toBuyer ?? 0,
		packing: DIRECT_PACKING_PER_QUINTAL * sold
	};
	const gap = Math.round(settleSale({
		...direct,
		qty: sold
	}).net - settleSale({
		...mandi,
		qty: sold
	}).net);
	const amount = rupees(Math.abs(gap));
	const verdict = gap > 0 ? {
		en: `This buyer leaves you ${amount} more`,
		te: `ఈ కొనుగోలుదారుతో ${amount} ఎక్కువ మిగులుతుంది`
	} : gap < 0 ? {
		en: `The mandi leaves you ${amount} more`,
		te: `మార్కెట్‌లో అమ్మితే ${amount} ఎక్కువ మిగులుతుంది`
	} : {
		en: "Both leave you with the same amount",
		te: "రెండింటిలోనూ ఒకే మొత్తం మిగులుతుంది"
	};
	const basis = sold < quantity ? {
		en: `This buyer takes ${count(sold)} of your ${count(quantity)} quintals, so both sides are worked out on ${count(sold)}.`,
		te: `ఈ కొనుగోలుదారు మీ ${count(quantity)} క్వింటాళ్లలో ${count(sold)} మాత్రమే తీసుకుంటారు. అందుకే రెండు వైపులా ${count(sold)} క్వింటాళ్లకే లెక్కించాం.`
	} : {
		en: `Worked out on ${count(sold)} quintals, after every cost below.`,
		te: `${count(sold)} క్వింటాళ్లకు, కింది ఖర్చులన్నీ పోగా.`
	};
	return /* @__PURE__ */ jsxs("section", {
		className: "min-w-0 lg:sticky lg:top-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				"aria-live": "polite",
				className: cn("rounded-t-md bg-brinjal px-5 py-6 text-white sm:px-7", invalid && "opacity-60"),
				children: [/* @__PURE__ */ jsx("h2", {
					className: "title-lg",
					children: t(verdict)
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-white/90",
					children: t(basis)
				})]
			}),
			/* @__PURE__ */ jsx(Ledger, {
				qty: sold,
				cultivation: growing ?? 0,
				mandi,
				direct
			}),
			/* @__PURE__ */ jsxs("details", {
				className: "border-b bg-card px-3 sm:px-4",
				children: [/* @__PURE__ */ jsx("summary", {
					className: "min-h-12 cursor-pointer py-3 font-medium text-primary underline-offset-4 hover:underline",
					children: t(s.editCosts)
				}), /* @__PURE__ */ jsxs("div", {
					className: "grid gap-4 pt-1 pb-5 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ jsx(NumberField, {
							id: "commission",
							label: t(s.commissionPct),
							value: costs.commission,
							onChange: edit("commission"),
							error: costError(commission)
						}),
						/* @__PURE__ */ jsx(NumberField, {
							id: "growing",
							label: t(s.growingTotal),
							value: costs.growing,
							onChange: edit("growing"),
							error: costError(growing)
						}),
						/* @__PURE__ */ jsx(NumberField, {
							id: "to-mandi",
							label: t(s.mandiTransport),
							value: costs.toMandi,
							onChange: edit("toMandi"),
							error: costError(toMandi)
						}),
						/* @__PURE__ */ jsx(NumberField, {
							id: "to-buyer",
							label: t(s.directTransport),
							value: costs.toBuyer,
							onChange: edit("toBuyer"),
							error: costError(toBuyer)
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-5 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ jsxs(Dialog, { children: [/* @__PURE__ */ jsx(DialogTrigger, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Button, {
						className: "h-12 px-6 text-base",
						disabled: accepted || invalid || blocked,
						children: t(accepted ? s.accepted : s.accept)
					})
				}), /* @__PURE__ */ jsxs(DialogContent, { children: [/* @__PURE__ */ jsxs(DialogHeader, { children: [/* @__PURE__ */ jsx(DialogTitle, { children: t(s.confirmTitle) }), /* @__PURE__ */ jsxs(DialogDescription, {
					className: "text-base",
					children: [
						t(buyer.name),
						": ",
						count(sold),
						" × ",
						rupees(buyer.price),
						".",
						" ",
						t(s.confirmBody)
					]
				})] }), /* @__PURE__ */ jsxs(DialogFooter, { children: [/* @__PURE__ */ jsx(DialogClose, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Button, {
						variant: "outline",
						className: "h-12 px-5 text-base",
						children: t(s.cancel)
					})
				}), /* @__PURE__ */ jsx(DialogClose, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Button, {
						className: "h-12 px-5 text-base",
						onClick: onAccept,
						children: t(s.accept)
					})
				})] })] })] }), /* @__PURE__ */ jsx(ListenButton, { text: `${t(verdict)}. ${t(basis)}` })]
			})
		]
	});
}
export { SellPage as component };
