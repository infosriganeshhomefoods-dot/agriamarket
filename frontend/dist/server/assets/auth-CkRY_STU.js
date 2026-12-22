import { createContext, useContext, useState } from "react";
import { jsx } from "react/jsx-runtime";
// src/lib/auth.tsx
var AuthContext = createContext(null);
var API_BASE = "http://localhost:5000/api";
function AuthProvider({ children }) {
	const [token, setToken] = useState(null);
	const [user, setUser] = useState(null);
	const setSession = (nextToken, nextUser) => {
		setToken(nextToken);
		setUser(nextUser);
	};
	const clearSession = () => {
		setToken(null);
		setUser(null);
	};
	const apiFetch = async (path, init = {}) => {
		const headers = new Headers(init.headers);
		if (token) headers.set("Authorization", `Bearer ${token}`);
		if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
		const res = await fetch(`${API_BASE}${path}`, {
			...init,
			headers
		});
		const data = await res.json().catch(() => ({}));
		if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
		return data;
	};
	return /* @__PURE__ */ jsx(AuthContext.Provider, {
		value: {
			token,
			user,
			setSession,
			clearSession,
			apiFetch
		},
		children
	});
}
function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}
export { useAuth as n, AuthProvider as t };
