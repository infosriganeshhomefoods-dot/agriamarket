import { i as SampleNotice } from "./router-C1PL2f7s.js";
import { i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as Input, t as Label } from "./label-D6gKyqUT.js";
import { n as useAuth } from "./auth-CkRY_STU.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Building2, CheckCircle2, Clock } from "lucide-react";
// src/routes/buyer.tsx?tsr-split=component
function BuyerPortalPage() {
	const { t } = useLang();
	const { user, apiFetch } = useAuth();
	const [company, setCompany] = useState("");
	const [licenceRef, setLicenceRef] = useState("");
	const [cropsWanted, setCropsWanted] = useState("chilli, turmeric");
	const [statusMsg, setStatusMsg] = useState(null);
	const [reqCrop, setReqCrop] = useState("chilli");
	const [reqQty, setReqQty] = useState("50");
	const [reqPrice, setReqPrice] = useState("16500");
	const [validTill, setValidTill] = useState("2027-06-30");
	const submitProfile = async (e) => {
		e.preventDefault();
		setStatusMsg(null);
		try {
			await apiFetch("/buyers", {
				method: "POST",
				body: JSON.stringify({
					company,
					licenceRef,
					cropsWanted: cropsWanted.split(",").map((s) => s.trim()).filter(Boolean)
				})
			});
			setStatusMsg(t({
				en: "Profile submitted for admin verification.",
				te: "అడ్మిన్ ధృవీకరణ కోసం ప్రొఫైల్ సమర్పించబడింది."
			}));
		} catch (err) {
			setStatusMsg(err instanceof Error ? err.message : "Unable to submit");
		}
	};
	const submitRequirement = async (e) => {
		e.preventDefault();
		setStatusMsg(null);
		try {
			await apiFetch("/requirements", {
				method: "POST",
				body: JSON.stringify({
					crop: reqCrop,
					quantity: Number(reqQty),
					price: Number(reqPrice),
					validTill
				})
			});
			setStatusMsg(t({
				en: "Requirement posted.",
				te: "అవసరం పోస్ట్ చేయబడింది."
			}));
		} catch (err) {
			setStatusMsg(err instanceof Error ? err.message : "Verification required before posting");
		}
	};
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-content px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ jsxs("h1", {
				className: "title-lg flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(Building2, { className: "size-7 text-primary" }), t({
					en: "Industry Buyer Portal",
					te: "కొనుగోలుదారు పోర్టల్"
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 max-w-reading text-muted-foreground",
				children: t({
					en: "Submit your company profile for admin verification, post crop requirements, and send offers to farmers (farmer phone stays hidden until accepted).",
					te: "అడ్మిన్ ధృవీకరణ కోసం కంపెనీ వివరాలు సమర్పించండి, పంట అవసరాలను పోస్ట్ చేయండి."
				})
			}),
			!user && /* @__PURE__ */ jsx("div", {
				className: "mt-4 rounded-md border bg-secondary p-4 text-sm",
				children: t({
					en: "Sign in as a Buyer to connect to the live backend API, or explore the form structure below.",
					te: "లైవ్ API తో కనెక్ట్ అవ్వడానికి Buyer గా లాగిన్ అవ్వండి."
				})
			}),
			statusMsg && /* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex items-center gap-2 rounded-md border bg-card p-3 text-sm font-medium",
				children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "size-4 text-primary" }), statusMsg]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-8 grid gap-8 lg:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("form", {
					onSubmit: submitProfile,
					className: "space-y-4 rounded-md border bg-card p-6",
					children: [
						/* @__PURE__ */ jsxs("h2", {
							className: "flex items-center justify-between text-lg font-bold",
							children: [/* @__PURE__ */ jsx("span", { children: t({
								en: "1. Company Verification Profile",
								te: "1. కంపెనీ ధృవీకరణ ప్రొఫైల్"
							}) }), /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs font-medium",
								children: [/* @__PURE__ */ jsx(Clock, { className: "size-3" }), " Pending / Verified by Admin"]
							})]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "b-company",
							children: t({
								en: "Company Name",
								te: "కంపెనీ పేరు"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "b-company",
							value: company,
							onChange: (e) => setCompany(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "b-licence",
							children: t({
								en: "Trade / APMC Licence Ref",
								te: "లైసెన్స్ నంబర్"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "b-licence",
							value: licenceRef,
							onChange: (e) => setLicenceRef(e.target.value),
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "b-crops",
							children: t({
								en: "Crops Wanted (comma separated)",
								te: "కావలసిన పంటలు"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "b-crops",
							value: cropsWanted,
							onChange: (e) => setCropsWanted(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							children: t({
								en: "Submit for Verification",
								te: "ధృవీకరణకు పంపండి"
							})
						})
					]
				}), /* @__PURE__ */ jsxs("form", {
					onSubmit: submitRequirement,
					className: "space-y-4 rounded-md border bg-card p-6",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "text-lg font-bold",
							children: t({
								en: "2. Post Crop Requirement",
								te: "2. పంట అవసరం పోస్ట్ చేయండి"
							})
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "r-crop",
							children: t({
								en: "Crop",
								te: "పంట"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "r-crop",
							value: reqCrop,
							onChange: (e) => setReqCrop(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-2 gap-4",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
								htmlFor: "r-qty",
								children: t({
									en: "Quantity (Quintals)",
									te: "పరిమాణం (క్వింటాళ్ళు)"
								})
							}), /* @__PURE__ */ jsx(Input, {
								id: "r-qty",
								type: "number",
								min: 1,
								value: reqQty,
								onChange: (e) => setReqQty(e.target.value),
								required: true,
								className: "mt-1"
							})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
								htmlFor: "r-price",
								children: t({
									en: "Offer Price (₹/q)",
									te: "ధర (₹/క్వింటాల్)"
								})
							}), /* @__PURE__ */ jsx(Input, {
								id: "r-price",
								type: "number",
								min: 1,
								value: reqPrice,
								onChange: (e) => setReqPrice(e.target.value),
								required: true,
								className: "mt-1"
							})] })]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "r-date",
							children: t({
								en: "Valid Till",
								te: "చివరి తేదీ"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "r-date",
							type: "date",
							value: validTill,
							onChange: (e) => setValidTill(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							children: t({
								en: "Post Requirement",
								te: "పోస్ట్ చేయండి"
							})
						})
					]
				})]
			})
		]
	})] });
}
export { BuyerPortalPage as component };
