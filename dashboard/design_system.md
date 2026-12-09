---
name: "RideOps Analytics"
description: "Minimal, data-dense SaaS operations design system for real-time ride-hailing fleet, dispatch, and marketplace health analytics."
---

## Overview

RideOps Analytics is a precision operations console built for ride-hailing dispatchers, city operations leads, and marketplace analysts. The interface channels the quiet clarity of Linear paired with the structured analytical rigor of Stripe Dashboard—prioritizing scannability, calm neutrality, and zero visual clutter.

Every surface is engineered to keep high-frequency telemetry, fleet utilization metrics, and anomaly alerts effortless to parse at a glance. Color is used with strict discipline: neutral off-white and deep charcoal grounds carry the layout, a single indigo accent anchors primary data series and interactive focus, burnt-orange is reserved exclusively for warning and anomaly states, and soft green signals positive or equitable marketplace balance. Both light and dark modes share identical layout geometry and information hierarchy.

## Colors

The palette pairs neutral off-white and charcoal grounds with a disciplined semantic accent system.

- **Indigo Accent (`#4F46E5`):** The single primary accent for primary data series, active navigation states, and primary interactive controls. Paired with accessible `primary` text/fill roles in light and dark modes.
- **Burnt-Orange (`#EA580C`):** Reserved strictly for warning, surge-anomaly, and SLA-breach states—never used for decorative highlights.
- **Positive Green:** Soft, legible green tones reserved for equitable supply/demand balance, completed SLA targets, and positive period-over-period deltas.
- **Surfaces & Hairline Borders:** Crisp white cards (`#FFFFFF`) on off-white canvas (`#FBF8FF`) in light mode, and layered charcoal panels (`#1A1B22`, `#1E1F26`) on deep charcoal (`#12131A`) in dark mode, separated by 1px hairline `outline-variant` borders.

```yaml
colors:
  indigo-accent: "#4F46E5"
  burnt-orange: "#EA580C"
  positive-green: "#16A34A"
  light:
    primary: "#3525CD"
    on-primary: "#FFFFFF"
    primary-container: "#4F46E5"
    on-primary-container: "#DAD7FF"
    secondary: "#5E5E67"
    on-secondary: "#FFFFFF"
    secondary-container: "#E0DEE9"
    on-secondary-container: "#62626B"
    tertiary: "#005522"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#00702F"
    on-tertiary-container: "#78F591"
    error: "#A73A00"
    on-error: "#FFFFFF"
    error-container: "#FFDBCE"
    on-error-container: "#7F2B00"
    background: "#FBF8FF"
    on-background: "#1A1B22"
    surface: "#FBF8FF"
    surface-dim: "#DAD9E3"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F2FD"
    surface-container: "#EEEDF7"
    surface-container-high: "#E8E7F1"
    surface-container-highest: "#E3E1EC"
    on-surface: "#1A1B22"
    surface-variant: "#E3E0F4"
    on-surface-variant: "#464555"
    outline: "#777587"
    outline-variant: "#C7C4D8"
    inverse-surface: "#2F3038"
    inverse-on-surface: "#F1EFFA"
    inverse-primary: "#C3C0FF"
    warning: "#A73A00"
    on-warning: "#FFFFFF"
    warning-container: "#FFDBCE"
    on-warning-container: "#370E00"
    positive: "#006E2D"
    on-positive: "#FFFFFF"
    positive-container: "#C5FFC8"
    on-positive-container: "#002109"
  dark:
    primary: "#C3C0FF"
    on-primary: "#1D00A5"
    primary-container: "#4F46E5"
    on-primary-container: "#DAD7FF"
    secondary: "#C7C5D0"
    on-secondary: "#2F3038"
    secondary-container: "#46464F"
    on-secondary-container: "#B5B4BE"
    tertiary: "#62DF7D"
    on-tertiary: "#003914"
    tertiary-container: "#00702F"
    on-tertiary-container: "#78F591"
    error: "#FFB599"
    on-error: "#5A1C00"
    error-container: "#7F2B00"
    on-error-container: "#FFDBCE"
    background: "#12131A"
    on-background: "#E3E1EC"
    surface: "#12131A"
    surface-dim: "#12131A"
    surface-bright: "#383941"
    surface-container-lowest: "#0D0E15"
    surface-container-low: "#1A1B22"
    surface-container: "#1E1F26"
    surface-container-high: "#292931"
    surface-container-highest: "#33343C"
    on-surface: "#E3E1EC"
    surface-variant: "#464555"
    on-surface-variant: "#C7C4D8"
    outline: "#918FA1"
    outline-variant: "#464555"
    inverse-surface: "#E3E1EC"
    inverse-on-surface: "#2F3038"
    inverse-primary: "#4D44E3"
    warning: "#FFB599"
    on-warning: "#5A1C00"
    warning-container: "#7F2B00"
    on-warning-container: "#FFDBCE"
    positive: "#62DF7D"
    on-positive: "#003914"
    positive-container: "#005320"
    on-positive-container: "#7FFC97"
```

## Typography

RideOps Analytics pairs an editorial serif with a crisp humanist sans-serif and a monospaced companion:

- **Crimson Pro (`headline` / KPI Display):** Used for page titles and large KPI figures, giving executive metrics editorial authority without sacrificing numeric legibility. Always paired with `font-feature-settings: "tnum"` (`tabular-nums`) for KPI figures.
- **Lato (`body` / UI):** A warm, open-aperture humanist sans-serif for navigation, card titles, form controls, chart axes, and table labels.
- **Spline Sans Mono (`mono`):** Used for tabular data columns, trip IDs, timestamps, coordinates, and delta badges so digits align vertically across every row.

```yaml
typography:
  display-lg:
    fontFamily: "Crimson Pro"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.75px
    fontFeature: "tnum"
  display-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
    fontFeature: "tnum"
  headline-lg:
    fontFamily: "Crimson Pro"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.5px
    fontFeature: "tnum"
  headline-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
    fontFeature: "tnum"
  headline-md:
    fontFamily: "Crimson Pro"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
    fontFeature: "tnum"
  title-lg:
    fontFamily: "Lato"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Lato"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Lato"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Lato"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Lato"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
    fontFeature: "tnum"
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
    fontFeature: "tnum"
```

## Layout & Spacing

The dashboard uses a **12-column fluid grid** with a fixed `240px` left navigation rail on desktop (`>= 1024px`), collapsing to a top bar and slide-over drawer on tablet (`768px–1023px`) and mobile (`< 768px`). Light and dark modes share the exact same layout grid, card proportions, and spacing rhythm.

A strict **4px/8px base spacing scale** governs all internal card padding (`20px–24px` generous internal padding) and grid gutters (`16px` between cards, `24px` between dashboard sections). Data tables support a **compact** density (`36px` row height) and **comfortable** density (`48px` row height).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  card-padding: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **1px hairline borders** (`outline-variant`) and subtle tonal contrast between the canvas background and card panels—never heavy drop shadows or 3D effects.

- **Resting Cards:** Flat `surface-container-lowest` (light) or `surface-container-low` (dark) panels with a `1px solid` hairline border and zero shadow.
- **Hover Elevation:** Interactive cards reveal a subtle, diffused shadow on hover (`0 4px 12px -2px rgba(18, 19, 26, 0.06)` in light mode; `0 4px 16px -2px rgba(0, 0, 0, 0.32)` in dark mode) paired with a crisp border shift.
- **Charts & Visualizations:** Simple bar and line charts with muted horizontal gridlines (`1px` dashed or low-opacity `outline-variant`), zero 3D effects, zero heavy chart borders, and crisp floating tooltips on hover.

## Shapes

Cards and primary containers use **12px rounded corners** (`md: 12px`), balancing technical precision with approachability. Compact controls such as buttons, inputs, and table rows use **8px** (`DEFAULT: 8px`), while status pills and filter chips use full pill rounding (`full: 9999px`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, fast, and purposeful—supporting high-frequency operational workflows without slowing down the operator. Hover states and card shadow transitions settle in `120ms`, tooltips appear in `100ms`, and drawers or modal panels enter over `220ms` with a decelerating curve. Chart bars and lines animate gently on initial load only; nothing loops or bounces, and `prefers-reduced-motion` disables non-essential transitions.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  tooltip-enter:
    duration: 100ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Concise, factual, and operational. Report what changed and where action is needed without conversational filler ("Surge anomaly in Midtown (+42%)" rather than "Heads up! Looks like Midtown is getting busy!").
- **Capitalisation:** Sentence case for all headings, card titles, button labels, and table headers (`Active drivers`, `Export CSV`, `Average wait time`).
- **Terminology:** Use consistent domain terms: *Trips* (not rides or journeys), *Drivers* (not partners), *Zones* (not regions), *Wait time* (not ETA delay), *Anomaly* (for burnt-orange warning states).
- **Numbers & Units:** Always use tabular numerals (`tabular-nums`). Format percentages to one decimal (`94.2%`), durations in `m s` (`3m 42s`), and currency with two decimals (`$18.40`). Relative timestamps use compact units (`2m ago`, `14:32 UTC`).
- **Empty & Error States:** State what is missing and offer a single direct recovery action (`No anomalies detected in the selected window.` or `Telemetry feed paused — Retry connection`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
