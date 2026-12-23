import { useEffect, useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Activity, RefreshCw, ShieldCheck } from 'lucide-react'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { API_BASE, useAuth } from '@/lib/auth'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/admin')({
  component: AdminPortalPage,
})

function AdminPortalPage() {
  const { t } = useLang()
  const { user, apiFetch } = useAuth()
  const [ruleCrop, setRuleCrop] = useState('chilli')
  const [param, setParam] = useState('ph')
  const [low, setLow] = useState('6.0')
  const [high, setHigh] = useState('7.5')
  const [unit, setUnit] = useState('pH')
  const [source, setSource] = useState('ICAR / ANGRAU Soil Guidelines')
  const [msg, setMsg] = useState<string | null>(null)
  const [live, setLive] = useState<{
    checkedAt: string
    backend: string
    aiService: string
    counts: Record<string, number>
    syncStatus?: { lastSyncAt: string | null; lastSyncError: string | null }
  } | null>(null)

  const [indiaSync, setIndiaSync] = useState<{
    apiConnected: boolean
    authConfigured: boolean
    lastSuccessfulSyncAt: string | null
    nextScheduledSyncAt: string | null
    recordsFetched: number
    recordsImported: number
    recordsUpdated: number
    duplicatesSkipped: number
    recordsRejected: number
    byState?: Record<string, { ok: boolean; fetched: number; imported: number; updated: number; rejected: number; error: string | null }>
    lastError: string | null
  } | null>(null)

  useEffect(() => {
    let active = true
    const poll = async () => {
      try {
        const [res, mRes] = await Promise.all([
          fetch(`${API_BASE}/monitoring/live`),
          fetch(`${API_BASE}/mandi/sync/status`),
        ])
        if (res.ok && active) setLive((await res.json()) as typeof live)
        if (mRes.ok && active) setIndiaSync((await mRes.json()) as typeof indiaSync)
      } catch {
        // offline
      }
    }
    void poll()
    const timer = setInterval(() => void poll(), 15000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const syncIndiaMandiNow = async () => {
    setMsg(null)
    try {
      const res = await apiFetch<{ ok: boolean; imported?: number; updated?: number; error?: string }>(
        '/mandi/sync',
        { method: 'POST' },
      )
      setMsg(res.ok ? `India Mandi sync complete: ${res.imported} imported, ${res.updated} updated.` : `Sync failed: ${res.error}`)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Admin login required')
    }
  }

  const syncLiveNow = async () => {
    setMsg(null)
    try {
      const res = await apiFetch<{ weather: { synced: number }; prices: { synced: number; skipped?: boolean } }>(
        '/admin/data/sync-live',
        { method: 'POST' },
      )
      setMsg(
        `Live sync complete: ${res.weather.synced} Open-Meteo weather rows, ${res.prices.synced} AGMARKNET price rows.`,
      )
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Admin login required for live sync')
    }
  }

  const saveRule = async (e: FormEvent) => {
    e.preventDefault()
    setMsg(null)
    try {
      await apiFetch(`/admin/rules/${ruleCrop}`, {
        method: 'PUT',
        body: JSON.stringify({
          parameter: param,
          low: Number(low),
          high: Number(high),
          unit,
          source,
        }),
      })
      setMsg(t({ en: 'Crop soil rule saved & audited.', te: 'పంట నియమం సేవ్ చేయబడింది.' }))
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Admin login required')
    }
  }

  return (
    <main>
      <SampleNotice />
      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <h1 className="title-lg flex items-center gap-2">
          <ShieldCheck className="size-7 text-primary" />
          {t({ en: 'Admin Verification, Content & Monitoring', te: 'అడ్మిన్ ధృవీకరణ & పర్యవేక్షణ' })}
        </h1>
        <p className="mt-2 max-w-reading text-muted-foreground">
          {t({
            en: 'Verify industry buyers, publish source-backed storage & soil rules, and inspect data freshness and audit logs.',
            te: 'కొనుగోలుదారుల ధృవీకరణ, నిల్వ/నేల నియమాలు మరియు ఆడిట్ లాగ్స్.',
          })}
        </p>

        {!user || user.role !== 'admin' ? (
          <div className="mt-4 rounded-md border bg-secondary p-4 text-sm">
            {t({
              en: 'Admin role is required to submit changes to the live server. Public registration cannot create admin accounts.',
              te: 'మార్పులు చేయడానికి అడ్మిన్ లాగిన్ అవసరం.',
            })}
          </div>
        ) : null}

        {msg && <p className="mt-4 rounded border bg-card p-3 text-sm font-medium">{msg}</p>}

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form onSubmit={saveRule} className="space-y-4 rounded-md border bg-card p-6">
            <h2 className="text-lg font-bold">{t({ en: 'Publish Soil CropRule (Source Required)', te: 'నేల నియమం (మూలం తప్పనిసరి)' })}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="a-crop">Crop</Label>
                <Input id="a-crop" value={ruleCrop} onChange={(e) => setRuleCrop(e.target.value)} required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="a-param">Parameter</Label>
                <Input id="a-param" value={param} onChange={(e) => setParam(e.target.value)} required className="mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="a-low">Low</Label>
                <Input id="a-low" type="number" step="0.1" value={low} onChange={(e) => setLow(e.target.value)} required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="a-high">High</Label>
                <Input id="a-high" type="number" step="0.1" value={high} onChange={(e) => setHigh(e.target.value)} required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="a-unit">Unit</Label>
                <Input id="a-unit" value={unit} onChange={(e) => setUnit(e.target.value)} required className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="a-source">Official Source</Label>
              <Input id="a-source" value={source} onChange={(e) => setSource(e.target.value)} required className="mt-1" />
            </div>
            <Button type="submit">{t({ en: 'Save Rule & Audit', te: 'సేవ్ చేయండి' })}</Button>
          </form>

          <section className="rounded-md border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Activity className="size-5 text-primary" />
                {t({ en: 'Real-Time System Monitoring (15s Poll)', te: 'రియల్-టైమ్ సిస్టమ్ పర్యవేక్షణ' })}
              </h2>
              <Button type="button" size="sm" variant="outline" onClick={syncLiveNow}>
                <RefreshCw className="size-3.5" /> Sync Live Data
              </Button>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">Backend &amp; MongoDB Atlas</dt>
                <dd className="font-semibold uppercase">{live ? live.backend : 'offline'}</dd>
              </div>
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">AI / FastAPI Service</dt>
                <dd className="font-semibold uppercase">{live ? live.aiService : 'offline'}</dd>
              </div>
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">Official / DEMO / Weather</dt>
                <dd className="font-semibold tabular-nums">
                  {live ? `${live.counts.officialPrices ?? 0} / ${live.counts.demoPrices ?? 0} / ${live.counts.weather}` : 'Start backend'}
                </dd>
              </div>
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">Last Official Sync</dt>
                <dd className="font-semibold">{live?.syncStatus?.lastSyncAt ? new Date(live.syncStatus.lastSyncAt).toLocaleString() : 'Never'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">API Sync Error</dt>
                <dd className="font-semibold text-destructive">{live?.syncStatus?.lastSyncError || 'None'}</dd>
              </div>
              <div className="flex justify-between border-t pt-2">
                <dt className="text-muted-foreground">India Mandi API (3h Sync)</dt>
                <dd className="font-semibold">
                  {indiaSync ? `${indiaSync.apiConnected ? 'Connected' : 'Standby'} · Auth: ${indiaSync.authConfigured ? 'Key Set' : 'Public/Unset'}` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Fetched / Imported / Rejected</dt>
                <dd className="font-semibold tabular-nums">
                  {indiaSync ? `${indiaSync.recordsFetched} / ${indiaSync.recordsImported} / ${indiaSync.recordsRejected}` : '—'}
                </dd>
              </div>
              {indiaSync?.byState && Object.entries(indiaSync.byState).map(([st, s]) => (
                <div key={st} className="flex justify-between text-xs">
                  <dt className="text-muted-foreground">{st}</dt>
                  <dd className="font-medium tabular-nums">
                    {s.ok ? `${s.fetched} fetched / ${s.imported} new / ${s.updated} upd / ${s.rejected} rej` : `Error: ${s.error}`}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-4">
              <Button type="button" size="sm" onClick={syncIndiaMandiNow}>
                <RefreshCw className="size-3.5" /> Sync India Mandi Now (Admin)
              </Button>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
