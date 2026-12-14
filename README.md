# AgroVision

Botanical intelligence for every field. AgroVision is an AgriTech web app for growers. It offers leaf-photo disease assessment, weather-driven disease-risk alerts, an agronomy assistant, a disease knowledge library, a marketplace, and a growth journal. The interface is available in **English, हिन्दी and বাংলা**.

Built with **Next.js 16 (App Router) · TypeScript · Tailwind CSS v4**. The only runtime dependency beyond Next/React is `@anthropic-ai/sdk`, which is optional and used only by the live assistant.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Requires Node 20+. Optional integrations are configured through `.env.local` (see `.env.example`).

## Pages

| Route | What it does |
| --- | --- |
| `/` | Landing page |
| `/login` | Sign in / sign up / continue as guest (demo auth, stored on the device) |
| `/dashboard` | Farm health score, KPIs, live weather, top disease risk, health trend, fields, recent scans, journal |
| `/diagnose` | Choose crop → upload/capture leaf photo → analyse |
| `/diagnose/[id]` | Result: likely condition, confidence, severity, affected area, alternatives, organic/chemical/cultural treatment, prevention |
| `/library`, `/library/[slug]` | Searchable disease & disorder library (filter by crop and type) |
| `/weather` | Live 7-day forecast, spray window, crop-specific disease-risk model, 48-hour humidity chart |
| `/assistant` | "Krishi" agronomy chat that uses your farm context |
| `/marketplace` | Catalogue with recommendations driven by your scans and crops, cart, demo checkout |
| `/journal` | Growth stages, activity timeline, scan history |
| `/profile` | Farmer and farm details, fields, soil, weather location, language |

## What is real and what is demo

AgroVision never presents simulated output as a real diagnosis.

- **Weather is live.** Forecasts come from [Open-Meteo](https://open-meteo.com), which is free and needs no key. If that service can't be reached, the app shows labelled sample data instead.
- **Disease risk** comes from a transparent rule-based model (`src/lib/services/weather.ts`). It compares the forecast's temperature, humidity, hours of leaf wetness and rain with each disease's known envelope. Every alert explains why it was raised.
- **Leaf diagnosis is a demo until you connect a model.** The built-in `DemoDiagnosisProvider` looks only at basic colour statistics computed in the browser, so it cannot identify a disease. Its results are marked *Demo* on every screen, with a disclaimer. Set `DIAGNOSIS_API_URL` to send images to a real model instead (contract in `.env.example`).
- **Assistant:** with no credentials it uses an offline responder that answers from the knowledge library. Set `ANTHROPIC_API_KEY` to switch it to Claude (`claude-opus-5-5`, with server-side refusal fallbacks enabled).
- **Accounts, profile, scans, journal and cart** are saved in `localStorage` (no backend). The marketplace is a demo: no payment is taken.

## Project structure

```
src/
  app/                  routes (landing, login, (app)/* with shared shell, api/*)
    api/diagnose        POST → DiagnosisProvider (demo or HTTP model)
    api/assistant       POST → Claude or offline knowledge-base responder
    api/weather         GET  → Open-Meteo, sample fallback
  components/           ui primitives, shell, landing, charts, scan, library
  lib/
    data/               diseases, crops & locations, products, images, seed data
    services/           diagnosis, weather + risk model, assistant (server-side)
    i18n/               EN / HI / BN dictionaries
    store.tsx           client state + localStorage persistence
    image-analysis.ts   in-browser downscaling and colour statistics
```

## Extending

- **Plug in an ML model:** implement the HTTP contract in `.env.example`, or add a provider class to `src/lib/services/diagnosis.ts`.
- **Add a disease:** add an entry to `src/lib/data/diseases.ts`. The library, risk model, assistant and recommendations pick it up automatically.
- **Add a language:** add a dictionary to `src/lib/i18n/dictionaries.ts`. Missing keys fall back to English.
- **Add a backend:** replace the setters in `src/lib/store.tsx` with API calls.

Photography is from Unsplash; the URLs are kept in one place, `src/lib/data/images.ts`.
