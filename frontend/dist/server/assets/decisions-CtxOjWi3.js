// src/lib/decisions.ts
/** Net income = gross - commission - transport - packing and loading. */
function settleSale({ price, qty, commissionPct = 0, transport = 0, packing = 0 }) {
	const gross = price * qty;
	const commission = gross * commissionPct / 100;
	return {
		gross,
		commission,
		transport,
		packing,
		net: gross - commission - transport - packing
	};
}
var mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
/** Above 1.2 counts as high supply and below 0.8 as low. */
function readSupply(market) {
	const index = mean(market.history.slice(-7).map((d) => d.arrivals)) / market.normalArrivals;
	const rising = weekChangePct(market) >= 0;
	let signal = "balanced";
	if (index > 1.2) signal = rising ? "strong" : "oversupply";
	else if (index < .8) signal = rising ? "tight" : "weak";
	return {
		index,
		signal
	};
}
var todayPrice = (market) => market.history[market.history.length - 1].price;
function weekChangePct(market) {
	const weekAgo = market.history[market.history.length - 8].price;
	return (todayPrice(market) - weekAgo) / weekAgo * 100;
}
/** An alert fires when the 7-day forecast is far from today's price. */
function readShock(market) {
	const last = market.forecast[market.forecast.length - 1];
	const today = todayPrice(market);
	const pct = (last.mid - today) / today * 100;
	return {
		pct,
		alert: Math.abs(pct) >= 8
	};
}
/**
* Gain from storing = later price x remaining quantity
*   - today's price x today's quantity - storage cost.
*/
function compareWaiting(crop, market, qty) {
	const now = todayPrice(market) * qty;
	const days = market.forecast.map((day, i) => {
		const wait = i + 1;
		const remaining = qty * Math.pow(1 - crop.spoilagePct / 100, wait);
		const storage = crop.storageCost * qty * wait;
		return {
			date: day.date,
			wait,
			gain: day.mid * remaining - storage - now,
			gainIfLow: day.low * remaining - storage - now
		};
	});
	const best = days.reduce((a, b) => b.gain > a.gain ? b : a);
	return {
		days,
		best,
		sellNow: best.gain <= 0
	};
}
/** Direct buyers are usually further away, so transport grows with distance. */
var directTransport = (distanceKm, qty) => Math.round((18 + distanceKm * .85) * qty);
/** 0.4 price + 0.3 distance + 0.2 quantity fit + 0.1 history, each 0 to 1. */
function rankBuyers(list, qty) {
	const topPrice = Math.max(...list.map((b) => b.price));
	const lowPrice = Math.min(...list.map((b) => b.price));
	const range = topPrice - lowPrice || 1;
	return list.map((buyer) => {
		const price = (buyer.price - lowPrice) / range;
		const distance = Math.max(0, 1 - buyer.distanceKm / 300);
		const fit = Math.min(qty, buyer.wantedQty) / qty;
		return {
			buyer,
			score: .4 * price + .3 * distance + .2 * fit + .1 * buyer.history
		};
	}).sort((a, b) => b.score - a.score);
}
export { readSupply as a, weekChangePct as c, readShock as i, directTransport as n, settleSale as o, rankBuyers as r, todayPrice as s, compareWaiting as t };
