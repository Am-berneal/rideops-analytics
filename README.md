<p align="center">
  <img src="dashboard/banner.png" alt="RideOps Analytics" width="100%">
</p>

<p align="center">
  <em>Clean the mess, in your own pipeline.</em>  ·  <em>Spot it, in one glance.</em>  ·  <em>Explained for you, in plain language.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/quick_start-npm%20run%20dev-0D9488" alt="quick start">
  <img src="https://img.shields.io/badge/pipeline-Python%20%7C%20pandas%20%7C%20SQLite-D97706" alt="pipeline">
  <img src="https://img.shields.io/badge/webapp-React%2018%20%7C%20Vite%20%7C%20Recharts-7C3AED" alt="webapp stack">
  <img src="https://img.shields.io/badge/docker-ready-059669" alt="docker ready">
  <img src="https://img.shields.io/badge/tabs-9%20pages-DB2777" alt="9 pages">
  <img src="https://img.shields.io/badge/license-MIT-1E3A8A" alt="license MIT">
</p>

An end-to-end ride-hailing analytics project: a messy synthetic dataset, a
reproducible cleaning + SQL pipeline, and a live, interactive 8-tab analytics
dashboard — built to showcase a full data-analyst workflow from raw export
to decision-ready product.

**Live dashboard:** https://claude.ai/artifact/WbqLpAsY4FAkwbwPPbPvk9
**Run it yourself, locally:** see [`webapp/`](webapp/) — a standalone React app, same 8 tabs, same data (details below).

---

## ✦ Contents

1. [RideOps in 30 seconds](#rideops-in-30-seconds)
2. [What this is](#what-this-is)
3. [Business questions answered](#business-questions-answered)
4. [Dashboard features](#dashboard-features)
5. [Screenshots](#screenshots)
6. [Tech stack](#tech-stack)
7. [Project structure](#project-structure)
8. [Reproducing it locally](#reproducing-it-locally)
9. [Running it with Docker](#running-it-with-docker)
10. [Running the standalone React webapp](#running-the-standalone-react-webapp-actual-localhost-dashboard)
11. [Data notes & limitations](#data-notes--limitations)
12. [Suggested GitHub repo](#suggested-github-repo)

## ✦ RideOps in 30 seconds

Raw ride-hailing exports are never clean, and a chart alone rarely tells
anyone what to *do*. RideOps Analytics turns one into the other, end to end:

| | |
|---|---|
| 🧹 &nbsp;**Messy data comes in** | Raw synthetic exports arrive duplicated, inconsistently cased, and missing fields — on purpose, to mirror a real production export. |
| ⚙️ &nbsp;**A reproducible pipeline cleans it** | Python scripts dedupe, standardize, and engineer features, then load everything into SQLite. |
| ❓ &nbsp;**Six business questions get answered** | SQL directly answers revenue by city, cancellation spikes, top drivers, vehicle mix, weekly demand, and unassigned rides. |
| 💡 &nbsp;**Every chart explains itself** | Computed, data-driven insight callouts turn a chart into a plain-language takeaway — not just a number to interpret alone. |
| 🐳 &nbsp;**Anyone can run it** | A Dockerized pipeline + a standalone React webapp mean the whole project reproduces with one command, no manual setup. |

> This project simulates a ride-hailing business for portfolio purposes. It
> does not represent any real company, city, or driver — see
> [Data notes & limitations](#data-notes--limitations).

## ✦ What this is

A fictional ride-hailing operator ("RideOps") wants to understand where
revenue comes from, where it's leaking, and where the business should act
next. This project simulates that data, cleans it, answers six core
business questions in SQL, and surfaces the findings (plus several
deeper-dive analyses) in a single dashboard.

It's built as a portfolio piece to demonstrate the full pipeline a data
analyst / analytics engineer actually owns: synthetic data generation →
data cleaning/QA → SQL analysis → an interactive, explainable front end —
not just a chart at the end.

## ✦ Business questions answered

1. Which cities generate the most revenue, and at what average fare?
2. When do cancellation rates spike, and why (peak-hour driver-availability
   gap)?
3. Who are the top-performing drivers by completed rides and revenue?
4. What's the vehicle-type mix, and how does it affect average fare?
5. How does demand and completion rate vary by day of week?
6. Where are rides going unassigned (data-quality / ops-gap flag)?

## ✦ Dashboard features

The dashboard is organized into 8 tabs:

| Tab | What it shows |
|---|---|
| **Overview** | KPI summary, automatic anomaly alerts, revenue/cancellation charts |
| **Simulator** | A what-if revenue projection — adjust fare multiplier / demand and see the projected impact |
| **Equity** | Driver-revenue equity via a Lorenz curve + Gini coefficient |
| **Heatmap** | City × day-of-week × hour demand heatmap |
| **Forecast** | 14-day linear-trend demand forecast with an ~80% prediction band |
| **Driver** | Per-driver deep dive — daily/hourly activity, revenue, cancellation rate |
| **Riders** | New-vs-repeat rider segmentation and behavior |
| **Methodology** | Data sources, definitions, and limitations — full transparency on what's real vs. modeled |

Differentiating features beyond a standard BI dashboard: automatic anomaly
detection, a what-if simulator, a natural-language query box, driver equity
analysis, and a forecast — each clearly labeled with its method and
limitations (see the Methodology tab / `scripts/generate_data.py` docstring
notes below).

## ✦ Screenshots

<p align="center">
  <img src="dashboard/banner.png" alt="RideOps Analytics banner" width="85%">
</p>

| Tab | Preview |
|---|---|
| **Overview** | KPI tiles, anomaly alerts, revenue & cancellation charts — see it live at [`webapp/src/pages/Overview.jsx`](webapp/src/pages/Overview.jsx) |
| **Equity** | Lorenz curve + Gini coefficient — [`webapp/src/pages/Equity.jsx`](webapp/src/pages/Equity.jsx) |
| **Heatmap** | City × day × hour demand grid — [`webapp/src/pages/Heatmap.jsx`](webapp/src/pages/Heatmap.jsx) |
| **Forecast** | 14-day demand projection with a prediction band — [`webapp/src/pages/Forecast.jsx`](webapp/src/pages/Forecast.jsx) |
| **Driver** | Per-driver deep dive — [`webapp/src/pages/Driver.jsx`](webapp/src/pages/Driver.jsx) |
| **Riders** | New-vs-repeat segmentation — [`webapp/src/pages/Riders.jsx`](webapp/src/pages/Riders.jsx) |

> Live, click-through screenshots of each tab aren't checked into this repo
> yet — run the app locally (`cd webapp && npm install && npm run dev`, see
> [Running the standalone React webapp](#running-the-standalone-react-webapp-actual-localhost-dashboard)
> below) and it's one copy-paste away: drop your own PNGs into
> `dashboard/screenshots/` and swap the table above to reference them, e.g.
> `![Overview tab](dashboard/screenshots/overview.png)`.

## ✦ Tech stack

- **Python** (pandas, numpy) — synthetic data generation, cleaning, feature
  engineering, forecasting (`numpy.polyfit`), Gini/Lorenz computation
- **SQLite** — business-question queries (`sql/business_questions.sql`)
- **D3.js v7** — charts in the original dashboard (bar, line, grouped bar, heatmap, Lorenz curve)
- **React + Vite + Recharts** — the standalone local webapp in `webapp/`
- **HTML/CSS/vanilla JS** — original dashboard front end, built on Claude's
  Dashboard artifact framework (document-store-backed, reactive `dash.draw`
  rendering)
- Color system, typography, and motion spec designed in **Google Stitch**
  (see `dashboard/design_system.md`)

## ✦ Project structure

```
rideops/
├── README.md
├── scripts/
│   ├── generate_data.py      # synthetic raw data -> data/raw_rides.csv
│   ├── clean_data.py         # cleaning -> data/clean_rides.csv
│   ├── build_db.py           # loads clean data into SQLite, runs business questions
│   └── build_new_datasets.py # derived datasets for the driver/heatmap/forecast/rider tabs
├── sql/
│   └── business_questions.sql
├── data/
│   ├── raw_rides.csv         # messy synthetic export (generated)
│   ├── clean_rides.csv       # cleaned dataset (generated)
│   ├── rideops.db            # SQLite database (generated)
│   ├── query_results.json    # business-question results (generated)
│   ├── dash/                 # original dashboard datasets (JSON)
│   └── dash2/                # driver/heatmap/forecast/rider datasets (JSON)
├── dashboard/
│   ├── index.html            # full original dashboard source (one-writer architecture)
│   ├── design_system.md      # Stitch-authored color/type/motion spec
│   └── logo.png              # project logo
└── webapp/                   # standalone React app — runs on localhost, no claude.ai dependency
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── public/
    │   ├── logo.png
    │   └── data/              # copies of data/dash + data/dash2 JSON, served statically
    ├── src/
    │   ├── App.jsx            # tab shell + routing
    │   ├── pages/              # Overview, Simulator, Equity, Heatmap, Forecast, Driver, Riders, Methodology
    │   ├── components/        # TabBar, AnimatedNumber
    │   └── lib/                # data-fetching hook, formatters, color tokens
    ├── Dockerfile             # multi-stage build -> nginx, serves on :80
    └── nginx.conf

docker-compose.yml             # webapp service (localhost:8080) + one-shot pipeline service
Dockerfile.pipeline            # regenerates data/ via the Python pipeline, in a container
```

## ✦ Reproducing it locally

```bash
cd scripts
python3 generate_data.py      # -> ../data/raw_rides.csv
python3 clean_data.py         # -> ../data/clean_rides.csv
python3 build_db.py           # -> ../data/rideops.db, ../data/query_results.json
python3 build_new_datasets.py # -> ../data/dash2/*.json
```

## ✦ Running it with Docker

No local Node or Python install needed — just Docker.

**Start the React dashboard** (built and served via nginx, on `http://localhost:8080`):

```bash
docker compose up --build webapp
```

**Regenerate the dataset** (runs the full Python pipeline in a container, writing into your local `data/` folder):

```bash
docker compose run --rm pipeline
```

Stop everything with `docker compose down`.

Requires `pandas` and `numpy`. The generator is seeded (`numpy.default_rng(42)`)
for stable *shape* (row counts, missingness rates, cancellation bias), but
individual draws won't be bit-for-bit identical to the exact dataset behind
the live dashboard — the live dashboard is a frozen snapshot of one run. The
`dashboard/index.html` file is not a standalone static page — it's written
against Claude's Dashboard artifact runtime (document-store-backed,
`dash.*` JS API) and is included here as the full source/reference, not as
something you can just open in a browser.

### Running the standalone React webapp (actual localhost dashboard)

`webapp/` is a self-contained React rebuild of the same 8 tabs, reading the
same JSON datasets directly — no claude.ai dependency, runs entirely on your
machine:

```bash
cd webapp
npm install
npm run dev        # -> http://localhost:5173
```

For a production build:

```bash
npm run build
npm run preview    # -> http://localhost:4173
```

The `public/data/` folder holds copies of `data/dash/*.json` and
`data/dash2/*.json`; if you regenerate those with the Python pipeline above,
re-copy them into `webapp/public/data/` to refresh the webapp too.

## ✦ Data notes & limitations

- All data is **synthetic**, generated to mimic realistic ride-hailing
  patterns (gamma-distributed trip distances, peak-hour demand and
  cancellation bias) — it does not represent any real company or city.
- The raw export is deliberately messy (duplicate rows, inconsistent city
  casing, missing distances, unassigned drivers) to demonstrate a real
  cleaning step rather than starting from a tidy CSV.
- The forecast tab uses a simple linear trend + residual-based band, **not**
  a trained time-series model — this is stated explicitly in the dashboard's
  Methodology tab.
- Driver-level views are limited to the top 15 drivers by revenue, for
  dashboard performance and readability.

## ✦ Suggested GitHub repo

- **Name:** `rideops-analytics`
- **Description:** End-to-end ride-hailing analytics: synthetic data generation, a cleaning + SQL pipeline, and an interactive dashboard with anomaly detection, a what-if simulator, demand forecasting, and driver/rider deep-dives.
