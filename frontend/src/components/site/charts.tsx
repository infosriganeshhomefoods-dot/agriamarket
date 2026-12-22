import { useCallback, useState } from 'react'
import type { Market } from '@/data/fixtures'
import { count, rupees, shortDate, signedRupees } from '@/lib/format'
import { useLang } from '@/lib/i18n'
import { s } from '@/lib/strings'

const LEFT = 58
const RIGHT = 14

/** Draws at real pixel size, so labels stay readable on a phone. */
function useWidth() {
  const [width, setWidth] = useState(680)
  const ref = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(260, Math.round(entry.contentRect.width))),
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

function niceTicks(min: number, max: number) {
  const rough = (max - min) / 4 || 1
  const power = Math.pow(10, Math.floor(Math.log10(rough)))
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * power).find((n) => n >= rough) ?? rough
  const ticks: number[] = []
  for (let v = Math.floor(min / step) * step; v < max + step; v += step)
    ticks.push(Math.round(v))
  return ticks
}

/** Pointer and arrow keys both move the same reading position. */
function useReading(length: number, start: number) {
  const [index, setIndex] = useState<number | null>(null)
  const move = (step: number) =>
    setIndex((i) => Math.min(length - 1, Math.max(0, (i ?? start) + step)))
  return {
    index: index === null ? null : Math.min(index, length - 1),
    setIndex,
    handlers: {
      tabIndex: 0,
      onFocus: () => setIndex((i) => i ?? start),
      onBlur: () => setIndex(null),
      onPointerLeave: () => setIndex(null),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      },
    },
  }
}

function Tooltip({
  x,
  width,
  children,
}: {
  x: number
  width: number
  children: React.ReactNode
}) {
  const flip = x > width / 2
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-1 rounded-md border bg-popover px-3 py-2 text-sm shadow-md"
      style={flip ? { right: width - x + 10 } : { left: x + 10 }}
    >
      {children}
    </div>
  )
}

const line = (points: [number, number][]) =>
  points
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('')

export function PriceChart({ market }: { market: Market }) {
  const { lang, t } = useLang()
  const { ref, width } = useWidth()
  const { history, forecast } = market
  const total = history.length + forecast.length
  const todayIndex = history.length - 1
  const { index, setIndex, handlers } = useReading(total, todayIndex)

  const height = 320
  const top = 26
  const bottom = 30
  const ticks = niceTicks(
    Math.min(...history.map((d) => d.price), ...forecast.map((d) => d.low)),
    Math.max(...history.map((d) => d.price), ...forecast.map((d) => d.high)),
  )
  const min = ticks[0]
  const max = ticks[ticks.length - 1]
  const x = (i: number) => LEFT + (i / (total - 1)) * (width - LEFT - RIGHT)
  const y = (v: number) =>
    top + (1 - (v - min) / (max - min)) * (height - top - bottom)

  const today = history[todayIndex]
  const start: [number, number] = [x(todayIndex), y(today.price)]
  const at = (i: number) => x(todayIndex + 1 + i)
  const band =
    line([
      start,
      ...forecast.map((d, i): [number, number] => [at(i), y(d.high)]),
    ]) +
    [...forecast]
      .map((d, i) => `L${at(i).toFixed(1)} ${y(d.low).toFixed(1)}`)
      .reverse()
      .join('') +
    'Z'

  const past = index !== null && index <= todayIndex ? history[index] : null
  const next =
    index !== null && index > todayIndex
      ? forecast[index - todayIndex - 1]
      : null
  const last = forecast[forecast.length - 1]
  const dateLabels = width < 480 ? [0, 15] : [0, 7, 14, 21]

  return (
    <figure>
      <figcaption>
        <h2 className="title-md">{t(s.priceChart)}</h2>
        <p className="text-sm text-muted-foreground">{t(s.priceChartHint)}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-0.5 w-5 bg-chart-1" />
            {t(s.pastPrice)}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-0.5 w-5 bg-chart-2" />
            {t(s.forecast)}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-5 rounded-xs bg-chart-2/20" />
            {t(s.range)}
          </li>
        </ul>
      </figcaption>
      <div ref={ref} className="relative mt-2">
        <svg
          width={width}
          height={height}
          role="group"
          aria-label={`${t(s.priceChart)}. ${t(s.chartKeys)}`}
          className="block max-w-full touch-pan-y rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          {...handlers}
          onPointerMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            const share =
              (event.clientX - box.left - LEFT) / (width - LEFT - RIGHT)
            setIndex(
              Math.min(total - 1, Math.max(0, Math.round(share * (total - 1)))),
            )
          }}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={LEFT}
                x2={width - RIGHT}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-border"
              />
              <text
                x={LEFT - 8}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-muted-foreground text-[0.75rem]"
              >
                {count(tick)}
              </text>
            </g>
          ))}
          {dateLabels.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={height - 8}
              textAnchor={i ? 'middle' : 'start'}
              className="fill-muted-foreground text-[0.75rem]"
            >
              {shortDate(history[i].date, lang)}
            </text>
          ))}
          <text
            x={width - RIGHT}
            y={height - 8}
            textAnchor="end"
            className="fill-muted-foreground text-[0.75rem]"
          >
            {shortDate(last.date, lang)}
          </text>
          <line
            x1={start[0]}
            x2={start[0]}
            y1={top - 6}
            y2={height - bottom}
            className="stroke-input"
          />
          <text
            x={start[0]}
            y={14}
            textAnchor="middle"
            className="fill-foreground text-[0.75rem] font-semibold"
          >
            {t(s.today)}
          </text>
          <path d={band} className="fill-chart-2/20" />
          <path
            d={line(history.map((d, i) => [x(i), y(d.price)]))}
            className="fill-none stroke-chart-1"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path
            d={line([
              start,
              ...forecast.map((d, i): [number, number] => [at(i), y(d.mid)]),
            ])}
            className="fill-none stroke-chart-2"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <circle
            cx={start[0]}
            cy={start[1]}
            r={5}
            className="fill-chart-1 stroke-card"
            strokeWidth={2}
          />
          <circle
            cx={at(6)}
            cy={y(last.mid)}
            r={5}
            className="fill-chart-2 stroke-card"
            strokeWidth={2}
          />
          {index !== null && (
            <g>
              <line
                x1={x(index)}
                x2={x(index)}
                y1={top}
                y2={height - bottom}
                className="stroke-foreground/50"
              />
              <circle
                cx={x(index)}
                cy={y(past ? past.price : (next?.mid ?? today.price))}
                r={5}
                className={
                  past ? 'fill-chart-1 stroke-card' : 'fill-chart-2 stroke-card'
                }
                strokeWidth={2}
              />
            </g>
          )}
        </svg>
        {index !== null && (past || next) && (
          <Tooltip x={x(index)} width={width}>
            <strong className="block text-base">
              {rupees(past ? past.price : next!.mid)}
            </strong>
            {next && (
              <span className="block">
                {rupees(next.low)} – {rupees(next.high)}
              </span>
            )}
            <span className="text-muted-foreground">
              {shortDate((past ?? next)!.date, lang)},{' '}
              {t(past ? s.pastPrice : s.forecast)}
            </span>
          </Tooltip>
        )}
      </div>
    </figure>
  )
}

export function ArrivalsChart({ market }: { market: Market }) {
  const { lang, t } = useLang()
  const { ref, width } = useWidth()
  const days = market.history.slice(-14)
  const { index, setIndex, handlers } = useReading(days.length, days.length - 1)

  const height = 220
  const top = 24
  const bottom = 28
  const usual = market.normalArrivals
  const ticks = niceTicks(0, Math.max(usual, ...days.map((d) => d.arrivals)))
  const max = ticks[ticks.length - 1]
  const y = (v: number) => top + (1 - v / max) * (height - top - bottom)
  const slot = (width - LEFT - RIGHT) / days.length
  const bar = Math.min(24, slot - 3)
  const x = (i: number) => LEFT + slot * i + (slot - bar) / 2

  return (
    <figure>
      <figcaption>
        <h2 className="title-md">{t(s.arrivalsTitle)}</h2>
        <p className="text-sm text-muted-foreground">{t(s.arrivalsHint)}</p>
      </figcaption>
      <div ref={ref} className="relative mt-2">
        <svg
          width={width}
          height={height}
          role="group"
          aria-label={`${t(s.arrivalsTitle)}. ${t(s.usual)} ${count(usual)}. ${t(s.chartKeys)}`}
          className="block max-w-full touch-pan-y rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          {...handlers}
          onPointerMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            const i = Math.floor((event.clientX - box.left - LEFT) / slot)
            setIndex(i >= 0 && i < days.length ? i : null)
          }}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={LEFT}
                x2={width - RIGHT}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-border"
              />
              <text
                x={LEFT - 8}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-muted-foreground text-[0.75rem]"
              >
                {count(tick)}
              </text>
            </g>
          ))}
          {days.map((d, i) => {
            const barTop = y(d.arrivals)
            const base = height - bottom
            const r = Math.min(4, bar / 2)
            return (
              <path
                key={d.date}
                d={`M${x(i)} ${base}V${barTop + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${base}Z`}
                className={index === i ? 'fill-primary' : 'fill-chart-1'}
              />
            )
          })}
          <line
            x1={LEFT}
            x2={width - RIGHT}
            y1={y(usual)}
            y2={y(usual)}
            className="stroke-foreground"
            strokeWidth={1.5}
            strokeDasharray="6 4"
          />
          <text
            x={width - RIGHT}
            y={14}
            textAnchor="end"
            className="fill-foreground text-[0.75rem] font-semibold"
          >
            - - {t(s.usual)}: {count(usual)}
          </text>
          <text
            x={LEFT}
            y={height - 8}
            className="fill-muted-foreground text-[0.75rem]"
          >
            {shortDate(days[0].date, lang)}
          </text>
          <text
            x={width - RIGHT}
            y={height - 8}
            textAnchor="end"
            className="fill-muted-foreground text-[0.75rem]"
          >
            {t(s.today)}
          </text>
        </svg>
        {index !== null && (
          <Tooltip x={x(index) + bar / 2} width={width}>
            <strong className="block text-base">
              {count(days[index].arrivals)}
            </strong>
            <span className="text-muted-foreground">
              {shortDate(days[index].date, lang)}. {t(s.usual)}: {count(usual)}
            </span>
          </Tooltip>
        )}
      </div>
    </figure>
  )
}

/** Each factor pushes the 7-day price up (right) or down (left). */
export function DriverBars({ market }: { market: Market }) {
  const { t } = useLang()
  const largest = Math.max(...market.drivers.map((d) => Math.abs(d.amount)), 1)
  return (
    <section>
      <h2 className="title-md">{t(s.driversTitle)}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t(s.driversHint)}</p>
      <ul className="mt-5 space-y-4">
        {market.drivers.map((driver) => {
          const share = (Math.abs(driver.amount) / largest) * 50
          const up = driver.amount >= 0
          return (
            <li key={driver.label.en}>
              <div className="flex justify-between gap-4">
                <span>{t(driver.label)}</span>
                <span className="font-semibold tabular-nums">
                  {signedRupees(driver.amount)}
                </span>
              </div>
              <div aria-hidden className="relative mt-1.5 h-3">
                <span className="absolute inset-y-[-3px] left-1/2 w-px bg-input" />
                <span
                  className={
                    up
                      ? 'absolute inset-y-0 rounded-r-sm bg-leaf'
                      : 'absolute inset-y-0 rounded-l-sm bg-destructive'
                  }
                  style={
                    up
                      ? { left: '50%', width: `${share}%` }
                      : { right: '50%', width: `${share}%` }
                  }
                />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
