import { Link } from '@tanstack/react-router'
import { useAuth } from '@/lib/auth'
import { setLang, useLang, type Lang } from '@/lib/i18n'
import { s } from '@/lib/strings'
import { cn } from '@/lib/utils'

const LANGUAGES: { id: Lang; label: string }[] = [
  { id: 'te', label: 'తెలుగు' },
  { id: 'en', label: 'English' },
]

export function SiteHeader() {
  const { lang, t } = useLang()
  const { user, clearSession } = useAuth()
  return (
    <header className="bg-brinjal text-white">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
        <Link
          to="/"
          className="mr-auto flex min-h-11 items-center gap-2.5 rounded-sm text-xl font-bold outline-none focus-visible:ring-2 focus-visible:ring-marigold sm:mr-0"
        >
          <img src="/favicon.svg" alt="" className="size-7" />
          AgriMarket
        </Link>
        <nav
          aria-label={t(s.mainMenu)}
          className="order-last flex w-full flex-wrap gap-x-5 gap-y-1 sm:order-none sm:mr-auto sm:w-auto"
        >
          {(
            [
              ['/ai-agents', { en: 'AI Agents', te: 'AI ఏజెంట్లు' }],
              ['/market', s.navMarket],
              ['/sell', s.navSell],
              ['/health', s.navHealth],
              ['/storage', s.navStorage],
              ['/insurance', s.navInsurance],
              ['/analytics', s.navAnalytics],
              ['/buyer', { en: 'Buyer', te: 'కొనుగోలు' }],
              ['/admin', { en: 'Admin', te: 'అడ్మిన్' }],
            ] as const
          ).map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className="flex min-h-11 items-center border-b-2 border-transparent text-sm text-white/85 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-marigold aria-[current=page]:border-marigold aria-[current=page]:text-white"
            >
              {t(label)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 text-xs">
          {user ? (
            <>
              <Link to="/settings" className="rounded bg-white/10 px-2.5 py-1.5 font-medium hover:bg-white/20">
                {user.name} ({user.role})
              </Link>
              <button
                type="button"
                onClick={clearSession}
                className="rounded border border-white/25 px-2 py-1 text-white/85 hover:bg-white/10"
              >
                {t({ en: 'Sign out', te: 'లాగ్ అవుట్' })}
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded bg-marigold px-3 py-1.5 font-semibold text-brinjal hover:bg-marigold/90"
            >
              {t({ en: 'Sign in', te: 'లాగిన్' })}
            </Link>
          )}
        </div>
        <div
          role="group"
          aria-label={t(s.chooseLanguage)}
          className="flex rounded-md bg-white/10 p-1"
        >
          {LANGUAGES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              lang={id}
              aria-pressed={lang === id}
              onClick={() => setLang(id)}
              className={cn(
                'min-h-10 rounded-sm px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-marigold',
                lang === id
                  ? 'bg-marigold font-semibold text-brinjal'
                  : 'text-white/85 hover:text-white',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  const { t } = useLang()
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto grid max-w-content gap-3 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:grid-cols-2 md:gap-12">
        <p className="max-w-reading">{t(s.credit)}</p>
        <p className="md:text-right">{t(s.credit2)}</p>
      </div>
    </footer>
  )
}

export function SampleNotice() {
  const { t } = useLang()
  return (
    <p className="bg-marigold px-4 py-2 text-center text-sm font-medium text-brinjal">
      {t(s.sampleNotice)}
    </p>
  )
}
