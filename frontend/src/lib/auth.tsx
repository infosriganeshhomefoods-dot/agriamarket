import { createContext, useContext, useState, type ReactNode } from 'react'

export type UserRole = 'farmer' | 'buyer' | 'admin'

export type AuthUser = {
  id: string
  name: string
  phone: string
  role: UserRole
  language: 'te' | 'en'
  district?: string
  mandal?: string
}

type AuthContextValue = {
  token: string | null
  user: AuthUser | null
  setSession: (token: string, user: AuthUser) => void
  clearSession: () => void
  apiFetch: <T = unknown>(path: string, init?: RequestInit) => Promise<T>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000/api'

export function AuthProvider({ children }: { children: ReactNode }) {
  // Security rule (Section 10): token kept in memory only, never localStorage
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)

  const setSession = (nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken)
    setUser(nextUser)
  }

  const clearSession = () => {
    setToken(null)
    setUser(null)
  }

  const apiFetch = async <T = unknown>(path: string, init: RequestInit = {}): Promise<T> => {
    const headers = new Headers(init.headers)
    if (token) headers.set('Authorization', `Bearer ${token}`)
    if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    const res = await fetch(`${API_BASE}${path}`, { ...init, headers })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error((data as { message?: string }).message || `Request failed (${res.status})`)
    }
    return data as T
  }

  return (
    <AuthContext.Provider value={{ token, user, setSession, clearSession, apiFetch }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
