import { useEffect, useState } from 'react'
import { API_BASE } from '@/lib/auth'
import { rupees } from '@/lib/format'

type Day = { date: string; low: number; mid: number; high: number }
type Data = {
  history: { date: string; price: number }[]
  forecast: null | { model: string; mae: Record<string, number>; coverage: number | null; days: Day[]; note: string }
}

export function DlForecast() {
  const [state, setState] = useState('Andhra Pradesh')
  const [crop, setCrop] = useState('tomato')
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    const timer = setTimeout(() => {
      if (!live) return
      setData(null)
      setError('')
      fetch(`${API_BASE}/dl-forecast?${new URLSearchParams({ state, crop })}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
        .then((d) => live && setData(d))
        .catch(() => live && setError('Could not load the forecast'))
    }, 0)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [state, crop])

  const hist = data?.history ?? []
  const f = data?.forecast
  const days = f?.days ?? []
  // x is by calendar date, so gaps in the data stay visible
  const t = (d: string) => Date.parse(d)
  const all = [...hist.map((h) => t(h.date)), ...days.map((d) => t(d.date))]
  const t0 = Math.min(...all)
  const span = Math.max(...all) - t0 || 1
  const max = Math.max(1, ...hist.map((h) => h.price), ...days.map((d) => d.high))
  const x = (d: string) => ((t(d) - t0) / span) * 600
  const y = (v: number) => 220 - (v / max) * 210
  const band = [...days.map((d) => `${x(d.date)},${y(d.high)}`), ...[...days].reverse().map((d) => `${x(d.date)},${y(d.low)}`)].join(' ')
  const last = days[days.length - 1]

  return (
    <section className="mt-6 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-lg font-semibold">Deep learning price forecast</h2>
        <select className="rounded border bg-background p-1" value={state} onChange={(e) => setState(e.target.value)}>
          {['Andhra Pradesh', 'Telangana'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="rounded border bg-background p-1" value={crop} onChange={(e) => setCrop(e.target.value)}>
          {['tomato', 'onion', 'chilli', 'paddy', 'maize'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {error && <p className="mt-3 text-sm">{error}</p>}
      {hist.length > 0 && (
        <svg viewBox="0 0 600 230" className="mt-3 w-full">
          <polygon points={band} className="fill-primary/20" />
          {hist.map((h) => <circle key={h.date} cx={x(h.date)} cy={y(h.price)} r="2.5" className="fill-foreground" />)}
          <polyline fill="none" strokeWidth="2" className="stroke-primary" points={days.map((d) => `${x(d.date)},${y(d.mid)}`).join(' ')} />
        </svg>
      )}
      {last && f && (
        <p className="text-sm">
          {last.date}: <b>{rupees(last.mid)}</b> per quintal ({rupees(last.low)} to {rupees(last.high)}). Model {f.model},
          backtest error {rupees(f.mae[f.model])} vs naive {rupees(f.mae.Naive)}, range coverage {Math.round((f.coverage ?? 0) * 100)}%.
        </p>
      )}
      {data && !last && <p className="text-sm">{f?.note || 'Model not trained yet'}</p>}
    </section>
  )
}
