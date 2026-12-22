import { useEffect, useState } from 'react'
import { Square, Volume2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { CROP_IDS, crops, type CropId } from '@/data/fixtures'
import { useLang } from '@/lib/i18n'
import { speak, stopSpeaking } from '@/lib/speech'
import { s } from '@/lib/strings'
import { cn } from '@/lib/utils'

/** One photo holds all five crops side by side; this frames a single column. */
export function cropPhoto(id: CropId, width = 1344): React.CSSProperties {
  const zoom = 5.2
  const centre = ((CROP_IDS.indexOf(id) + 0.5) / 5) * zoom
  const imgSrc = import.meta.env.DEV
    ? '/img/crops.jpg'
    : `/.netlify/images?url=/img/crops.jpg&w=${width}&fm=webp`
  return {
    backgroundImage: `url("${imgSrc}")`,
    backgroundSize: `${zoom * 100}% auto`,
    backgroundPosition: `${((centre - 0.5) / (zoom - 1)) * 100}% 40%`,
  }
}

export function CropPicker({
  value,
  onChange,
}: {
  value: CropId
  onChange: (crop: CropId) => void
}) {
  const { t } = useLang()
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium">{t(s.crop)}</legend>
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {CROP_IDS.map((id) => (
          <label
            key={id}
            className={cn(
              'cursor-pointer rounded-md border-2 bg-card p-1 text-center text-xs leading-tight has-focus-visible:ring-[3px] has-focus-visible:ring-ring/40 sm:text-sm',
              value === id
                ? 'border-primary font-semibold'
                : 'border-transparent hover:border-border',
            )}
          >
            <input
              type="radio"
              name="crop"
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            <span
              aria-hidden
              className="block h-12 rounded-sm bg-muted sm:h-14"
              style={cropPhoto(id, 828)}
            />
            <span className="block py-1.5">{t(crops[id].name)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  error,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        className="field"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export function parseQuantity(text: string) {
  const value = Number(text)
  return text.trim() !== '' && value >= 1 && value <= 5000 ? value : null
}

/** Speaks the advice in the chosen language. Stops when the advice changes. */
export function ListenButton({ text }: { text: string }) {
  const { lang, t } = useLang()
  const [spoken, setSpoken] = useState<string | null>(null)
  const speaking = spoken === text

  useEffect(() => stopSpeaking, [text])

  return (
    <Button
      type="button"
      variant="secondary"
      className="h-12 px-5 text-base has-[>svg]:px-5"
      onClick={() => {
        if (speaking) {
          stopSpeaking()
          setSpoken(null)
          return
        }
        if (speak(text, lang, () => setSpoken(null))) setSpoken(text)
        else toast.error(t(s.noVoice))
      }}
    >
      {speaking ? <Square aria-hidden /> : <Volume2 aria-hidden />}
      {t(speaking ? s.stop : s.listen)}
    </Button>
  )
}
