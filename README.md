# BPM Tap

> Tap to the beat — get the tempo instantly.

**Live:** https://bpm-tap-ten.vercel.app

A minimal, keyboard-friendly BPM (Beats Per Minute) counter. Click the button or press **Space** in sync with any music; the app averages your last 8 tap intervals and displays the tempo in real time. Built with vanilla TypeScript and Vite.

![BPM Tap preview](./public/og-image.svg)

---

## Features

- **Tap to measure tempo** — click the button or press `Space`
- **Rolling 8-tap average** — smooths out accidental mis-taps
- **Confidence meter** — fills as your tap timing becomes more consistent
- **Pulse ring** — beats automatically at the detected BPM so you can verify visually
- **Auto-reset** — clears after 3 seconds of silence (or press `R` / `Escape`)
- **Keyboard shortcuts** — `Space` to tap, `R` / `Escape` to reset
- **Fully responsive** — works on desktop, tablet, and mobile

---

## Tech Stack

| Layer       | Tool                         |
|-------------|------------------------------|
| Language    | TypeScript (strict mode)     |
| Bundler     | Vite 5                       |
| Styling     | Vanilla CSS with custom properties |
| Fonts       | Big Shoulders Display · Syne (Google Fonts) |
| Runtime     | Vanilla JS — zero dependencies |

---

## Getting Started

**Prerequisites:** Node.js 18+

```bash
# Clone
git clone https://github.com/fepucinelli/bpm-tap.git
cd bpm-tap

# Install
npm install

# Run dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Available Scripts

| Script            | Description                            |
|-------------------|----------------------------------------|
| `npm run dev`     | Start Vite development server          |
| `npm run build`   | Type-check + production build          |
| `npm run preview` | Preview the production build locally   |
| `npm run typecheck` | Run `tsc --noEmit` without building  |

---

## Project Structure

```
bpm-tap/
├── public/
│   ├── favicon.svg          # SVG favicon (all browsers)
│   ├── og-image.svg         # Open Graph / social preview image
│   ├── site.webmanifest     # PWA manifest
│   └── robots.txt
├── src/
│   ├── bpm.ts               # BPMCalculator class — pure logic, no DOM
│   ├── main.ts              # UI controller — DOM, events, animations
│   └── style.css            # Full design system with CSS custom properties
├── index.html               # App shell with SEO meta tags
├── package.json
└── tsconfig.json
```

---

## How BPM Is Calculated

1. Each tap records a `performance.now()` timestamp.
2. Up to the last **8 timestamps** are kept (older ones are discarded).
3. The intervals between consecutive taps are averaged.
4. `BPM = 60 000 / averageIntervalMs`, rounded to the nearest integer.
5. A **confidence score** (0–1) is derived from the coefficient of variation of the intervals — the lower the spread, the higher the confidence.

---

## Design

**Aesthetic:** *Cosmic Synthesizer* — deep space navy meets retro synthesizer UI.

- **Colors:** `#03050e` void black · `#7c3aed` electric violet · `#a78bfa` purple glow
- **Typography:** [Big Shoulders Display 900](https://fonts.google.com/specimen/Big+Shoulders+Display) for the BPM readout · [Syne 700](https://fonts.google.com/specimen/Syne) for UI text
- **Background:** Procedurally generated star field (120 stars) + multi-layer nebula gradients
- **Button:** Three-layer radial gradient with dynamic box-shadow glow on press
- **Pulse ring:** CSS animation whose `animation-duration` is set in JS to `60000 / bpm` ms

---

## License

MIT © [Felipe Pucinelli](https://github.com/fepucinelli)
