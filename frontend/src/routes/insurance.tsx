import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ExternalLink, Mic, ShieldCheck } from 'lucide-react'
import { CropPicker, ListenButton } from '@/components/site/controls'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import { crops, type CropId } from '@/data/fixtures'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/insurance')({
  component: InsurancePage,
})

export function InsurancePage() {
  const { t, lang } = useLang()
  const [crop, setCrop] = useState<CropId>('paddy')
  const [season, setSeason] = useState('kharif')
  const [year, setYear] = useState(2026)
  const [surveyNumber, setSurveyNumber] = useState('')
  const [areaAcres, setAreaAcres] = useState('')
  const [village, setVillage] = useState('')
  const [sowingDate, setSowingDate] = useState('')
  const [voiceNote, setVoiceNote] = useState('')
  const [error, setError] = useState('')
  const [prepared, setPrepared] = useState(false)

  const handleListen = (setter: (v: string) => void) => {
    const w = window as unknown as {
      SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void }
      webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void }
    }
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!Rec) {
      setVoiceNote(
        lang === 'te'
          ? 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ లేదు; దయచేసి టైప్ చేయండి.'
          : 'Voice input is not supported in this browser; please type instead.',
      )
      return
    }
    const rec = new Rec()
    rec.lang = lang === 'te' ? 'te-IN' : 'en-IN'
    rec.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript
      if (txt) setter(txt)
    }
    rec.start()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!surveyNumber.trim() || !village.trim() || !sowingDate || !areaAcres || Number(areaAcres) <= 0) {
      setError(
        lang === 'te'
          ? 'దయచేసి సర్వే నంబర్, విస్తీర్ణం (ఎకరాలు > 0), గ్రామం మరియు విత్తన తేదీ నమోదు చేయండి.'
          : 'Please enter survey number, area (> 0 acres), village, and sowing date.',
      )
      return
    }
    setPrepared(true)
  }

  return (
    <main>
      <SampleNotice />
      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <h1 className="title-lg">
          {t({ en: 'PMFBY Crop Insurance Preparation', te: 'PMFBY పంట బీమా వివరాల తయారీ' })}
        </h1>
        <p className="mt-2 max-w-reading text-muted-foreground">
          {t({
            en: 'Aadhaar and bank details are never collected here. Prepare your summary, then submit on pmfby.gov.in.',
            te: 'ఆధార్ లేదా బ్యాంక్ వివరాలు ఇక్కడ సేకరించబడవు. వివరాలు సిద్ధం చేసి pmfby.gov.in లో సమర్పించండి.',
          })}
        </p>

        <div className="mt-6">
          <CropPicker value={crop} onChange={setCrop} />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 rounded-md border bg-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">{t({ en: 'Land & Sowing Details', te: 'భూమి మరియు విత్తన వివరాలు' })}</h2>
            <ListenButton
              text={
                lang === 'te'
                  ? 'దయచేసి మీ సర్వే నంబర్, విస్తీర్ణం, గ్రామం మరియు విత్తన తేదీ నమోదు చేయండి.'
                  : 'Please enter your survey number, cultivated area in acres, village, and sowing date.'
              }
            />
          </div>

          {voiceNote && <p role="status" className="text-sm text-muted-foreground">{voiceNote}</p>}

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <label>
              <span className="font-medium">{t({ en: 'Season', te: 'సీజన్' })}</span>
              <select value={season} onChange={(e) => setSeason(e.target.value)} className="mt-1 block w-full rounded-md border bg-background p-2">
                <option value="kharif">Kharif (2% cap)</option>
                <option value="rabi">Rabi (1.5% cap)</option>
                <option value="annual">Annual / Commercial (5% cap)</option>
              </select>
            </label>
            <label>
              <span className="font-medium">{t({ en: 'Year', te: 'సంవత్సరం' })}</span>
              <input type="number" min={2020} max={2100} value={year} onChange={(e) => setYear(Number(e.target.value))} className="mt-1 block w-full rounded-md border p-2" />
            </label>
            <label>
              <span className="font-medium">{t({ en: 'Survey Number', te: 'సర్వే నంబర్' })}</span>
              <div className="mt-1 flex gap-2">
                <input type="text" value={surveyNumber} onChange={(e) => setSurveyNumber(e.target.value)} className="block w-full rounded-md border p-2" placeholder="124/A" />
                <Button type="button" variant="outline" onClick={() => handleListen(setSurveyNumber)} aria-label="Speak survey number">
                  <Mic className="size-4" />
                </Button>
              </div>
            </label>
            <label>
              <span className="font-medium">{t({ en: 'Area (acres)', te: 'విస్తీర్ణం (ఎకరాలు)' })}</span>
              <input type="number" step="any" min={0.01} value={areaAcres} onChange={(e) => setAreaAcres(e.target.value)} className="mt-1 block w-full rounded-md border p-2" placeholder="2.5" />
            </label>
            <label>
              <span className="font-medium">{t({ en: 'Village', te: 'గ్రామం' })}</span>
              <div className="mt-1 flex gap-2">
                <input type="text" value={village} onChange={(e) => setVillage(e.target.value)} className="block w-full rounded-md border p-2" placeholder="Tenali" />
                <Button type="button" variant="outline" onClick={() => handleListen(setVillage)} aria-label="Speak village">
                  <Mic className="size-4" />
                </Button>
              </div>
            </label>
            <label>
              <span className="font-medium">{t({ en: 'Sowing Date', te: 'విత్తన తేదీ' })}</span>
              <input type="date" value={sowingDate} onChange={(e) => setSowingDate(e.target.value)} className="mt-1 block w-full rounded-md border p-2" />
            </label>
          </div>

          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

          <Button type="submit" className="bg-marigold font-semibold text-brinjal hover:bg-marigold/90">
            {t({ en: 'Prepare Insurance Summary', te: 'బీమా సారాంశం సిద్ధం చేయండి' })}
          </Button>
        </form>

        {prepared && (
          <section className="mt-6 rounded-md border-2 border-marigold bg-card p-6" aria-live="polite">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <ShieldCheck className="size-5 text-primary" />
              {t({ en: 'Prepared Summary', te: 'సిద్ధం చేసిన సారాంశం' })}
            </h2>
            <p role="status" className="mt-2 font-bold text-destructive">
              {t({
                en: 'Your details are prepared. The application is not yet submitted.',
                te: 'మీ వివరాలు సిద్ధంగా ఉన్నాయి. దరఖాస్తు ఇంకా సమర్పించబడలేదు.',
              })}
            </p>
            <p className="mt-3 text-sm">
              {t(crops[crop].name)} ({season} {year}) · Survey: {surveyNumber} · {areaAcres} acres · {village} · Sowing: {sowingDate}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {t({
                en: 'PMFBY farmer premium share is generally capped at 2% (Kharif), 1.5% (Rabi), and 5% (Annual commercial/horticultural). Verify notified crops and deadlines on pmfby.gov.in.',
                te: 'PMFBY కింద రైతు ప్రీమియం వాటా సాధారణంగా ఖరీఫ్ 2%, రబీ 1.5%, వాణిజ్య/ఉద్యాన పంటలకు 5% వరకు ఉంటుంది. చివరి తేదీలు pmfby.gov.in లో చూడండి.',
              })}
            </p>
            <Button asChild className="mt-4">
              <a href="https://pmfby.gov.in" target="_blank" rel="noopener noreferrer">
                {t({ en: 'Proceed to Official PMFBY Portal', te: 'అధికారిక PMFBY పోర్టల్‌కు వెళ్ళండి' })}
                <ExternalLink className="size-4" />
              </a>
            </Button>
          </section>
        )}
      </div>
    </main>
  )
}
