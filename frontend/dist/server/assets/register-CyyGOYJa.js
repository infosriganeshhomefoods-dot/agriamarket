import { i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as Input, t as Label } from "./label-D6gKyqUT.js";
import { n as useAuth } from "./auth-CkRY_STU.js";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { UserPlus } from "lucide-react";
// src/routes/register.tsx?tsr-split=component
function RegisterPage() {
	const { t, lang } = useLang();
	const { setSession, apiFetch } = useAuth();
	const navigate = useNavigate();
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [password, setPassword] = useState("");
	const [role, setRole] = useState("farmer");
	const [district, setDistrict] = useState("Guntur");
	const [consent, setConsent] = useState(false);
	const [error, setError] = useState(null);
	const [loading, setLoading] = useState(false);
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!consent) {
			setError(t({
				en: "Please accept the data consent notice.",
				te: "దయచేసి డేటా సమ్మతి నోటీసును అంగీకరించండి."
			}));
			return;
		}
		setError(null);
		setLoading(true);
		try {
			const res = await apiFetch("/auth/register", {
				method: "POST",
				body: JSON.stringify({
					name: name.trim(),
					phone: phone.trim(),
					password,
					role,
					language: lang,
					district,
					consent: true
				})
			});
			setSession(res.token, res.user);
			await navigate({ to: role === "buyer" ? "/buyer" : "/" });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Registration failed");
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ jsx("main", {
		className: "mx-auto max-w-md px-4 py-12",
		children: /* @__PURE__ */ jsxs("div", {
			className: "rounded-md border bg-card p-6 shadow-sm",
			children: [
				/* @__PURE__ */ jsxs("h1", {
					className: "title-lg flex items-center gap-2",
					children: [/* @__PURE__ */ jsx(UserPlus, { className: "size-6 text-primary" }), t({
						en: "Register",
						te: "నమోదు"
					})]
				}),
				/* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit,
					className: "mt-6 space-y-4",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, { children: t({
							en: "Account Type",
							te: "ఖాతా రకం"
						}) }), /* @__PURE__ */ jsx("div", {
							className: "mt-1 grid grid-cols-2 gap-2",
							children: ["farmer", "buyer"].map((r) => /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => setRole(r),
								className: `rounded-md border px-3 py-2 text-sm font-semibold capitalize ${role === r ? "border-primary bg-primary/10 text-primary" : "bg-background"}`,
								children: r === "farmer" ? t({
									en: "Farmer",
									te: "రైతు"
								}) : t({
									en: "Industry Buyer",
									te: "కొనుగోలుదారు"
								})
							}, r))
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "reg-name",
							children: t({
								en: "Full Name",
								te: "పూర్తి పేరు"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "reg-name",
							value: name,
							onChange: (e) => setName(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "reg-phone",
							children: t({
								en: "Indian Mobile Number",
								te: "మొబైల్ నంబర్"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "reg-phone",
							type: "tel",
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							placeholder: "9876543210",
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "reg-district",
							children: t({
								en: "District",
								te: "జిల్లా"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "reg-district",
							value: district,
							onChange: (e) => setDistrict(e.target.value),
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "reg-password",
							children: t({
								en: "Password (min 8 chars)",
								te: "పాస్‌వర్డ్ (కనీసం 8 అక్షరాలు)"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "reg-password",
							type: "password",
							minLength: 8,
							value: password,
							onChange: (e) => setPassword(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("label", {
							className: "flex items-start gap-2 rounded-md border bg-secondary/50 p-3 text-xs",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: consent,
								onChange: (e) => setConsent(e.target.checked),
								className: "mt-0.5"
							}), /* @__PURE__ */ jsx("span", { children: t({
								en: "I consent to AgriMarket storing my name, phone, and crop data for market matching (DPDP Act). No Aadhaar or bank details are collected.",
								te: "మార్కెట్ అనుసంధానం కోసం నా పేరు, ఫోన్ మరియు పంట వివరాలను భద్రపరచడానికి నేను అంగీకరిస్తున్నాను."
							}) })]
						}),
						error && /* @__PURE__ */ jsx("p", {
							role: "alert",
							className: "rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive",
							children: error
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: loading,
							className: "w-full",
							children: loading ? t({
								en: "Creating account...",
								te: "ఖాతా తెరుస్తోంది..."
							}) : t({
								en: "Create account",
								te: "నమోదు చేయండి"
							})
						})
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-4 text-center text-sm text-muted-foreground",
					children: [
						t({
							en: "Already registered?",
							te: "ఇప్పటికే ఖాతా ఉందా?"
						}),
						" ",
						/* @__PURE__ */ jsx(Link, {
							to: "/login",
							className: "font-semibold text-primary underline",
							children: t({
								en: "Sign in",
								te: "లాగిన్"
							})
						})
					]
				})
			]
		})
	});
}
export { RegisterPage as component };
