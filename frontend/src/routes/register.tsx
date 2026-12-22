import { useState, type FormEvent } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth, type AuthUser } from '@/lib/auth'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})

function RegisterPage() {
  const { t, lang } = useLang()
  const { setSession, apiFetch } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'farmer' | 'buyer'>('farmer')
  const [district, setDistrict] = useState('Guntur')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!consent) {
      setError(t({ en: 'Please accept the data consent notice.', te: 'దయచేసి డేటా సమ్మతి నోటీసును అంగీకరించండి.' }))
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          password,
          role,
          language: lang,
          district,
          consent: true,
        }),
      })
      setSession(res.token, res.user)
      await navigate({ to: role === 'buyer' ? '/buyer' : '/' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-md border bg-card p-6 shadow-sm">
        <h1 className="title-lg flex items-center gap-2">
          <UserPlus className="size-6 text-primary" />
          {t({ en: 'Register', te: 'నమోదు' })}
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label>{t({ en: 'Account Type', te: 'ఖాతా రకం' })}</Label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(['farmer', 'buyer'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-md border px-3 py-2 text-sm font-semibold capitalize ${
                    role === r ? 'border-primary bg-primary/10 text-primary' : 'bg-background'
                  }`}
                >
                  {r === 'farmer' ? t({ en: 'Farmer', te: 'రైతు' }) : t({ en: 'Industry Buyer', te: 'కొనుగోలుదారు' })}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="reg-name">{t({ en: 'Full Name', te: 'పూర్తి పేరు' })}</Label>
            <Input id="reg-name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1" />
          </div>
          <div>
            <Label htmlFor="reg-phone">{t({ en: 'Indian Mobile Number', te: 'మొబైల్ నంబర్' })}</Label>
            <Input id="reg-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" required className="mt-1" />
          </div>
          <div>
            <Label htmlFor="reg-district">{t({ en: 'District', te: 'జిల్లా' })}</Label>
            <Input id="reg-district" value={district} onChange={(e) => setDistrict(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="reg-password">{t({ en: 'Password (min 8 chars)', te: 'పాస్‌వర్డ్ (కనీసం 8 అక్షరాలు)' })}</Label>
            <Input id="reg-password" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1" />
          </div>

          <label className="flex items-start gap-2 rounded-md border bg-secondary/50 p-3 text-xs">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
            <span>
              {t({
                en: 'I consent to AgriMarket storing my name, phone, and crop data for market matching (DPDP Act). No Aadhaar or bank details are collected.',
                te: 'మార్కెట్ అనుసంధానం కోసం నా పేరు, ఫోన్ మరియు పంట వివరాలను భద్రపరచడానికి నేను అంగీకరిస్తున్నాను.',
              })}
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? t({ en: 'Creating account...', te: 'ఖాతా తెరుస్తోంది...' }) : t({ en: 'Create account', te: 'నమోదు చేయండి' })}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          {t({ en: 'Already registered?', te: 'ఇప్పటికే ఖాతా ఉందా?' })}{' '}
          <Link to="/login" className="font-semibold text-primary underline">
            {t({ en: 'Sign in', te: 'లాగిన్' })}
          </Link>
        </p>
      </div>
    </main>
  )
}
