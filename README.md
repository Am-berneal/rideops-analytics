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

**Run it yourself, locally:** see [`webapp/`](webapp/) — a standalone React app, same 8 tabs, same data (details below).

---

## Contents

1. [RideOps in 30 seconds](#rideops-in-30-seconds)
2. [What this is](#what-this-is)
3. [Real-world relevance](#real-world-relevance)
4. [Business questions answered](#business-questions-answered)
5. [Dashboard features](#dashboard-features)
6. [Screenshots](#screenshots)
7. [Tech stack](#tech-stack)
8. [Project structure](#project-structure)
9. [How it works](#how-it-works)
10. [Requirements](#requirements)
11. [Reproducing it locally](#reproducing-it-locally)
12. [Running it with Docker](#running-it-with-docker)
13. [Running the standalone React webapp](#running-the-standalone-react-webapp-actual-localhost-dashboard)
14. [Contributing](#contributing)
15. [Documentation](#documentation)
16. [Acknowledgements](#acknowledgements)
17. [License](#license)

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
> [Real-world relevance](#real-world-relevance).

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

## ✦ Real-world relevance

**The problem this solves**

Every ride-hailing operator — Uber, Ola, Lyft, Rapido — runs on this exact
loop: trip and payment data lands messy across app backends, payment
gateways, and driver apps, and an analytics team has to clean it, answer a
recurring set of business questions, and hand ops/finance a dashboard that
says what to *do*, not just what happened. This project reproduces that
whole loop end to end, rather than stopping at "here's a chart" like most
portfolio projects do.

Each business question and dashboard tab mirrors something a real
ride-hailing analytics team is actually asked:

| In this project | The real-world decision it feeds |
|---|---|
| Revenue by city | Where to focus expansion or marketing spend |
| Cancellation spikes by hour | Where driver supply is failing to meet demand |
| Top drivers by revenue | Who to retain, reward, or study for best practice |
| Vehicle-type mix | Fare-tier and fleet-mix strategy |
| Demand by day of week | Staffing and driver-incentive scheduling |
| Unassigned rides | A direct data-quality / ops-gap signal |
| Driver equity (Gini/Lorenz) | The gig-economy fairness questions both platforms and regulators ask |
| 14-day demand forecast | The input every supply-positioning and pricing decision needs |

**What's grounded in reality vs. simulated**

| Grounded in how real ops teams work | Simulated for this project |
|---|---|
| The shape of the problem — messy exports, the six business questions, the dashboard structure — modeled on how ride-hailing analytics teams actually operate | The underlying rows: every city, driver, trip, and fare is synthetic |
| Realistic statistical patterns — peak-hour demand, cancellation bias, gamma-distributed trip distances | No real company, city, or driver is represented, named, or implied |
| The data-quality problems themselves (duplicate rows, inconsistent casing, missing fields, unassigned drivers) — deliberately injected to mirror a real production export | The forecast is a simple linear-trend + residual band, not a trained ML model — stated explicitly on the Methodology tab |
| The analysis methods — SQL aggregation, Gini/Lorenz equity analysis, trend forecasting — are the same ones used in production analytics | — |

The takeaway for anyone reviewing this as a portfolio project: it's the
**workflow** being evaluated, not the dataset — the same pipeline here would
run unchanged against a real operator's actual export.

## ✦ Business questions answered

Six core business questions, answered directly in SQL
(`sql/business_questions.sql`) against the generated dataset. Click any
question to expand the answer — these are real, computed results from this
project's own data, not illustrative placeholders.

<details>
<summary><b>❓ Q1. Which cities generate the most revenue, and at what average fare?</b></summary>
<br>

**Mumbai leads**, generating ₹94,156 across 1,007 completed rides (avg fare
₹93.50) — but revenue is spread fairly evenly across all five cities, with
Hyderabad, Pune, and Bengaluru each within ~2–6% of the top.

| City | Completed rides | Total revenue | Avg fare |
|---|---|---|---|
| 🥇 Mumbai | 1,007 | ₹94,156 | ₹93.50 |
| 🥈 Hyderabad | 985 | ₹92,113 | ₹93.52 |
| 🥉 Pune | 977 | ₹90,518 | ₹92.65 |
| Bengaluru | 952 | ₹88,664 | ₹93.13 |
| Delhi | 923 | ₹84,612 | ₹91.67 |

</details>

<details>
<summary><b>❓ Q2. When do cancellation rates spike, and why?</b></summary>
<br>

Cancellations spike during the **evening rush (17:00–19:00)**, peaking at
**24.2% at 6 PM**, and again overnight around **1 AM (23.2%)** — both windows
where ride requests surge faster than available drivers, the classic
peak-hour driver-availability gap. The calmest window is **10–11 AM**, where
cancellation rates drop to ~10%.

| Hour | Requests | Cancel rate | |
|---|---|---|---|
| 18:00 | 546 | **24.2%** | 🔴 peak |
| 19:00 | 502 | 22.9% | 🔴 |
| 17:00 | 543 | 22.5% | 🔴 |
| 01:00 | 181 | 23.2% | 🟠 overnight |
| 10:00 | 152 | 9.9% | 🟢 calmest |

</details>

<details>
<summary><b>❓ Q3. Who are the top-performing drivers by completed rides and revenue?</b></summary>
<br>

**DRV0198** tops the leaderboard with 28 completed rides and ₹3,412.53 in
revenue. The top 10 drivers cluster tightly between ₹2,700–₹3,400 in
revenue, with per-ride fares ranging ₹107–₹129, suggesting the gap between
top earners is driven more by ride volume than fare premiums.

| Rank | Driver | Rides | Revenue | Avg fare/ride |
|---|---|---|---|---|
| 1 | DRV0198 | 28 | ₹3,412.53 | ₹121.88 |
| 2 | DRV0150 | 27 | ₹3,148.45 | ₹116.61 |
| 3 | DRV0203 | 27 | ₹3,038.10 | ₹112.52 |

</details>

<details>
<summary><b>❓ Q4. What's the vehicle-type mix, and how does it affect average fare?</b></summary>
<br>

**Mini** is the most-used vehicle type (24.9% of rides), but fare scales
clearly with vehicle class: **SUV** commands the highest average fare
(₹158.62) despite being only 9.4% of rides, while **Bike** is the cheapest
and most occasional option (₹45.39 avg, 8.1% of rides).

| Vehicle type | Share of rides | Avg fare |
|---|---|---|
| 🚗 Mini | 24.9% | ₹81.85 |
| 🚙 Sedan | 22.1% | ₹117.93 |
| 🛺 Auto | 16.2% | ₹61.36 |
| 🚐 SUV | 9.4% | ₹158.62 |
| 🏍️ Bike | 8.1% | ₹45.39 |

</details>

<details>
<summary><b>❓ Q5. How does demand and completion rate vary by day of week?</b></summary>
<br>

**Wednesday and Tuesday** see the highest ride *volume* (~1,000+ requests
each), but **weekends complete a higher share** of what's requested —
Saturday's completion rate (82.6%) beats every weekday. In other words,
demand peaks mid-week, but reliability peaks on weekends.

| Day | Total rides | Completion rate |
|---|---|---|
| Wednesday | 1,027 | 79.4% |
| Tuesday | 1,010 | 79.6% |
| Saturday | 824 | **82.6%** |
| Sunday | 805 | 81.0% |

</details>

<details>
<summary><b>❓ Q6. Where are rides going unassigned (data-quality / ops-gap flag)?</b></summary>
<br>

Unassigned rides are rare across the board (3–8 per city) but **concentrated
in Mumbai** — the highest-volume city also has the most unassigned rides (8),
consistent with driver supply lagging the busiest market rather than a
random data-entry issue.

| City | Unassigned rides |
|---|---|
| Mumbai | 8 |
| Delhi | 5 |
| Bengaluru | 5 |
| Pune | 4 |
| Hyderabad | 3 |

</details>

## ✦ Dashboard features

The dashboard is organized into 8 tabs:

| Tab | What it shows |
|---|---|
| 📊 **Overview** | KPI summary, automatic anomaly alerts, revenue/cancellation charts |
| 🎛️ **Simulator** | A what-if revenue projection — adjust fare multiplier / demand and see the projected impact |
| ⚖️ **Equity** | Driver-revenue equity via a Lorenz curve + Gini coefficient |
| 🔥 **Heatmap** | City × day-of-week × hour demand heatmap |
| 📈 **Forecast** | 14-day linear-trend demand forecast with an ~80% prediction band |
| 🚗 **Driver** | Per-driver deep dive — daily/hourly activity, revenue, cancellation rate |
| 🧑‍🤝‍🧑 **Riders** | New-vs-repeat rider segmentation and behavior |
| 📝 **Methodology** | Data sources, definitions, and limitations — full transparency on what's real vs. modeled |

Differentiating features beyond a standard BI dashboard: automatic anomaly
detection, a what-if simulator, a natural-language query box, driver equity
analysis, and a forecast — each clearly labeled with its method and
limitations (see the Methodology tab / `scripts/generate_data.py` docstring
notes below).

## ✦ Screenshots

**Prototype screens**

<table align="center">
<tr>
<td align="center" width="33%">
  <img src="dashboard/screenshots/overview.png" alt="Overview tab" width="100%"><br>
  <sub><b>Overview</b> — KPI tiles, automatic anomaly alerts, and revenue/cancellation trends at a glance</sub>
</td>
<td align="center" width="33%">
  <img src="dashboard/screenshots/forecast.png" alt="Forecast tab" width="100%"><br>
  <sub><b>Forecast</b> — 14-day demand projection with an ~80% prediction band</sub>
</td>
<td align="center" width="33%">
  <img src="dashboard/screenshots/equity.png" alt="Equity tab" width="100%"><br>
  <sub><b>Equity</b> — driver-revenue fairness via a Lorenz curve and Gini coefficient</sub>
</td>
</tr>
</table>

| Tab | Preview |
|---|---|
| **Overview** | KPI tiles, anomaly alerts, revenue & cancellation charts — see it live at [`webapp/src/pages/Overview.jsx`](webapp/src/pages/Overview.jsx) |
| **Equity** | Lorenz curve + Gini coefficient — [`webapp/src/pages/Equity.jsx`](webapp/src/pages/Equity.jsx) |
| **Heatmap** | City × day × hour demand grid — [`webapp/src/pages/Heatmap.jsx`](webapp/src/pages/Heatmap.jsx) |
| **Forecast** | 14-day demand projection with a prediction band — [`webapp/src/pages/Forecast.jsx`](webapp/src/pages/Forecast.jsx) |
| **Driver** | Per-driver deep dive — [`webapp/src/pages/Driver.jsx`](webapp/src/pages/Driver.jsx) |
| **Riders** | New-vs-repeat segmentation — [`webapp/src/pages/Riders.jsx`](webapp/src/pages/Riders.jsx) |

> The three prototype screens above are placeholders — drop your own exported
> PNGs into `dashboard/screenshots/` using those exact file names
> (`overview.png`, `forecast.png`, `equity.png`) and they'll render here
> automatically. Run the app locally (`cd webapp && npm install && npm run dev`,
> see [Running the standalone React webapp](#running-the-standalone-react-webapp-actual-localhost-dashboard)
> below) to capture them.

## ✦ How it works

RideOps Analytics is structured as a single-direction data pipeline feeding
two interchangeable, read-only front ends. No application component writes
back to a shared mutable store at request time — every artifact the UI reads
is a static output of an upstream, deterministic stage, which keeps the
system easy to reason about and trivially reproducible.

<p align="center">
  <img src="dashboard/architecture.svg" alt="RideOps Analytics architecture diagram" width="100%">
</p>

**Pipeline stages — and what each one looks like at a real company**

| # | Stage | Script | What it does | Real-world scenario |
|---|---|---|---|---|
| 1️⃣ | **Generation** | `scripts/generate_data.py` | Produces a synthetic, intentionally messy raw export using a seeded NumPy generator — realistic trip volumes, cancellation bias, and peak-hour demand, fully reproducible run to run | The nightly dump an ops team pulls straight from the production rides database — duplicated webhook retries, inconsistent city casing from two different mobile app versions, fields missing from dropped connections |
| 2️⃣ | **Cleaning** | `scripts/clean_data.py` | Deduplicates records, normalizes categorical fields, imputes or flags missing values, engineers the derived columns downstream queries need | The ETL job a data engineer runs every morning before any BI tool is allowed to touch the data — unglamorous, but everything downstream depends on it |
| 3️⃣ | **Modeling & query** | `scripts/build_db.py` | Loads the cleaned dataset into SQLite and runs the project's six business questions directly in SQL | A nightly batch job populating a BI semantic layer or data mart — the same SQL an analyst would run against Postgres/Snowflake/BigQuery |
| 4️⃣ | **Shaping for the UI** | `scripts/build_new_datasets.py` | Transforms query results into the exact JSON contract each dashboard tab consumes | The internal "API layer" a BI team builds so the dashboard never queries raw tables directly — swap this for a real API and the front end doesn't change |

**Front ends**

Both front ends are presentation-only: they fetch the generated JSON and
render it, with no business logic duplicated between them.

| Front end | Built with | Role | Real-world parallel |
|---|---|---|---|
| 🖌️ `dashboard/index.html` | D3.js, Claude's Dashboard artifact runtime | Original, reference implementation — source/design reference, not meant to be opened standalone | A hand-rolled internal tool, common before a team standardizes on a BI vendor |
| ⚛️ `webapp/` | React + Vite + Recharts | Self-contained rebuild of the same nine tabs, no claude.ai dependency | The "productionized" version once a prototype dashboard outgrows its first draft and needs to run anywhere |

`webapp/` runs with `npm run dev` for local development, or is built and
served from an nginx container via Docker (see below) — either path reads
the identical JSON files the reference dashboard uses, so the two stay in
lockstep by construction.

## ✦ Tech stack

| Layer | Technology | Used for |
|---|---|---|
| Data generation & processing | ![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white) ![pandas](https://img.shields.io/badge/pandas-150458?logo=pandas&logoColor=white) ![NumPy](https://img.shields.io/badge/NumPy-013243?logo=numpy&logoColor=white) | Synthetic data generation, cleaning, feature engineering |
| Forecasting & statistics | ![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white) ![NumPy](https://img.shields.io/badge/NumPy-013243?logo=numpy&logoColor=white) | Demand forecasting (`numpy.polyfit`), Gini/Lorenz computation |
| Querying | ![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white) | Business-question queries (`sql/business_questions.sql`) |
| Visualization (reference dashboard) | ![D3.js](https://img.shields.io/badge/D3.js-F9A03C?logo=d3dotjs&logoColor=white) | Bar, line, grouped bar, heatmap, and Lorenz curve charts |
| Visualization (standalone webapp) | ![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white) ![Recharts](https://img.shields.io/badge/Recharts-22B5BF?logoColor=white) | The local-first rebuild in `webapp/` |
| Front end (reference dashboard) | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black) | Built on Claude's Dashboard artifact framework — document-store-backed, reactive `dash.draw` rendering |
| Design system | ![Google Stitch](https://img.shields.io/badge/Google_Stitch-4285F4?logo=google&logoColor=white) | Color system, typography, and motion spec (`dashboard/design_system.md`) |
| Containerization | ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) | One-command pipeline + webapp reproduction |

**Python (pandas, numpy)**
Owns the data layer end to end: generating the synthetic, intentionally messy raw export, cleaning and deduplicating it, and engineering the derived fields the SQL layer and dashboards depend on.

**Forecasting (`numpy.polyfit`)**
Powers the Forecast tab's 14-day linear-trend projection and prediction band, and computes the Gini coefficient / Lorenz curve behind the Equity tab.

**SQLite**
Answers the project's six core business questions directly in SQL (`sql/business_questions.sql`), keeping the analysis reproducible and query-driven rather than hardcoded in application code.

**D3.js v7**
Drives the original reference dashboard's custom visualizations, where fine-grained control over chart rendering was needed (bar, line, grouped bar, heatmap, Lorenz curve).

**React + Vite + Recharts**
A separate, self-contained web app (`webapp/`) rebuilding the same 9 tabs with no claude.ai dependency — for running the dashboard locally with fast dev iteration.

**HTML/CSS/vanilla JS**
Powers the original dashboard's front end, built on Claude's Dashboard artifact framework — a document-store-backed architecture with reactive rendering via `dash.draw`.

**Google Stitch**
Used to design the dashboard's color system, typography, and motion spec, documented in `dashboard/design_system.md` for visual consistency across both front ends.

**Docker / docker-compose**
Lets the whole project — pipeline regeneration and the React dashboard — run with one command and no local Node/Python install (see [Running it with Docker](#running-it-with-docker)).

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

## ✦ Requirements

| Requirement | | Needed for | Real-world parallel |
|---|---|---|---|
| ![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white) | 🐍 | Running the generation/cleaning/forecasting pipeline | The same Python stack most analytics/ML teams run their nightly batch jobs on |
| ![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white) | 🟢 | Building and running the React webapp | Standard front-end tooling behind any internal ops dashboard |
| ![SQLite](https://img.shields.io/badge/SQLite-bundled-003B57?logo=sqlite&logoColor=white) | 🗄️ | Running the business-question SQL — ships with Python, no server to install | A lightweight local/staging database before a query gets promoted to Postgres/Snowflake |
| ![Docker](https://img.shields.io/badge/Docker-optional-2496ED?logo=docker&logoColor=white) | 🐳 | Running the whole project with zero local setup | How most teams ship a reproducible analytics stack to a new teammate's laptop on day one |
| 💾 | — | ~50 MB free disk for the generated dataset; no GPU required | — |

> Pick one path: install Python + Node locally (below), or skip both and use
> [Docker](#running-it-with-docker) instead.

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

## ✦ Contributing

Contributions, bug reports, and suggestions are welcome.

| Step | | What to do |
|---|---|---|
| 1 | 🍴 **Fork** | Fork the repo and clone it locally |
| 2 | 🌿 **Branch** | Create a feature branch — `git checkout -b feature/your-idea` |
| 3 | 🧪 **Test** | Re-run the pipeline (`scripts/`) and/or `npm run dev` in `webapp/` to confirm nothing's broken |
| 4 | ✏️ **Commit** | Use clear, descriptive commit messages |
| 5 | 📬 **Pull request** | Open a PR describing what changed and why |

> Found a bug or have an idea for a new analysis/tab? Open an
> [issue](../../issues) first for anything non-trivial, so it can be
> discussed before you put in the work.

## ✦ Documentation

| Doc | | Covers |
|---|---|---|
| [`README.md`](README.md) | 📘 | This file — project overview, setup, architecture |
| [`dashboard/design_system.md`](dashboard/design_system.md) | 🎨 | Color system, typography, and motion spec (Stitch-authored) |
| [`dashboard/architecture.svg`](dashboard/architecture.svg) | 🏗️ | Visual pipeline/architecture diagram |
| [`sql/business_questions.sql`](sql/business_questions.sql) | 🗃️ | The six core SQL business queries, commented |
| Methodology tab (in-app) | 📝 | Data sources, definitions, and what's real vs. modeled — see [Dashboard features](#dashboard-features) |
| Script docstrings (`scripts/*.py`) | 🐍 | Inline documentation for each pipeline stage |

## ✦ Acknowledgements

| | Credit | For |
|---|---|---|
| 🤖 | [Claude](https://claude.com) (Anthropic) | Dashboard artifact runtime powering the reference dashboard, and build assistance throughout this project |
| 🎨 | Google Stitch | Color system, typography, and motion spec design |
| ⚛️ | [React](https://react.dev), [Vite](https://vitejs.dev), [Recharts](https://recharts.org) | The standalone webapp's front-end stack |
| 📊 | [D3.js](https://d3js.org) | Charting in the original reference dashboard |
| 🐼 | [pandas](https://pandas.pydata.org), [NumPy](https://numpy.org) | The entire data generation, cleaning, and forecasting pipeline |
| 🐳 | [Docker](https://www.docker.com) | One-command reproducibility |

## ✦ License

<p align="left">
  <img src="https://img.shields.io/badge/license-MIT-1E3A8A" alt="license MIT">
</p>

This project is licensed under the **MIT License** — see [`LICENSE`](LICENSE)
for the full text. In short: you're free to use, copy, modify, and
distribute this project, including for commercial purposes, as long as the
original copyright notice is retained.
