# AI Stock Analyzer

AI Stock Analyzer is a research-oriented stock analysis tool for retail investors. It supports single-name analysis, stock comparison, ETF research, A-share normalization, and lightweight strategy backtesting on top of Yahoo Finance data.

## Tech Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Recharts
- Python
- yfinance
- pandas
- numpy

## Architecture

- Local development: `Next.js route -> local Python CLI`
- Vercel deployment: `Next.js route -> Vercel Python Function`
- Data runtime: short-lived in-memory cache, timeout handling, and stale snapshot fallback for analysis and comparison routes

## Local Run

1. Install Node.js 20+ and Python 3.12+.
2. Install frontend dependencies:

```bash
npm install
```

3. Install Python dependencies:

```bash
pip install -r requirements.txt
```

4. Start the app for development:

```bash
npm run dev
```

5. Or run the production build locally:

```bash
npm run build
npm run start
```

6. Open `http://localhost:3000`.

## Core Features

- Single-stock research view with price, risk, valuation, peers, and narrative summary
- A-share support such as `600519`, `000001`, and other mainland tickers
- ETF analysis with holdings, allocations, and period performance
- Stock comparison view such as `AAPL vs MSFT`
- Quant section with `Buy & Hold`, `MA20 / MA60`, and `Momentum` backtests
- Section-aware navigation and workflow entry points
- Cached API responses with timeout protection and stale snapshot fallback

## Project Scripts

```bash
npm run dev
npm run build
npm run start
npm run test:python
```

## Deploying On Another Computer

1. Copy the repository or clone it from Git.
2. Install Node.js 20+ and Python 3.12.
3. Run:

```bash
npm install
pip install -r requirements.txt
npm run build
npm run start
```

4. Open `http://localhost:3000`.

## Vercel Deployment

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Set the project framework to Next.js.
4. Keep `requirements.txt` and `.python-version` in the repo root so the Python Functions install the expected Python dependencies and runtime.
5. Confirm that these functions are included:
   - `src/app/api/analyze/route.ts`
   - `src/app/api/compare/route.ts`
   - `api/python/analyze.py`
   - `api/python/compare.py`
6. Deploy. The public `/api/analyze` and `/api/compare` routes proxy to the Python functions on Vercel.

## Zero-Cost Beta Launch

This project is currently shaped to fit a low-cost or zero-cost beta launch on the Vercel Hobby plan.

- The app uses response caching to reduce repeated Function usage for the same symbols
- Analysis and comparison routes keep a short-lived in-memory cache plus stale fallback behavior
- Vercel edge caching is configured with `s-maxage=600` and `stale-while-revalidate=3600`
- This makes the project more realistic for personal use, demos, and small-scale user testing without paid infrastructure

Recommended beta posture:

1. Launch on Vercel Hobby
2. Keep traffic small at first
3. Watch Function usage and response times
4. Upgrade only if real usage proves the free tier is too tight

## Deployment Notes

- The app depends on Yahoo Finance coverage through `yfinance`, so some symbols may occasionally return incomplete or delayed data.
- The API layer includes timeouts and a recent-snapshot fallback, which helps the UI stay usable during upstream hiccups.
- Vercel Python Functions can cold start more slowly than the local CLI path, especially for heavier `pandas` and `numpy` imports.
- This is a research and education workflow, not a regulated investment-advice product.

## Project Structure

```text
src/
  app/
    api/analyze/route.ts
    api/compare/route.ts
    analyze/[symbol]/page.tsx
    compare/[left]/[right]/page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    AnalysisReport.tsx
    BacktestPanel.tsx
    ComparisonScorecard.tsx
    DrawdownChart.tsx
    MetricsCard.tsx
    PriceChart.tsx
    SearchBar.tsx
  lib/
    analysis.ts
    marketDataRuntime.ts
    metrics.ts
    utils.ts
  types/
    stock.ts
scripts/
  analyze_stock.py
  compare_stocks.py
python/
  stock_analyzer.py
api/
  python/
    analyze.py
    compare.py
```
