import { o as settleSale } from "./decisions-CtxOjWi3.js";
import { r as rupees } from "./format-ncOLXRa0.js";
import { a as cn, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as s } from "./strings-CCqjijUp.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/site/ledger.tsx
/** The same load sold two ways, every cost on its own line. */
function Ledger({ qty, cultivation, mandi, direct }) {
	const { t } = useLang();
	const a = settleSale({
		...mandi,
		qty
	});
	const b = settleSale({
		...direct,
		qty
	});
	const rows = [
		{
			label: s.price,
			values: [mandi.price, direct.price]
		},
		{
			label: s.gross,
			values: [a.gross, b.gross]
		},
		{
			label: s.commission,
			values: [-a.commission, -b.commission]
		},
		{
			label: s.transport,
			values: [-a.transport, -b.transport]
		},
		{
			label: s.packing,
			values: [-a.packing, -b.packing]
		},
		{
			label: s.net,
			values: [a.net, b.net],
			strong: true
		},
		{
			label: s.cultivation,
			values: [-cultivation, -cultivation]
		},
		{
			label: s.profit,
			values: [a.net - cultivation, b.net - cultivation],
			strong: true
		}
	];
	const better = b.net > a.net ? 1 : b.net < a.net ? 0 : -1;
	return /* @__PURE__ */ jsxs("table", {
		className: "w-full border-collapse bg-card",
		children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
			className: "border-b-2 border-foreground text-left align-bottom",
			children: [/* @__PURE__ */ jsx("th", {
				scope: "col",
				className: "px-3 py-3 font-medium sm:px-4",
				children: t(s.item)
			}), [s.throughMandi, s.direct].map((label) => /* @__PURE__ */ jsx("th", {
				scope: "col",
				className: "px-3 py-3 text-right font-semibold sm:px-4",
				children: t(label)
			}, label.en))]
		}) }), /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsxs("tr", {
			className: "border-b",
			children: [/* @__PURE__ */ jsx("th", {
				scope: "row",
				className: cn("px-3 py-2.5 text-left font-normal sm:px-4", row.strong && "font-semibold"),
				children: t(row.label)
			}), row.values.map((value, i) => /* @__PURE__ */ jsx("td", {
				className: cn("px-3 py-2.5 text-right whitespace-nowrap sm:px-4", row.strong && "text-lg font-bold", row.strong && i === better && "bg-marigold/30"),
				children: rupees(value)
			}, i))]
		}, row.label.en)) })]
	});
}
export { Ledger as t };
