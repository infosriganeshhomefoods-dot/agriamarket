import { i as Button, n as setLang, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as Input, t as Label } from "./label-D6gKyqUT.js";
import { n as useAuth } from "./auth-CkRY_STU.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Settings } from "lucide-react";
// src/routes/settings.tsx?tsr-split=component
function SettingsPage() {
	const { t, lang } = useLang();
	const { user, clearSession, apiFetch } = useAuth();
	const [deletePassword, setDeletePassword] = useState("");
	const [msg, setMsg] = useState(null);
	const handleDelete = async (e) => {
		e.preventDefault();
		setMsg(null);
		try {
			await apiFetch("/auth/me", {
				method: "DELETE",
				body: JSON.stringify({ password: deletePassword })
			});
			clearSession();
			setMsg(t({
				en: "Account deactivated and personal data removed.",
				te: "ఖాతా తొలగించబడింది."
			}));
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Unable to delete account");
		}
	};
	return /* @__PURE__ */ jsxs("main", {
		className: "mx-auto max-w-xl px-4 py-10",
		children: [
			/* @__PURE__ */ jsxs("h1", {
				className: "title-lg flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(Settings, { className: "size-6 text-primary" }), t({
					en: "Settings & Privacy",
					te: "సెట్టింగులు & గోప్యత"
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-card p-6",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-bold",
					children: t({
						en: "Language",
						te: "భాష"
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "mt-3 flex gap-3",
					children: [/* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: lang === "te" ? "default" : "outline",
						onClick: () => setLang("te"),
						children: "తెలుగు (Telugu)"
					}), /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: lang === "en" ? "default" : "outline",
						onClick: () => setLang("en"),
						children: "English"
					})]
				})]
			}),
			user && /* @__PURE__ */ jsxs("form", {
				onSubmit: handleDelete,
				className: "mt-6 space-y-4 rounded-md border border-destructive/30 bg-card p-6",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "font-bold text-destructive",
						children: t({
							en: "Delete Account (DPDP Act)",
							te: "ఖాతా తొలగించండి"
						})
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "text-sm text-muted-foreground",
						children: [
							t({
								en: "Signed in as",
								te: "లాగిన్ అయిన పేరు"
							}),
							": ",
							/* @__PURE__ */ jsx("strong", { children: user.name }),
							" (",
							user.role,
							")"
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
						htmlFor: "del-pw",
						children: t({
							en: "Confirm Password",
							te: "పాస్‌వర్డ్ నిర్ధారించండి"
						})
					}), /* @__PURE__ */ jsx(Input, {
						id: "del-pw",
						type: "password",
						value: deletePassword,
						onChange: (e) => setDeletePassword(e.target.value),
						required: true,
						className: "mt-1"
					})] }),
					msg && /* @__PURE__ */ jsx("p", {
						className: "text-sm font-medium",
						children: msg
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						variant: "destructive",
						children: t({
							en: "Deactivate & Remove Personal Data",
							te: "ఖాతా తొలగించండి"
						})
					})
				]
			})
		]
	});
}
export { SettingsPage as component };
