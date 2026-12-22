import { useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/auth'
import { setLang, useLang } from '@/lib/i18n'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { t, lang } = useLang()
  const { user, clearSession, apiFetch } = useAuth()
  const [deletePassword, setDeletePassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  const handleDelete = async (e: FormEvent) => {
    e.preventDefault()
    setMsg(null)
    try {
      await apiFetch('/auth/me', {
        method: 'DELETE',
        body: JSON.stringify({ password: deletePassword }),
      })
      clearSession()
      setMsg(t({ en: 'Account deactivated and personal data removed.', te: 'ఖాతా తొలగించబడింది.' }))
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Unable to delete account')
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="title-lg flex items-center gap-2">
        <Settings className="size-6 text-primary" />
        {t({ en: 'Settings & Privacy', te: 'సెట్టింగులు & గోప్యత' })}
      </h1>

      <section className="mt-6 rounded-md border bg-card p-6">
        <h2 className="font-bold">{t({ en: 'Language', te: 'భాష' })}</h2>
        <div className="mt-3 flex gap-3">
          <Button type="button" variant={lang === 'te' ? 'default' : 'outline'} onClick={() => setLang('te')}>
            తెలుగు (Telugu)
          </Button>
          <Button type="button" variant={lang === 'en' ? 'default' : 'outline'} onClick={() => setLang('en')}>
            English
          </Button>
        </div>
      </section>

      {user && (
        <form onSubmit={handleDelete} className="mt-6 space-y-4 rounded-md border border-destructive/30 bg-card p-6">
          <h2 className="font-bold text-destructive">{t({ en: 'Delete Account (DPDP Act)', te: 'ఖాతా తొలగించండి' })}</h2>
          <p className="text-sm text-muted-foreground">
            {t({ en: 'Signed in as', te: 'లాగిన్ అయిన పేరు' })}: <strong>{user.name}</strong> ({user.role})
          </p>
          <div>
            <Label htmlFor="del-pw">{t({ en: 'Confirm Password', te: 'పాస్‌వర్డ్ నిర్ధారించండి' })}</Label>
            <Input
              id="del-pw"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          {msg && <p className="text-sm font-medium">{msg}</p>}
          <Button type="submit" variant="destructive">
            {t({ en: 'Deactivate & Remove Personal Data', te: 'ఖాతా తొలగించండి' })}
          </Button>
        </form>
      )}
    </main>
  )
}
