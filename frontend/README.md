# AgriMarket Intelligence AI

Helps farmers in Andhra Pradesh decide when and where to sell. It shows a 7-day mandi price forecast with a likely range, says whether waiting is worth it, and compares what the farmer keeps from the mandi and from a direct buyer. Everything is available in Telugu and English and can be read aloud.

Based on the project report by S. Pravallika, guided by Mrs. G. Durvasi, Andhra Loyola Institute of Engineering and Technology.

> All prices, forecasts and buyers are sample data for now. No model has been trained yet.

## Screens

| Address   | What it does                                                                                        |
| --------- | --------------------------------------------------------------------------------------------------- |
| `/`       | Introduces the product, with a price for each crop and a worked example                             |
| `/market` | Sell-or-wait advice, forecast chart and table, arrivals, supply signal, alert, mandi comparison     |
| `/sell`   | Ranked direct offers, profit ledger with editable costs, offer acceptance (sample, nothing is sent) |

## Technology

TanStack Start, React 19, TypeScript, Tailwind CSS 4 and Netlify. Charts are hand-built SVG. The typeface is Anek Telugu, which covers both scripts.

## Run it locally

Use Node 22.13+ or 24.

```bash
pnpm install
pnpm dev     # http://localhost:3000
pnpm test    # includes the profit example from the report
```

## What comes next

Real price history, accounts, trained models, the live marketplace, crop health, storage and insurance. See [PLAN.md](PLAN.md).
