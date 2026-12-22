import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { BrainCircuit, Cpu, GitFork, Play, ShieldAlert, Sprout, TrendingUp } from 'lucide-react'
import { CropPicker } from '@/components/site/controls'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import { crops, type CropId } from '@/data/fixtures'
import { API_BASE } from '@/lib/auth'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/ai-agents')({
  component: AiAgentsPage,
})

const KPI_CARDS = [
  { label: 'Active AI Agents', value: '5', sub: 'Multi-Agent Orchestrator', color: 'bg-emerald-600' },
  { label: 'Vision DL Models', value: 'YOLOv8 + MobileNetV3', sub: '224×224 + 640×640 Lesion', color: 'bg-amber-600' },
  { label: 'Forecasting Models', value: 'RF + Quantile GB', sub: '7-Day Uncertainty Band', color: 'bg-teal-600' },
  { label: 'Anomaly Detector', value: 'Isolation Forest', sub: 'Price & Arrival Shock', color: 'bg-pink-600' },
]

const AGENT_CARDS = [
  {
    id: 'price_forecast_agent',
    icon: TrendingUp,
    title: { en: '1. Price Forecast Agent', te: '1. ధర అంచనా ఏజెంట్' },
    models: 'Naive Baseline · Random Forest · Gradient Boosting Quantile (Q10/Q50/Q90)',
    desc: {
      en: 'Generates 7-day mandi price bands with walk-forward MAE/RMSE evaluation.',
      te: '7 రోజుల మండి ధర పరిధిని MAE/RMSE మెట్రిక్స్‌తో అంచనా వేస్తుంది.',
    },
  },
  {
    id: 'shock_explainer_agent',
    icon: ShieldAlert,
    title: { en: '2. Shock & Feature-Attribution Agent', te: '2. ఆకస్మిక ధర మార్పు ఏజెంట్' },
    models: 'Isolation Forest (contamination=0.1) + Arrival/Price Delta Explainer',
    desc: {
      en: 'Detects sudden price shocks and explains drivers in plain Telugu & English.',
      te: 'ఆకస్మిక ధర మార్పులను గుర్తించి తెలుగు/ఇంగ్లీషులో కారణాలు వివరిస్తుంది.',
    },
  },
  {
    id: 'leaf_screening_agent',
    icon: Sprout,
    title: { en: '3. Leaf Disease Screening Agent', te: '3. ఆకు వ్యాధి స్క్రీనింగ్ ఏజెంట్' },
    models: 'YOLOv8n Lesion Detector · MobileNetV3-Large (224×224) · EfficientNetB0',
    desc: {
      en: 'Detects leaf spot regions with YOLOv8 bounding boxes and classifies via MobileNetV3.',
      te: 'YOLOv8 మరియు MobileNetV3 ద్వారా ఆకు వ్యాధులను గుర్తిస్తుంది.',
    },
  },
  {
    id: 'soil_iot_agent',
    icon: Cpu,
    title: { en: '4. Soil & IoT Diagnostic Agent', te: '4. నేల & IoT నిర్ధారణ ఏజెంట్' },
    models: 'Reviewed CropRule Engine · ESP32 15-Min Telemetry Aggregator',
    desc: {
      en: 'Correlates leaf symptoms with Soil Health Card values and ESP32 sensor readings.',
      te: 'భూసార పరీక్ష మరియు ESP32 సెన్సార్ విలువలను కలిపి కారణాలను సూచిస్తుంది.',
    },
  },
  {
    id: 'decision_match_agent',
    icon: BrainCircuit,
    title: { en: '5. Direct Buyer Match & Store-or-Sell Agent', te: '5. కొనుగోలుదారు & నిల్వ నిర్ణయ ఏజెంట్' },
    models: '0.4 Price + 0.3 Distance + 0.2 Fit + 0.1 History · Spoilage-Adjusted Gain',
    desc: {
      en: 'Ranks verified industry buyers and compares selling today vs cold storage.',
      te: 'ధృవీకరించిన కొనుగోలుదారులను ర్యాంక్ చేసి నిల్వ vs అమ్మకం లాభాన్ని పోలుస్తుంది.',
    },
  },
]

type AgentOutput = {
  orchestrator: string
  source: 'live-ai' | 'demo-fallback'
  results: Array<Record<string, unknown>>
}

function AiAgentsPage() {
  const { t } = useLang()
  const [crop, setCrop] = useState<CropId>('chilli')
  const [loading, setLoading] = useState(false)
  const [output, setOutput] = useState<AgentOutput | null>(null)

  const runPipeline = async () => {
    setLoading(true)
    const selected = crops[crop]
    const market = selected.markets[0]
    const prices = market.history.map((h) => h.price)
    const arrivals = market.history.map((h) => h.arrivals)

    try {
      const res = await fetch(`${API_BASE}/ai/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop,
          market: market.name.en,
          prices,
          arrivals,
          qty: 20,
          soil_ph: 6.4,
          moisture: 38,
        }),
      })
      if (!res.ok) throw new Error('AI service offline')
      const data = (await res.json()) as { orchestrator: string; results: Array<Record<string, unknown>> }
      setOutput({ orchestrator: data.orchestrator, source: 'live-ai', results: data.results })
    } catch {
      const last = prices[prices.length - 1]
      const mid = market.forecast[6].mid
      setOutput({
        orchestrator: 'AgriMarket Multi-Agent Intelligence v1.0 (DEMO Offline Fallback)',
        source: 'demo-fallback',
        results: [
          { agent: 'price_forecast_agent', status: 'demo', today_price: last, forecast_7d_mid: mid },
          { agent: 'shock_explainer_agent', shock: false, reason: 'Start backend (5000) & ai (8000) for live IsolationForest run' },
          { agent: 'soil_iot_agent', findings: [], missing_data: ['leaf_image'], confirmed: false },
          { agent: 'decision_match_agent', recommendation: mid > last ? 'store_7d' : 'sell_now_or_direct_buyer' },
        ],
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <SampleNotice />
      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="rounded-md bg-brinjal p-6 text-white shadow-sm">
          <span className="inline-block rounded bg-marigold px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-brinjal">
            Final Year Project · Multi-Agent AI & Deep Learning Core
          </span>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            AgriMarket Intelligence AI: AI-Powered Crop Price Prediction, Direct Selling and Crop Health Support for Smart Farming
          </h1>
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KPI_CARDS.map((k) => (
            <div key={k.label} className={`rounded-md p-4 text-white shadow-sm ${k.color}`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/85">{k.label}</p>
              <p className="mt-1 text-xl font-bold">{k.value}</p>
              <p className="mt-1 text-xs text-white/85">{k.sub}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-md border bg-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <GitFork className="size-5 text-primary" />
            {t({ en: 'Multi-Agent AI & Deep Learning Architecture Tree', te: 'AI ఏజెంట్ & డీప్ లెర్నింగ్ నిర్మాణం' })}
          </h2>
          <div className="mt-4 flex flex-col items-center">
            <div className="rounded-md bg-brinjal px-5 py-2.5 text-center text-sm font-bold text-white shadow">
              AgriMarket AI Orchestrator (FastAPI + Express Gateway)
            </div>
            <div className="h-6 w-0.5 bg-border" />
            <div className="grid w-full gap-3 border-t-2 border-border pt-4 md:grid-cols-5">
              {AGENT_CARDS.map((card) => {
                const Icon = card.icon
                return (
                  <div key={card.id} className="rounded-md border bg-secondary/30 p-3 text-center">
                    <Icon className="mx-auto size-5 text-primary" />
                    <p className="mt-1.5 text-xs font-bold">{t(card.title)}</p>
                    <p className="mt-1 text-[11px] font-mono text-muted-foreground">{card.models}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-md border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{t({ en: 'Interactive AI Agent Orchestrator', te: 'లైవ్ AI ఏజెంట్ పైప్‌లైన్' })}</h2>
              <p className="text-sm text-muted-foreground">
                {t({ en: 'Select a crop and run all AI agents via Express → FastAPI.', te: 'పంటను ఎంచుకుని AI ఏజెంట్లను నడపండి.' })}
              </p>
            </div>
            <Button type="button" onClick={runPipeline} disabled={loading} className="bg-marigold font-semibold text-brinjal hover:bg-marigold/90">
              <Play className="size-4" />
              {loading ? 'Running AI Agents...' : t({ en: 'Run AI Intelligence Pipeline', te: 'AI ఏజెంట్లను నడపండి' })}
            </Button>
          </div>

          <div className="mt-4">
            <CropPicker value={crop} onChange={setCrop} />
          </div>

          {output && (
            <div className="mt-6 space-y-3 rounded-md border bg-secondary/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span>{output.orchestrator}</span>
                <span className="rounded bg-card px-2 py-0.5 uppercase">{output.source}</span>
              </div>
              <pre className="overflow-x-auto rounded bg-card p-3 text-xs">
                {JSON.stringify(output.results, null, 2)}
              </pre>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
