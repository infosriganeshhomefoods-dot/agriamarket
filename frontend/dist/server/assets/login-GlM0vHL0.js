import { i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { n as Input, t as Label } from "./label-D6gKyqUT.js";
import { n as useAuth } from "./auth-CkRY_STU.js";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { LogIn } from "lucide-react";
// src/routes/login.tsx?tsr-split=component
function LoginPage() {
	const { t } = useLang();
	const { setSession, apiFetch } = useAuth();
	const navigate = useNavigate();
	const [phone, setPhone] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState(null);
	const [loading, setLoading] = useState(false);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const res = await apiFetch("/auth/login", {
				method: "POST",
				body: JSON.stringify({
					phone: phone.trim(),
					password
				})
			});
			setSession(res.token, res.user);
			if (res.user.role === "buyer") await navigate({ to: "/buyer" });
			else if (res.user.role === "admin") await navigate({ to: "/admin" });
			else await navigate({ to: "/" });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Login failed");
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
					children: [/* @__PURE__ */ jsx(LogIn, { className: "size-6 text-primary" }), t({
						en: "Sign in",
						te: "లాగిన్"
					})]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: t({
						en: "Enter your registered 10-digit Indian mobile number and password.",
						te: "మీ 10-అంకెల మొబైల్ నంబర్ మరియు పాస్‌వర్డ్ నమోదు చేయండి."
					})
				}),
				/* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit,
					className: "mt-6 space-y-4",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "login-phone",
							children: t({
								en: "Mobile Number",
								te: "మొబైల్ నంబర్"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "login-phone",
							type: "tel",
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							placeholder: "9876543210",
							required: true,
							className: "mt-1"
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "login-password",
							children: t({
								en: "Password",
								te: "పాస్‌వర్డ్"
							})
						}), /* @__PURE__ */ jsx(Input, {
							id: "login-password",
							type: "password",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							required: true,
							className: "mt-1"
						})] }),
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
								en: "Signing in...",
								te: "లాగిన్ అవుతోంది..."
							}) : t({
								en: "Sign in",
								te: "లాగిన్"
							})
						})
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-4 text-center text-sm text-muted-foreground",
					children: [
						t({
							en: "New user?",
							te: "కొత్త వినియోగదారు?"
						}),
						" ",
						/* @__PURE__ */ jsx(Link, {
							to: "/register",
							className: "font-semibold text-primary underline",
							children: t({
								en: "Create account",
								te: "ఖాతా తెరవండి"
							})
						})
					]
				})
			]
		})
	});
}
export { LoginPage as component };
