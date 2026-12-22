import type { Lang } from './i18n'

const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export const rupees = (value: number) =>
  `${Math.round(value) < 0 ? '−' : ''}₹${number.format(Math.abs(Math.round(value)))}`

export const signedRupees = (value: number) =>
  Math.round(value) > 0 ? `+${rupees(value)}` : rupees(value)

export const count = (value: number) => number.format(value)

export const signedPct = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}%`

// Written out by hand so the server and every phone show identical text.
const MONTHS: Record<Lang, string[]> = {
  en: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
  te: 'జన ఫిబ్ర మార్చి ఏప్రి మే జూన్ జులై ఆగ సెప్టెం అక్టో నవం డిసెం'.split(
    ' ',
  ),
}
const WEEKDAYS: Record<Lang, string[]> = {
  en: 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),
  te: 'ఆదివారం సోమవారం మంగళవారం బుధవారం గురువారం శుక్రవారం శనివారం'.split(' '),
}

export function shortDate(iso: string, lang: Lang) {
  const date = new Date(`${iso}T00:00:00Z`)
  return `${date.getUTCDate()} ${MONTHS[lang][date.getUTCMonth()]}`
}

export const longDate = (iso: string, lang: Lang) =>
  `${shortDate(iso, lang)} ${iso.slice(0, 4)}`

export const weekday = (iso: string, lang: Lang) =>
  WEEKDAYS[lang][new Date(`${iso}T00:00:00Z`).getUTCDay()]
