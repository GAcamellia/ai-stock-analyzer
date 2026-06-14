# Deployment Guide

This project is prepared for a low-cost or zero-cost beta deployment on Vercel Hobby.

The app is not deployed yet. This document explains how to deploy it later when you are ready.

## Current Deployment Shape

- Frontend: Next.js 15 App Router
- Analysis API: `src/app/api/analyze/route.ts`
- Comparison API: `src/app/api/compare/route.ts`
- Python runtime for hosted deployment:
  - `api/python/analyze.py`
  - `api/python/compare.py`
- Python dependencies:
  - `requirements.txt`
  - `.python-version`

## Before You Deploy

Make sure the repository includes these files:

- `vercel.json`
- `requirements.txt`
- `.python-version`
- `src/app/api/analyze/route.ts`
- `src/app/api/compare/route.ts`
- `api/python/analyze.py`
- `api/python/compare.py`

Make sure local validation passes:

```bash
npm install
npm run build
npm run test:python
```

## Recommended Low-Cost Deployment Path

Use the Vercel Hobby plan first.

Why:

- good for personal use and beta traffic
- zero-cost to start
- enough for demos and small user testing
- the project already uses cache headers and short-lived in-memory caching to reduce repeated function load

## Step 1: Put The Project In GitHub

If the project is not already in GitHub:

1. Create a new GitHub repository
2. Upload this project folder
3. Push the code to the repository

Typical local flow:

```bash
git init
git add .
git commit -m "Initial deploy-ready version"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

If Git complains about username or email, set them first:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

## Step 2: Create A Vercel Project

1. Sign in to Vercel
2. Click `Add New Project`
3. Import the GitHub repository
4. Choose the root directory of this project
5. Keep the framework as `Next.js`

## Step 3: Check Runtime Files

Before clicking deploy, confirm:

- `requirements.txt` is in the project root
- `.python-version` is in the project root
- `vercel.json` is in the project root

This project expects Vercel to install:

- `yfinance`
- `pandas`
- `numpy`

## Step 4: Deploy

Click `Deploy`.

After deployment:

- the public site should open normally
- `/api/analyze` should proxy to `api/python/analyze.py`
- `/api/compare` should proxy to `api/python/compare.py`

## Step 5: Smoke Test After Deployment

Open these pages:

- `/`
- `/portfolio`
- `/analyze/AAPL`
- `/analyze/600519`
- `/analyze/SPY`
- `/compare/AAPL/MSFT`

Check:

- homepage loads
- portfolio page can switch market, filters, and budget
- analysis page returns metrics and charts
- comparison page loads both stocks
- API errors show readable messages instead of blank failures

## Zero-Cost Usage Advice

To stay on Vercel Hobby as long as possible:

1. Keep beta traffic small at first
2. Avoid unnecessary repeated refreshes during testing
3. Reuse symbols when validating because cache will help
4. Monitor Vercel usage after launch

This project already helps reduce cost by:

- using cache headers on API responses
- keeping short-lived server cache for repeated symbol requests
- supporting stale fallback instead of failing every upstream hiccup

## Known Limits

This project is deployable, but these realities still matter:

- Yahoo Finance coverage is not perfect
- some symbols may have incomplete fields
- Python functions may cold start more slowly than local CLI execution
- this is a research and education product, not regulated investment advice

## If You Want To Deploy From CLI Later

If you prefer Vercel CLI later:

```bash
npm install --save-dev vercel
npx vercel
```

Then follow the prompts.

For production deployment:

```bash
npx vercel --prod
```

## Suggested Final Pre-Launch Checklist

- [ ] `npm run build` passes
- [ ] `npm run test:python` passes
- [ ] project pushed to GitHub
- [ ] Vercel project created
- [ ] homepage tested
- [ ] portfolio page tested
- [ ] stock analysis tested
- [ ] ETF analysis tested
- [ ] comparison page tested
- [ ] user-facing copy reviewed
- [ ] beta users limited at first
