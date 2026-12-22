import { settleSale, type SaleCosts } from '@/lib/decisions'
import { rupees } from '@/lib/format'
import { useLang } from '@/lib/i18n'
import { s } from '@/lib/strings'
import { cn } from '@/lib/utils'

/** The same load sold two ways, every cost on its own line. */
export function Ledger({
  qty,
  cultivation,
  mandi,
  direct,
}: {
  qty: number
  cultivation: number
  mandi: Omit<SaleCosts, 'qty'>
  direct: Omit<SaleCosts, 'qty'>
}) {
  const { t } = useLang()
  const a = settleSale({ ...mandi, qty })
  const b = settleSale({ ...direct, qty })
  const rows = [
    { label: s.price, values: [mandi.price, direct.price] },
    { label: s.gross, values: [a.gross, b.gross] },
    { label: s.commission, values: [-a.commission, -b.commission] },
    { label: s.transport, values: [-a.transport, -b.transport] },
    { label: s.packing, values: [-a.packing, -b.packing] },
    { label: s.net, values: [a.net, b.net], strong: true },
    { label: s.cultivation, values: [-cultivation, -cultivation] },
    {
      label: s.profit,
      values: [a.net - cultivation, b.net - cultivation],
      strong: true,
    },
  ]
  const better = b.net > a.net ? 1 : b.net < a.net ? 0 : -1

  return (
    <table className="w-full border-collapse bg-card">
      <thead>
        <tr className="border-b-2 border-foreground text-left align-bottom">
          <th scope="col" className="px-3 py-3 font-medium sm:px-4">
            {t(s.item)}
          </th>
          {[s.throughMandi, s.direct].map((label) => (
            <th
              key={label.en}
              scope="col"
              className="px-3 py-3 text-right font-semibold sm:px-4"
            >
              {t(label)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label.en} className="border-b">
            <th
              scope="row"
              className={cn(
                'px-3 py-2.5 text-left font-normal sm:px-4',
                row.strong && 'font-semibold',
              )}
            >
              {t(row.label)}
            </th>
            {row.values.map((value, i) => (
              <td
                key={i}
                className={cn(
                  'px-3 py-2.5 text-right whitespace-nowrap sm:px-4',
                  row.strong && 'text-lg font-bold',
                  row.strong && i === better && 'bg-marigold/30',
                )}
              >
                {rupees(value)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
