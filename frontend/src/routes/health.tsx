import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AlertTriangle, Cpu, Leaf, TestTube } from 'lucide-react'
import { CropPicker } from '@/components/site/controls'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import { crops, type CropId } from '@/data/fixtures'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/health')({
  component: HealthPage,
})

const DEMO_SENSOR = {
  moisture: 22,
  temp: 31.4,
  humidity: 64,
  ph: 5.4,
  source: 'DEMO ESP32 Node',
}

function HealthPage() {
  const { t, lang } = useLang()
  const [crop, setCrop] = useState<CropId>('tomato')
  const [leafFile, setLeafFile] = useState<string>('')
  const [leafError, setLeafError] = useState('')
  const [confidence, setConfidence] = useState(0.84)
  const [leafLabel, setLeafLabel] = useState('Early Blight / Nutrient Stress')

  const [testDate, setTestDate] = useState('2023-06-15')
  const [nVal, setNVal] = useState(175)
  const [pVal, setPVal] = useState(24)
  const [kVal, setKVal] = useState(190)
  const [phVal, setPhVal] = useState(5.4)
  const [soilConfirmed, setSoilConfirmed] = useState(false)
  const [useIoT, setUseIoT] = useState(true)
  const [nowMs] = useState(() => Date.now())

  const handleLeafFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    setLeafError('')
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setLeafError(
        lang === 'te'
          ? 'JPG లేదా PNG ఫోటో మాత్రమే అప్‌లోడ్ చేయండి (PDF అనుమతించబడదు).'
          : 'Upload JPG or PNG image only (PDFs are rejected).',
      )
      setLeafFile('')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setLeafError(
        lang === 'te'
          ? 'ఫైల్ 5 MB కంటే తక్కువగా ఉండాలి.'
          : 'File must be under 5 MB.',
      )
      setLeafFile('')
      return
    }
    setLeafFile(file.name)
  }

  const uncertain = confidence < 0.7
  const parsedDate = testDate ? new Date(testDate) : null
  const isOldReport =
    parsedDate &&
    !Number.isNaN(parsedDate.getTime()) &&
    nowMs - parsedDate.getTime() > 730 * 24 * 60 * 60 * 1000

  const causes: { cause: string; evidence: string }[] = []
  const missing: string[] = []

  if (!uncertain && leafFile) {
    causes.push({
      cause:
        lang === 'te'
          ? `ఆకు స్క్రీనింగ్ సూచన: ${leafLabel}`
          : `Leaf screening indication: ${leafLabel}`,
      evidence:
        lang === 'te'
          ? `నమూనా మోడల్ విశ్వాసం ${Math.round(confidence * 100)}%`
          : `Model confidence ${Math.round(confidence * 100)}%`,
    })
  } else if (uncertain) {
    missing.push(
      lang === 'te'
        ? 'ఆకు ఫోటో స్పష్టంగా లేదు (< 70%); మళ్లీ తీయండి లేదా వ్యవసాయ అధికారిని సంప్రదించండి.'
        : 'Leaf photo confidence is below 70%; retake photo or contact an agriculture officer.',
    )
  } else {
    missing.push(
      lang === 'te'
        ? 'ఆకు ఫోటో ఇంకా అప్‌లోడ్ చేయలేదు.'
        : 'No leaf photo uploaded yet.',
    )
  }

  if (soilConfirmed) {
    if (nVal < 240) {
      causes.push({
        cause:
          lang === 'te'
            ? 'నత్రజని (Nitrogen) లోపం ఉండవచ్చు'
            : 'Possible Nitrogen (N) deficiency',
        evidence: `N = ${nVal} kg/ha (< 240 kg/ha reference)`,
      })
    }
    if (phVal < 5.5 || phVal > 7.5) {
      causes.push({
        cause:
          lang === 'te'
            ? 'నేల pH సమతుల్యంగా లేదు'
            : 'Unsuitable soil pH for nutrient uptake',
        evidence: `pH = ${phVal} (outside 5.5–7.5 reference)`,
      })
    }
  } else {
    missing.push(
      lang === 'te'
        ? 'మట్టి పరీక్ష విలువలు ఇంకా నిర్ధారించబడలేదు (నిర్ధారించే వరకు విశ్లేషణలో వాడబడవు).'
        : 'Soil values are not yet confirmed (ignored until confirmed).',
    )
  }

  if (useIoT) {
    if (DEMO_SENSOR.moisture < 25) {
      causes.push({
        cause:
          lang === 'te'
            ? 'నీటి ఒత్తిడి (తక్కువ తేమ) ఉండవచ్చు'
            : 'Possible water stress',
        evidence: `${DEMO_SENSOR.source}: moisture ${DEMO_SENSOR.moisture}% (< 25%)`,
      })
    }
  } else {
    missing.push(
      lang === 'te'
        ? 'లైవ్ IoT సెన్సార్ రీడింగ్‌లు కనెక్ట్ కాలేదు.'
        : 'Live IoT sensor readings not connected.',
    )
  }

  return (
    <main>
      <SampleNotice />
      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <h1 className="title-lg">
          {t({ en: 'Leaf, Soil & IoT Health Check', te: 'ఆకు, నేల మరియు IoT ఆరోగ్య పరీక్ష' })}
        </h1>
        <p className="mt-2 max-w-reading text-muted-foreground">
          {t({
            en: 'Preliminary screening only — never a confirmed laboratory diagnosis.',
            te: 'ఇది ప్రాథమిక స్క్రీనింగ్ మాత్రమే — ఖచ్చితమైన ల్యాబ్ నిర్ధారణ కాదు.',
          })}
        </p>

        <div className="mt-6">
          <CropPicker value={crop} onChange={setCrop} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-md border bg-card p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Leaf className="size-5 text-primary" />
              {t({ en: '1. Leaf Photo Screening', te: '1. ఆకు ఫోటో స్క్రీనింగ్' })}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t({
                en: 'Take photo in clear daylight, sharp focus, single leaf centered (JPG/PNG, max 5 MB).',
                te: 'పగటి వెలుతురులో స్పష్టంగా ఒక్క ఆకు ఫోటో తీయండి (JPG/PNG, గరిష్టంగా 5 MB).',
              })}
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleLeafFile}
                className="block w-full rounded-md border p-2 text-sm"
              />
              {leafFile && (
                <p className="text-sm font-medium text-primary">
                  {t({ en: 'Selected:', te: 'ఎంచుకున్నది:' })} {leafFile} ({t(crops[crop].name)})
                </p>
              )}
              {leafError && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {leafError}
                </p>
              )}
              <label className="block text-sm">
                <span className="font-medium">
                  {t({ en: 'Demo confidence threshold test:', te: 'డెమో నమ్మకం స్థాయి పరీక్ష:' })}{' '}
                  {Math.round(confidence * 100)}%
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={0.95}
                  step={0.05}
                  value={confidence}
                  onChange={(e) => setConfidence(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">
                  {t({ en: 'Demo leaf class:', te: 'డెమో ఆకు తరగతి:' })}
                </span>
                <select
                  value={leafLabel}
                  onChange={(e) => setLeafLabel(e.target.value)}
                  className="mt-1 block w-full rounded-md border bg-background p-2"
                >
                  <option value="Early Blight / Nutrient Stress">Early Blight / Nutrient Stress</option>
                  <option value="Leaf Spot">Leaf Spot</option>
                  <option value="Healthy">Healthy</option>
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-md border bg-card p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <TestTube className="size-5 text-primary" />
              {t({ en: '2. Soil Health Card Values', te: '2. సాయిల్ హెల్త్ కార్డ్ విలువలు' })}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t({
                en: 'OCR values are never used until you review and confirm them.',
                te: 'మీరు తనిఖీ చేసి నిర్ధారించే వరకు OCR విలువలు వాడబడవు.',
              })}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <label className="col-span-2">
                <span className="font-medium">{t({ en: 'Test date', te: 'పరీక్ష తేదీ' })}</span>
                <input
                  type="date"
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                  className="mt-1 block w-full rounded-md border bg-background p-2"
                />
              </label>
              {isOldReport && (
                <p role="alert" className="col-span-2 flex items-center gap-2 rounded-md bg-marigold/20 p-2 text-sm font-semibold text-brinjal">
                  <AlertTriangle className="size-4 shrink-0" />
                  {t({
                    en: 'Report is older than 2 years — re-test recommended.',
                    te: 'నివేదిక 2 సంవత్సరాల కంటే పాతది — మళ్లీ పరీక్ష చేయించండి.',
                  })}
                </p>
              )}
              <label>
                <span>N (kg/ha)</span>
                <input type="number" value={nVal} onChange={(e) => setNVal(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" />
              </label>
              <label>
                <span>P (kg/ha)</span>
                <input type="number" value={pVal} onChange={(e) => setPVal(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" />
              </label>
              <label>
                <span>K (kg/ha)</span>
                <input type="number" value={kVal} onChange={(e) => setKVal(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" />
              </label>
              <label>
                <span>pH</span>
                <input type="number" step="0.1" value={phVal} onChange={(e) => setPhVal(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" />
              </label>
              <label className="col-span-2 flex items-center gap-2 pt-2 font-medium">
                <input
                  type="checkbox"
                  checked={soilConfirmed}
                  onChange={(e) => setSoilConfirmed(e.target.checked)}
                />
                {t({
                  en: 'I confirm these soil values are accurate',
                  te: 'ఈ మట్టి విలువలు సరైనవని నేను నిర్ధారిస్తున్నాను',
                })}
              </label>
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-md border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Cpu className="size-5 text-primary" />
              {t({ en: '3. Combined Analysis & Optional ESP32 IoT', te: '3. సంయుక్త విశ్లేషణ & ఐచ్ఛిక IoT' })}
            </h2>
            <Button type="button" variant="outline" onClick={() => setUseIoT((v) => !v)}>
              {useIoT
                ? t({ en: 'Disable DEMO IoT', te: 'DEMO IoT ఆపండి' })
                : t({ en: 'Connect DEMO IoT', te: 'DEMO IoT కలపండి' })}
            </Button>
          </div>
          {useIoT && (
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="mr-2 inline-block rounded bg-marigold px-1.5 py-0.5 text-xs font-semibold text-brinjal">DEMO</span>
              Moisture: {DEMO_SENSOR.moisture}% · Air Temp: {DEMO_SENSOR.temp}°C · Humidity: {DEMO_SENSOR.humidity}% · pH: {DEMO_SENSOR.ph}
            </p>
          )}

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-semibold">
                {t({ en: 'Possible Causes & Evidence', te: 'సాధ్యమైన కారణాలు & ఆధారాలు' })}
              </h3>
              {causes.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  {t({ en: 'No confirmed causes flagged yet.', te: 'ఇంకా కారణాలు గుర్తించబడలేదు.' })}
                </p>
              ) : (
                <ul className="mt-2 space-y-2 text-sm">
                  {causes.map((c, idx) => (
                    <li key={idx} className="rounded-md border p-3">
                      <strong className="block">{c.cause}</strong>
                      <span className="text-muted-foreground">{c.evidence}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="font-semibold">
                {t({ en: 'Missing Data / Notices', te: 'తక్కువగా ఉన్న సమాచారం' })}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {missing.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
