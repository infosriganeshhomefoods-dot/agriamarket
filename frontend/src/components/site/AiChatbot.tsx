import { useRef, useState, type FormEvent } from 'react'
import { Bot, MessageSquare, Mic, Send, Volume2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { API_BASE } from '@/lib/auth'
import { speak } from '@/lib/speech'

type ChatLang = 'te' | 'en' | 'hi'

type ChatMessage = {
  id: number
  sender: 'user' | 'bot'
  text: string
}

const QUICK_PROMPTS: Record<ChatLang, string[]> = {
  te: ['మిర్చి ధర అంచనా', 'ఆకు వ్యాధి తనిఖీ (YOLOv8)', 'నిల్వ లేదా అమ్మకం?', 'PMFBY బీమా'],
  en: ['Chilli Price Forecast', 'YOLOv8 Leaf Check', 'Store or Sell?', 'PMFBY Insurance'],
  hi: ['मिर्च भाव पूर्वानुमान', 'पत्ती रोग जांच (YOLOv8)', 'स्टोर या बेचें?', 'PMFBY बीमा'],
}

const OFFLINE_FALLBACK: Record<ChatLang, string> = {
  te: 'ధర అంచనా (/market), Power BI & ML (/analytics), YOLOv8/MobileNetV3 పంట ఆరోగ్యం (/health), నిల్వ (/storage), లేదా బీమా (/insurance) పేజీలను చూడండి. (Demo offline mode)',
  en: 'Explore 7-day forecasts (/market), Data Science & Power BI (/analytics), YOLOv8/MobileNetV3 leaf check (/health), storage (/storage), or PMFBY insurance (/insurance). (Demo offline mode)',
  hi: '7-दिन का पूर्वानुमान (/market), Power BI (/analytics), YOLOv8 फसल स्वास्थ्य (/health), या PMFBY बीमा (/insurance) देखें। (Demo offline mode)',
}

export function AiChatbot() {
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState<ChatLang>('te')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const nextIdRef = useRef(2)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'నమస్కారం! నేను AgriMarket AI సహాయకుడిని. తెలుగు, English, లేదా हिन्दी లో అడగండి.',
    },
  ])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const userMsg: ChatMessage = { id: nextIdRef.current++, sender: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, lang }),
      })
      if (!res.ok) throw new Error('Offline')
      const data = (await res.json()) as { reply: string }
      setMessages((prev) => [...prev, { id: nextIdRef.current++, sender: 'bot', text: data.reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: nextIdRef.current++, sender: 'bot', text: OFFLINE_FALLBACK[lang] },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendMessage(input)
  }

  const startVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => { lang: string; onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void; start: () => void }
      webkitSpeechRecognition?: new () => { lang: string; onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void; start: () => void }
    }
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!Rec) return
    const rec = new Rec()
    rec.lang = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript
      if (transcript) setInput(transcript)
    }
    rec.start()
  }

  return (
    <div className="fixed right-4 bottom-4 z-50">
      {!open ? (
        <Button
          type="button"
          onClick={() => setOpen(true)}
          className="h-12 rounded-full bg-brinjal px-4 text-white shadow-lg hover:bg-brinjal/90"
        >
          <MessageSquare className="size-5 text-marigold" />
          <span className="font-semibold">AI Assistant</span>
        </Button>
      ) : (
        <div className="flex h-[28rem] w-[22rem] max-w-[92vw] flex-col overflow-hidden rounded-lg border bg-card shadow-xl">
          <div className="flex items-center justify-between bg-brinjal px-3 py-2.5 text-white">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Bot className="size-4 text-marigold" />
              <span>AgriMarket AI Chat</span>
            </div>
            <div className="flex items-center gap-1">
              {(['te', 'en', 'hi'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                    lang === l ? 'bg-marigold text-brinjal' : 'bg-white/10 text-white'
                  }`}
                >
                  {l === 'te' ? 'తెలుగు' : l === 'hi' ? 'हिन्दी' : 'EN'}
                </button>
              ))}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="ml-1 p-1">
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-md p-2.5 ${
                  m.sender === 'user' ? 'ml-8 bg-primary text-primary-foreground' : 'mr-6 bg-secondary text-foreground'
                }`}
              >
                <p>{m.text}</p>
                {m.sender === 'bot' && (
                  <button
                    type="button"
                    onClick={() => speak(m.text, lang === 'te' ? 'te' : 'en', () => {})}
                    className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-primary underline"
                  >
                    <Volume2 className="size-3" /> Listen
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1 border-t bg-secondary/30 px-2 py-1.5">
            {QUICK_PROMPTS[lang].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendMessage(q)}
                className="rounded border bg-card px-2 py-0.5 text-[11px] hover:bg-secondary"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-1.5 border-t p-2">
            <Button type="button" variant="outline" size="icon" onClick={startVoice} title="Voice input">
              <Mic className="size-4" />
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'te' ? 'ప్రశ్న అడగండి...' : lang === 'hi' ? 'सवाल पूछें...' : 'Ask AgriMarket AI...'}
              className="h-9 text-xs"
            />
            <Button type="submit" size="icon" disabled={loading}>
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}
