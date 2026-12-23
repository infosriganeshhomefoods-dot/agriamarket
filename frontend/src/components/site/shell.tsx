import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  BarChart3,
  BrainCircuit,
  Building2,
  Home,
  Leaf,
  MapPin,
  Menu,
  ShieldCheck,
  Store,
  TrendingUp,
  Umbrella,
  Warehouse,
  X,
} from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { setLang, useLang, type Lang } from '@/lib/i18n'
import { s } from '@/lib/strings'
import { cn } from '@/lib/utils'

const LANGUAGES: { id: Lang; label: string }[] = [
  { id: 'te', label: 'తెలుగు' },
  { id: 'en', label: 'English' },
]

const SIDEBAR_GROUPS = [
  {
    group: { en: 'AI Core & Analytics', te: 'AI & విశ్లేషణ' },
    items: [
      { to: '/', label: { en: 'Dashboard', te: 'డ్యాష్‌బోర్డ్' }, icon: Home },
      { to: '/ai-agents', label: { en: 'AI Agents & DL Models', te: 'AI ఏజెంట్లు & మోడల్స్' }, icon: BrainCircuit },
      { to: '/analytics', label: { en: 'Power BI Analytics', te: 'Power BI విశ్లేషణ' }, icon: BarChart3 },
    ],
  },
  {
    group: { en: 'Market & Selling', te: 'మార్కెట్ & అమ్మకం' },
    items: [
      { to: '/market', label: s.navMarket, icon: TrendingUp },
      { to: '/sell', label: s.navSell, icon: Store },
      { to: '/storage', label: s.navStorage, icon: Warehouse },
    ],
  },
  {
    group: { en: 'Crop Health & Insurance', te: 'ఆరోగ్యం & బీమా' },
    items: [
      { to: '/health', label: s.navHealth, icon: Leaf },
      { to: '/insurance', label: s.navInsurance, icon: Umbrella },
    ],
  },
  {
    group: { en: 'Portals', te: 'పోర్టల్స్' },
    items: [
      { to: '/buyer', label: { en: 'Buyer Portal', te: 'కొనుగోలుదారు' }, icon: Building2 },
      { to: '/admin', label: { en: 'Admin Console', te: 'అడ్మిన్' }, icon: ShieldCheck },
    ],
  },
] as const

export function DashboardSidebar() {
  const { t } = useLang()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="flex items-center justify-between border-b bg-card px-4 py-2 lg:hidden">
        <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {t({ en: 'Navigation Menu', te: 'మెనూ' })}
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold"
          aria-label="Toggle sidebar"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      <aside
        className={cn(
          'border-r bg-card text-card-foreground lg:block',
          open ? 'block' : 'hidden',
        )}
      >
        <div className="border-b bg-brinjal/5 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            AgriMarket AI v2.0
          </p>
          <p className="mt-0.5 text-sm font-semibold">
            {user ? `${user.name} (${user.role})` : t({ en: 'Smart Farming Suite', te: 'స్మార్ట్ వ్యవసాయ వేదిక' })}
          </p>
        </div>
        <nav aria-label="Sidebar" className="space-y-5 p-3">
          {SIDEBAR_GROUPS.map((grp) => (
            <div key={grp.group.en}>
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {t(grp.group)}
              </p>
              <ul className="mt-1.5 space-y-0.5">
                {grp.items.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-foreground/85 hover:bg-secondary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                    >
                      <Icon className="size-4 shrink-0" />
                      <span>{t(label)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  )
}

export function SiteHeader() {
  const { lang, t } = useLang()
  const { user, clearSession } = useAuth()
  return (
    <header className="sticky top-0 z-30 bg-brinjal text-white shadow-sm">
      <div className="mx-auto flex max-w-full flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2.5 rounded-sm text-base font-bold outline-none focus-visible:ring-2 focus-visible:ring-marigold sm:text-xl"
        >
          <img src="/favicon.svg" alt="" className="size-7" />
          <span>AgriMarket AI</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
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
                  'min-h-9 rounded-sm px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-marigold',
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
      </div>
      <Link
        to="/market"
        className="flex items-center justify-between border-t border-white/10 bg-black/15 px-4 py-1.5 text-xs text-white/90 lg:hidden"
      >
        <span className="flex items-center gap-1.5 font-medium">
          <MapPin className="size-3.5 text-marigold" />
          {t({ en: 'Andhra Pradesh & Telangana · Live Mandis', te: 'ఆంధ్రప్రదేశ్ & తెలంగాణ · లైవ్ మార్కెట్లు' })}
        </span>
        <span className="font-semibold text-marigold">{t({ en: 'Switch', te: 'మార్చండి' })} ›</span>
      </Link>
    </header>
  )
}

const MOBILE_TABS = [
  { to: '/', label: { en: 'Home', te: 'హోమ్' }, icon: Home },
  { to: '/market', label: s.navMarket, icon: TrendingUp },
  { to: '/sell', label: s.navSell, icon: Store },
  { to: '/health', label: s.navHealth, icon: Leaf },
  { to: '/analytics', label: { en: 'BI', te: 'BI' }, icon: BarChart3 },
] as const

export function MobileBottomNav() {
  const { t } = useLang()
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background/95 px-1 py-1 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.08)] lg:hidden"
    >
      {MOBILE_TABS.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium text-muted-foreground transition-colors aria-[current=page]:bg-[#fc8019]/15 aria-[current=page]:font-bold aria-[current=page]:text-[#e06300]"
        >
          <Icon className="size-5" />
          <span>{t(label)}</span>
        </Link>
      ))}
    </nav>
  )
}

export function SiteFooter() {
  return null
}

export function SampleNotice() {
  const { t } = useLang()
  return (
    <p className="bg-marigold px-4 py-2 text-center text-sm font-medium text-brinjal">
      {t(s.sampleNotice)}
    </p>
  )
}
