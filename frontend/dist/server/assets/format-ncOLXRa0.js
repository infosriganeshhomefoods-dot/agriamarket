// src/lib/format.ts
var number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
var rupees = (value) => `${Math.round(value) < 0 ? "−" : ""}₹${number.format(Math.abs(Math.round(value)))}`;
var signedRupees = (value) => Math.round(value) > 0 ? `+${rupees(value)}` : rupees(value);
var count = (value) => number.format(value);
var signedPct = (value) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(1)}%`;
var MONTHS = {
	en: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
	te: "జన ఫిబ్ర మార్చి ఏప్రి మే జూన్ జులై ఆగ సెప్టెం అక్టో నవం డిసెం".split(" ")
};
var WEEKDAYS = {
	en: "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),
	te: "ఆదివారం సోమవారం మంగళవారం బుధవారం గురువారం శుక్రవారం శనివారం".split(" ")
};
function shortDate(iso, lang) {
	const date = /* @__PURE__ */ new Date(`${iso}T00:00:00Z`);
	return `${date.getUTCDate()} ${MONTHS[lang][date.getUTCMonth()]}`;
}
var longDate = (iso, lang) => `${shortDate(iso, lang)} ${iso.slice(0, 4)}`;
var weekday = (iso, lang) => WEEKDAYS[lang][(/* @__PURE__ */ new Date(`${iso}T00:00:00Z`)).getUTCDay()];
export { signedPct as a, shortDate as i, longDate as n, signedRupees as o, rupees as r, weekday as s, count as t };
