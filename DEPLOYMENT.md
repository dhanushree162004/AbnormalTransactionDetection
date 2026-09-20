# Deployment & Operations Handoff

How to deploy and operate this project. Read §1 first — the architecture is not a
typical "frontend calls backend API" setup, and that changes how you deploy.

Last updated: 2026-09-05.

---

## 1. Architecture in one picture (read this first)

```
   ┌─────────────────────── OFFLINE / BATCH (the "backend") ───────────────────────┐
   │                                                                                │
   │  Etherscan API ──> Data/ collection ──> Pipeline/ ML ──>  metrics.json         │
   │  (needs API key)   (build_dataset.py)   (compute_metrics.py,  + PNG figures    │
   │                                          regen_figures.py)                     │
   └───────────────────────────────┬────────────────────────────────────────────────┘
                                    │  artifacts copied into the frontend
                                    ▼
   ┌─────────────────────── STATIC SITE (the "frontend") ──────────────────────────┐
   │  dashboard-product/  ──(npm run build)──>  dist/   ──> any static host          │
   │  reads metrics.json (bundled) + /thesis_figures/*.png (served as static files)  │
   │  NO runtime backend calls. No server. No database.                             │
   └────────────────────────────────────────────────────────────────────────────────┘
```

**Consequences:**
- The **frontend is 100% static** after `npm run build`. There are no `fetch`/API
  calls at runtime — model metrics are imported as JSON at build time and figures
  are plain images under `public/`. You can host `dist/` on any static host with
  nothing else running.
- The **backend is not a deployed web service.** It is two offline jobs:
  (1) data collection from Etherscan, (2) ML that produces `metrics.json` + figures.
  You "deploy the backend" by running those jobs somewhere (your machine, a VM, or
  CI), then feeding their outputs into the frontend build.
- Therefore **frontend and backend can be deployed on completely separate
  infrastructure** — they only ever meet through two artifacts: `metrics.json` and
  the `thesis_figures/` PNGs.

---

## 2. Where the data lives (every path)

Backend / source-of-truth data:
- `Proj/.env` — secrets + collector config (Etherscan API key). **Never deploy publicly.**
- `Proj/Data/wallets.json` — the exchange→addresses map (collection input).
- `Proj/Data/<exchange>/<address>/plotdata{1,2,3,6}.json` — collected per-day series.
- `Proj/Data/feature/<exchange>_ft.csv` (+ `_ft_not_important.csv`) — collector output features.
- `Proj/Pipeline/exchange/feature/<exchange>_ft.csv` — the feature CSVs the ML actually trains on.
- `Proj/Pipeline/exchange/figure/…` — original figure outputs.
- `Proj/Pipeline/metrics.json` — computed metrics (canonical copy).

Artifacts the frontend consumes (these are what you must ship with the frontend):
- `dashboard-product/src/data/metrics.json` — real model metrics (bundled into JS at build).
- `dashboard-product/src/data/figures.json` — gallery manifest (bundled).
- `dashboard-product/src/data/correlations.json`, `exchanges_extracted.json` — real data (bundled).
- `dashboard-product/public/thesis_figures/**/*.png` — ~75–85 figures, served as static files.

> The frontend references figures with **absolute** paths like
> `/thesis_figures/anomalies/....png`. That means it must be hosted at a **domain
> root** (see §3 subpath caveat).

---

## 3. Deploy the FRONTEND (static site)

### Build
```
cd dashboard-product
npm ci            # or: npm install
npm run build     # outputs to dashboard-product/dist/
```
`dist/` is a self-contained static bundle (HTML + JS + CSS + the copied
`thesis_figures/` images). No env vars are needed at runtime.

### Host it (pick one)
- **Netlify / Vercel / Cloudflare Pages:** set project root = `dashboard-product`,
  build command = `npm run build`, publish/output dir = `dist`. Done. (These serve
  at domain root, so the absolute `/thesis_figures/` paths work.)
- **S3 + CloudFront / any bucket:** upload the contents of `dist/` to the bucket root.
- **nginx / Apache / any web server:** serve the `dist/` directory as the web root.
- **GitHub Pages (user/org page at root):** push `dist/` to the Pages branch.

### Routing note (good news)
The app uses **HashRouter** (`/#/findings?tab=…`). Routes live in the URL hash, so
**no SPA rewrite rules are required** — a plain static host works. You do not need
the usual "redirect all paths to index.html" config.

### Subpath caveat (important)
If you must host under a subpath (e.g. GitHub **project** page `https://user.github.io/repo/`):
- Build with a base: `npm run build -- --base=/repo/` (or set `base` in `vite.config.js`).
- BUT the figure `<img src="/thesis_figures/…">` paths are hard-coded absolute and
  will 404 under a subpath. Either host at root (recommended) or change those srcs to
  use `import.meta.env.BASE_URL` (they're in `OverviewView.jsx`, `ETLAndGalleryView.jsx`,
  `DEAndClusteringView.jsx`, `ModelAnalyticsView.jsx`, and `figures.json`). Root
  hosting avoids all of this.

### Known fix
If `npm run dev`/build tooling reports `vite: Permission denied`, run
`chmod +x node_modules/.bin/*`.

---

## 4. Deploy / run the BACKEND (offline batch, not a service)

There is nothing to "serve." You run jobs that produce artifacts. Do this on any
machine with the Python env and the `.env` secret.

### Prerequisites
- Python **3.9** virtualenv at `Proj/venv` (already set up). **Do not** `pip install -r
  requirements.txt` on 3.9 — those pins need Python ≥3.10 and will fail. The working
  stack is a 3.9-compatible set (numpy<2, tensorflow 2.16.2, keras 3.10, pandas,
  scikit-learn 1.6, matplotlib, statsmodels, scipy). To recreate elsewhere, install
  those unpinned on a 3.9 venv, or use Python 3.10+ with `requirements.txt`.
- `Proj/.env` present with a valid `ETHERSCAN_API_KEY` (only needed for collection).

### Job A — data collection (needs Etherscan key + network)
```
cd Data
../venv/bin/python build_dataset.py       # one pass (mode/date range from .env)
# or, to run continuously on an interval:
../venv/bin/python scheduler.py           # loops build_dataset every SCHEDULER_INTERVAL_SECONDS (default 1h)
```
- Config comes entirely from env vars (`.env`): `COLLECTOR_MODE`, per-exchange
  `COLLECTOR_START_DATE_*`/`END_DATE_*`, `MAX_ADDRESSES_PER_EXCHANGE`, etc.
- Output: `Data/<exchange>/<address>/plotdata*.json`, `Data/<exchange>.csv`, and
  (if `COLLECTOR_WRITE_FEATURE_CSVS=1`) `Data/feature/*_ft.csv`.
- Scheduling options in production: `scheduler.py` (in-process loop), an OS **cron**
  entry, or a CI cron (e.g. GitHub Actions on a schedule). There is no cron file in
  the repo today.
- Collection needs only stdlib + `python-dotenv` — no TensorFlow required for Job A.

### Job B — ML metrics + figures (no network, needs the TF stack)
```
cd Pipeline
../venv/bin/python compute_metrics.py     # ~14 min; writes Pipeline/metrics.json AND dashboard-product/src/data/metrics.json
../venv/bin/python regen_figures.py       # regenerates dashboard-product/public/thesis_figures/*.png (English labels)
```
- `compute_metrics.py` already writes its output into BOTH `Pipeline/metrics.json`
  and `dashboard-product/src/data/metrics.json`, so the frontend picks it up on the
  next build.
- `regen_figures.py` writes PNGs straight into the frontend's `public/thesis_figures/`.

### Where Job B can run
On a laptop, a VM, or CI. It is CPU-only TensorFlow; ~14 min for metrics + a few
minutes for figures. It does not need to be online except to have the feature CSVs
present (they are committed under `Pipeline/exchange/feature/`).

---

## 5. The update workflow (refresh data → redeploy frontend)

Because the frontend is static and bakes in the artifacts, updating numbers/figures
is a rebuild, not a live push:

1. (optional) Run **Job A** to collect fresher on-chain data.
2. Run **Job B** to regenerate `metrics.json` + figures (these land in the frontend tree).
3. `cd dashboard-product && npm run build`.
4. Redeploy `dist/` to the static host (or let Netlify/Vercel rebuild from the repo).

If you deploy the frontend from CI, you can either commit the regenerated
`src/data/metrics.json` + `public/thesis_figures/` and let CI build, or run Job B as
a CI step before `npm run build`.

---

## 6. Secrets & security

- `Proj/.env` contains a **live Etherscan API key**. Keep it out of the frontend, out
  of `dist/`, and out of any public repo. The frontend never needs it (no runtime API).
- For CI/hosted collection, store `ETHERSCAN_API_KEY` as a secret env var rather than
  committing `.env`.
- Nothing in `dist/` is sensitive — it's static metrics + images.

---

## 7. Constraints & caveats to hand over

- **No live backend/API** exists; don't look for a server to deploy. If a live API is
  ever wanted (e.g. on-demand scoring), it would be new work wrapping `Pipeline`.
- **Data collection is incomplete**: only Binance address data is fully collected; the
  last run stalled on a high-activity Binance address and other exchanges' `Data/…`
  dirs are empty. The dashboard does **not** depend on this — it uses the committed
  `Pipeline/exchange/feature/*_ft.csv`. But a fresh full collection is unfinished.
- **Python version mismatch**: `requirements.txt` targets ≥3.10; the working venv is
  3.9 with a compatible stack (see §4).
- **Subpath hosting** breaks the absolute figure paths — host at root (see §3).
- Single JS bundle is ~900 KB (Vite warns >500 KB); acceptable for this use, or split
  later with dynamic imports if desired.
- ARIMA and HA were removed from the **frontend** only; they still exist in
  `metrics.json` and the Pipeline.

---

## 8. TL;DR

- **Frontend:** `cd dashboard-product && npm ci && npm run build` → host `dist/` on any
  static host at domain root. No env, no server, no DB.
- **Backend:** offline jobs. `Data/build_dataset.py` (needs `.env` Etherscan key) to
  collect; `Pipeline/compute_metrics.py` + `regen_figures.py` to produce the
  `metrics.json` and figures the frontend bundles. Run on a machine/VM/CI, then
  rebuild the frontend.
- **They meet only through** `dashboard-product/src/data/metrics.json` and
  `dashboard-product/public/thesis_figures/`.
