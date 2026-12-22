import { useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Building2, CheckCircle2, Clock } from 'lucide-react'
import { SampleNotice } from '@/components/site/shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/i18n'

export const Route = createFileRoute('/buyer')({
  component: BuyerPortalPage,
})

function BuyerPortalPage() {
  const { t } = useLang()
  const { user, apiFetch } = useAuth()
  const [company, setCompany] = useState('')
  const [licenceRef, setLicenceRef] = useState('')
  const [cropsWanted, setCropsWanted] = useState('chilli, turmeric')
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [reqCrop, setReqCrop] = useState('chilli')
  const [reqQty, setReqQty] = useState('50')
  const [reqPrice, setReqPrice] = useState('16500')
  const [validTill, setValidTill] = useState('2027-06-30')

  const submitProfile = async (e: FormEvent) => {
    e.preventDefault()
    setStatusMsg(null)
    try {
      await apiFetch('/buyers', {
        method: 'POST',
        body: JSON.stringify({
          company,
          licenceRef,
          cropsWanted: cropsWanted.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      })
      setStatusMsg(t({ en: 'Profile submitted for admin verification.', te: 'అడ్మిన్ ధృవీకరణ కోసం ప్రొఫైల్ సమర్పించబడింది.' }))
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to submit')
    }
  }

  const submitRequirement = async (e: FormEvent) => {
    e.preventDefault()
    setStatusMsg(null)
    try {
      await apiFetch('/requirements', {
        method: 'POST',
        body: JSON.stringify({
          crop: reqCrop,
          quantity: Number(reqQty),
          price: Number(reqPrice),
          validTill,
        }),
      })
      setStatusMsg(t({ en: 'Requirement posted.', te: 'అవసరం పోస్ట్ చేయబడింది.' }))
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Verification required before posting')
    }
  }

  return (
    <main>
      <SampleNotice />
      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <h1 className="title-lg flex items-center gap-2">
          <Building2 className="size-7 text-primary" />
          {t({ en: 'Industry Buyer Portal', te: 'కొనుగోలుదారు పోర్టల్' })}
        </h1>
        <p className="mt-2 max-w-reading text-muted-foreground">
          {t({
            en: 'Submit your company profile for admin verification, post crop requirements, and send offers to farmers (farmer phone stays hidden until accepted).',
            te: 'అడ్మిన్ ధృవీకరణ కోసం కంపెనీ వివరాలు సమర్పించండి, పంట అవసరాలను పోస్ట్ చేయండి.',
          })}
        </p>

        {!user && (
          <div className="mt-4 rounded-md border bg-secondary p-4 text-sm">
            {t({
              en: 'Sign in as a Buyer to connect to the live backend API, or explore the form structure below.',
              te: 'లైవ్ API తో కనెక్ట్ అవ్వడానికి Buyer గా లాగిన్ అవ్వండి.',
            })}
          </div>
        )}

        {statusMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-md border bg-card p-3 text-sm font-medium">
            <CheckCircle2 className="size-4 text-primary" />
            {statusMsg}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form onSubmit={submitProfile} className="space-y-4 rounded-md border bg-card p-6">
            <h2 className="flex items-center justify-between text-lg font-bold">
              <span>{t({ en: '1. Company Verification Profile', te: '1. కంపెనీ ధృవీకరణ ప్రొఫైల్' })}</span>
              <span className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs font-medium">
                <Clock className="size-3" /> Pending / Verified by Admin
              </span>
            </h2>
            <div>
              <Label htmlFor="b-company">{t({ en: 'Company Name', te: 'కంపెనీ పేరు' })}</Label>
              <Input id="b-company" value={company} onChange={(e) => setCompany(e.target.value)} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="b-licence">{t({ en: 'Trade / APMC Licence Ref', te: 'లైసెన్స్ నంబర్' })}</Label>
              <Input id="b-licence" value={licenceRef} onChange={(e) => setLicenceRef(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="b-crops">{t({ en: 'Crops Wanted (comma separated)', te: 'కావలసిన పంటలు' })}</Label>
              <Input id="b-crops" value={cropsWanted} onChange={(e) => setCropsWanted(e.target.value)} required className="mt-1" />
            </div>
            <Button type="submit">{t({ en: 'Submit for Verification', te: 'ధృవీకరణకు పంపండి' })}</Button>
          </form>

          <form onSubmit={submitRequirement} className="space-y-4 rounded-md border bg-card p-6">
            <h2 className="text-lg font-bold">{t({ en: '2. Post Crop Requirement', te: '2. పంట అవసరం పోస్ట్ చేయండి' })}</h2>
            <div>
              <Label htmlFor="r-crop">{t({ en: 'Crop', te: 'పంట' })}</Label>
              <Input id="r-crop" value={reqCrop} onChange={(e) => setReqCrop(e.target.value)} required className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="r-qty">{t({ en: 'Quantity (Quintals)', te: 'పరిమాణం (క్వింటాళ్ళు)' })}</Label>
                <Input id="r-qty" type="number" min={1} value={reqQty} onChange={(e) => setReqQty(e.target.value)} required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="r-price">{t({ en: 'Offer Price (₹/q)', te: 'ధర (₹/క్వింటాల్)' })}</Label>
                <Input id="r-price" type="number" min={1} value={reqPrice} onChange={(e) => setReqPrice(e.target.value)} required className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="r-date">{t({ en: 'Valid Till', te: 'చివరి తేదీ' })}</Label>
              <Input id="r-date" type="date" value={validTill} onChange={(e) => setValidTill(e.target.value)} required className="mt-1" />
            </div>
            <Button type="submit">{t({ en: 'Post Requirement', te: 'పోస్ట్ చేయండి' })}</Button>
          </form>
        </div>
      </div>
    </main>
  )
}
