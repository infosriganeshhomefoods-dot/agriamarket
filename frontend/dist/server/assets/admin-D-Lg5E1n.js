import { i as SampleNotice } from "./router-C1PL2f7s.js";
import { i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as Input, t as Label } from "./label-D6gKyqUT.js";
import { n as useAuth } from "./auth-CkRY_STU.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ShieldCheck } from "lucide-react";
// src/routes/admin.tsx?tsr-split=component
function AdminPortalPage() {
	const { t } = useLang();
	const { user, apiFetch } = useAuth();
	const [ruleCrop, setRuleCrop] = useState("chilli");
	const [param, setParam] = useState("ph");
	const [low, setLow] = useState("6.0");
	const [high, setHigh] = useState("7.5");
	const [unit, setUnit] = useState("pH");
	const [source, setSource] = useState("ICAR / ANGRAU Soil Guidelines");
	const [msg, setMsg] = useState(null);
	const saveRule = async (e) => {
		e.preventDefault();
		setMsg(null);
		try {
			await apiFetch(`/admin/rules/${ruleCrop}`, {
				method: "PUT",
				body: JSON.stringify({
					parameter: param,
					low: Number(low),
					high: Number(high),
					unit,
					source
				})
			});
			setMsg(t({
				en: "Crop soil rule saved & audited.",
				te: "పంట నియమం సేవ్ చేయబడింది."
			}));
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Admin login required");
		}
	};
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-content px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ jsxs("h1", {
				className: "title-lg flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "size-7 text-primary" }), t({
					en: "Admin Verification, Content & Monitoring",
					te: "అడ్మిన్ ధృవీకరణ & పర్యవేక్షణ"
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 max-w-reading text-muted-foreground",
				children: t({
					en: "Verify industry buyers, publish source-backed storage & soil rules, and inspect data freshness and audit logs.",
					te: "కొనుగోలుదారుల ధృవీకరణ, నిల్వ/నేల నియమాలు మరియు ఆడిట్ లాగ్స్."
				})
			}),
			!user || user.role !== "admin" ? /* @__PURE__ */ jsx("div", {
				className: "mt-4 rounded-md border bg-secondary p-4 text-sm",
				children: t({
					en: "Admin role is required to submit changes to the live server. Public registration cannot create admin accounts.",
					te: "మార్పులు చేయడానికి అడ్మిన్ లాగిన్ అవసరం."
				})
			}) : null,
			msg && /* @__PURE__ */ jsx("p", {
				className: "mt-4 rounded border bg-card p-3 text-sm font-medium",
				children: msg
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-8 grid gap-8 lg:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("form", {
					onSubmit: saveRule,
					className: "space-y-4 rounded-md border bg-card p-6",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "text-lg font-bold",
							children: t({
								en: "Publish Soil CropRule (Source Required)",
								te: "నేల నియమం (మూలం తప్పనిసరి)"
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-2 gap-4",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
								htmlFor: "a-crop",
								children: "Crop"
							}), /* @__PURE__ */ jsx(Input, {
								id: "a-crop",
								value: ruleCrop,
								onChange: (e) => setRuleCrop(e.target.value),
								required: true,
								className: "mt-1"
							})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
								htmlFor: "a-param",
								children: "Parameter"
							}), /* @__PURE__ */ jsx(Input, {
								id: "a-param",
								value: param,
								onChange: (e) => setParam(e.target.value),
								required: true,
								className: "mt-1"
							})] })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-3 gap-4",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
									htmlFor: "a-low",
									children: "Low"
								}), /* @__PURE__ */ jsx(Input, {
									id: "a-low",
									type: "number",
									step: "0.1",
									value: low,
									onChange: (e) => setLow(e.target.value),
									required: true,
									className: "mt-1"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
									htmlFor: "a-high",
									children: "High"
								}), /* @__PURE__ */ jsx(Input, {
									id: "a-high",
									type: "number",
									step: "0.1",
									value: high,
									onChange: (e) => setHigh(e.target.value),
									required: true,
									className: "mt-1"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
									htmlFor: "a-unit",
									children: "Unit"
								}), /* @__PURE__ */ jsx(Input, {
									id: "a-unit",
									value: unit,
									onChange: (e) => setUnit(e.target.value),
									required: true,
									className: "mt-1"
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "a-source",
							children: "Official Source"
						}), /* @__PURE__ */ jsx(Input, {
							id: "a-source",
							value: source,
							onChange: (e) => setSource(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							children: t({
								en: "Save Rule & Audit",
								te: "సేవ్ చేయండి"
							})
						})
					]
				}), /* @__PURE__ */ jsxs("section", {
					className: "rounded-md border bg-card p-6",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "text-lg font-bold",
						children: t({
							en: "System Monitoring & Audit Summary",
							te: "సిస్టమ్ పర్యవేక్షణ & ఆడిట్"
						})
					}), /* @__PURE__ */ jsxs("dl", {
						className: "mt-4 space-y-3 text-sm",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-between border-b pb-2",
								children: [/* @__PURE__ */ jsx("dt", {
									className: "text-muted-foreground",
									children: "ML Forecasting Service"
								}), /* @__PURE__ */ jsx("dd", {
									className: "font-semibold",
									children: "FastAPI + IsolationForest (x-api-key protected)"
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-between border-b pb-2",
								children: [/* @__PURE__ */ jsx("dt", {
									className: "text-muted-foreground",
									children: "JWT & Password Security"
								}), /* @__PURE__ */ jsx("dd", {
									className: "font-semibold",
									children: "HS256 (1h) · bcrypt cost 12 · in-memory token"
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ jsx("dt", {
									className: "text-muted-foreground",
									children: "Buyer & Content Actions"
								}), /* @__PURE__ */ jsx("dd", {
									className: "font-semibold",
									children: "Logged to AuditLog collection"
								})]
							})
						]
					})]
				})]
			})
		]
	})] });
}
export { AdminPortalPage as component };
