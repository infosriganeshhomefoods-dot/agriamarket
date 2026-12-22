import { useState, type FormEvent } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth, type AuthUser } from '@/lib/auth'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const { t } = useLang()
  const { setSession, apiFetch } = useAuth()
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ phone: phone.trim(), password }),
      })
      setSession(res.token, res.user)
      if (res.user.role === 'buyer') await navigate({ to: '/buyer' })
      else if (res.user.role === 'admin') await navigate({ to: '/admin' })
      else await navigate({ to: '/' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-md border bg-card p-6 shadow-sm">
        <h1 className="title-lg flex items-center gap-2">
          <LogIn className="size-6 text-primary" />
          {t({ en: 'Sign in', te: 'లాగిన్' })}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t({
            en: 'Enter your registered 10-digit Indian mobile number and password.',
            te: 'మీ 10-అంకెల మొబైల్ నంబర్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.',
          })}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="login-phone">{t({ en: 'Mobile Number', te: 'మొబైల్ నంబర్' })}</Label>
            <Input
              id="login-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="login-password">{t({ en: 'Password', te: 'పాస్‌వర్డ్' })}</Label>
            <Input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1"
            />
          </div>

          {error && (
            <p role="alert" className="rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? t({ en: 'Signing in...', te: 'లాగిన్ అవుతోంది...' }) : t({ en: 'Sign in', te: 'లాగిన్' })}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          {t({ en: 'New user?', te: 'కొత్త వినియోగదారు?' })}{' '}
          <Link to="/register" className="font-semibold text-primary underline">
            {t({ en: 'Create account', te: 'ఖాతా తెరవండి' })}
          </Link>
        </p>
      </div>
    </main>
  )
}
