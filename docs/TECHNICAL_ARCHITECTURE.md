# SubtitleAI Pro — Technical Architecture
## System Design & Engineering Reference

---

## Step 1: System Architecture Overview

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CHROME BROWSER                                  │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                     VIDEO HOST PAGE (e.g. YouTube)               │  │
│  │                                                                  │  │
│  │   ┌─────────────────────────────────────────────────────────┐   │  │
│  │   │  content.js (injected)                                  │   │  │
│  │   │  ┌─────────────┐   ┌────────────────────────────────┐  │   │  │
│  │   │  │  subtitle    │   │  video-overlay.js              │  │   │  │
│  │   │  │  scraper.js  │──▶│  Injects <div> over <video>   │  │   │  │
│  │   │  └──────┬───────┘   └────────────────────────────────┘  │   │  │
│  │   └─────────┼───────────────────────────────────────────────┘   │  │
│  │             │ chrome.runtime.sendMessage                         │  │
│  └─────────────┼────────────────────────────────────────────────────┘  │
│                │                                                         │
│  ┌─────────────▼──────────────────────────────────────────────────────┐ │
│  │               background.js (Service Worker / MV3)                 │ │
│  │                                                                    │ │
│  │  ┌──────────────┐  ┌─────────────────┐  ┌──────────────────────┐ │ │
│  │  │ Cache Manager│  │ Translation     │  │ Auth / Payment       │ │ │
│  │  │ (storage.local│  │ Orchestrator    │  │ Manager              │ │ │
│  │  │  + TTL logic)│  │ (Tier 1/2/3)   │  │ (ExtensionPay)       │ │ │
│  │  └──────────────┘  └────────┬────────┘  └──────────────────────┘ │ │
│  └───────────────────────────── ┼──────────────────────────────────────┘ │
│                                 │                                         │
│         ┌───────────────────────┼──────────────────────────┐             │
│         │                       ▼                          │             │
│         │  Tier 1: translate.googleapis.com (FREE, no key) │             │
│         │  Tier 2: generativelanguage.googleapis.com       │             │
│         │          (Gemini Flash Lite – free tier)         │             │
│         │  Tier 3: OpenAI Whisper / Gemini Pro (Pro users) │             │
│         └───────────────────────────────────────────────────┘            │
│                                                                           │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                  SIDE PANEL  (sidepanel.html)                    │   │
│  │                                                                  │   │
│  │  ┌────────────────┐  ┌──────────────────┐  ┌─────────────────┐ │   │
│  │  │  Settings UI   │  │  Ad Container    │  │  Pro Upgrade UI │ │   │
│  │  │  (lang, font,  │  │  (ExtAds SDK –   │  │  (ExtensionPay) │ │   │
│  │  │  AI tier)      │  │   Free tier only)│  └─────────────────┘ │   │
│  │  └────────────────┘  └──────────────────┘                      │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌────────────────┐                                                       │
│  │  popup.html    │ ──▶ Redirects to Side Panel (minimal UI)             │
│  └────────────────┘                                                       │
└───────────────────────────────────────────────────────────────────────────┘

            Optional — Only if API key hiding is needed:

         ┌──────────────────────────────────────────────────┐
         │         FastAPI Proxy (Vercel / Koyeb free tier)  │
         │  POST /translate  →  calls Gemini API with key   │
         │  Returns translated text                          │
         └──────────────────────────────────────────────────┘
```

---

## Step 2: Folder Structure

```
extension/
│
├── 📄 manifest.json                  # MV3 manifest — declares all permissions, scripts, panels
├── 📄 package.json                   # workspace config & scripts
├── 📄 vite.config.ts                 # Vite + CRXJS build config
├── 📄 tsconfig.json                  # TypeScript root config
├── 📄 .env.example                   # Template for API keys (never committed)
├── 📄 .gitignore
│
├── 📁 src/
│   │
│   ├── 📁 background/                # Service Worker (background.js)
│   │   ├── index.ts                  # Entry point — registers all listeners
│   │   ├── cache.ts                  # chrome.storage.local cache manager with TTL
│   │   ├── translator.ts             # Tier orchestrator: picks Tier 1/2/3
│   │   ├── tier1-google.ts           # Free Google Translate web API caller
│   │   ├── tier2-gemini.ts           # Gemini Flash Lite integration (GenAI SDK)
│   │   ├── tier3-pro.ts              # Pro tier: Gemini Pro / Whisper
│   │   ├── payment.ts                # ExtensionPay subscription check
│   │   └── types.ts                  # Shared TS interfaces for background
│   │
│   ├── 📁 content/                   # Injected into video host pages
│   │   ├── index.ts                  # Entry — mounts scraper + overlay on page load
│   │   ├── scraper.ts                # Platform-specific subtitle DOM scraper
│   │   ├── overlay.ts                # Injects and controls the subtitle overlay div
│   │   ├── batcher.ts                # Accumulates 3–5s subtitle chunks before sending
│   │   └── platforms/                # Per-platform scraping strategies
│   │       ├── youtube.ts
│   │       ├── netflix.ts
│   │       └── generic.ts            # Fallback: finds any <track> or <video> element
│   │
│   ├── 📁 sidepanel/                 # React app for the Chrome Side Panel
│   │   ├── index.html
│   │   ├── main.tsx                  # React entry point
│   │   ├── App.tsx                   # Root component with routing
│   │   ├── 📁 components/
│   │   │   ├── LanguageSelector.tsx  # Dropdown: 100+ languages
│   │   │   ├── FontSizeControl.tsx   # Slider for overlay font size
│   │   │   ├── AiTierSelector.tsx    # Free/Pro AI tier toggle
│   │   │   ├── AdContainer.tsx       # Renders ExtAds SDK (hidden for Pro)
│   │   │   └── ProUpgrade.tsx        # ExtensionPay upgrade CTA
│   │   ├── 📁 hooks/
│   │   │   ├── useSettings.ts        # Reads/writes settings to chrome.storage.sync
│   │   │   └── usePayment.ts         # Checks Pro subscription status
│   │   └── 📁 styles/
│   │       └── sidepanel.css
│   │
│   ├── 📁 popup/                     # Minimal popup — redirects to side panel
│   │   ├── popup.html
│   │   ├── popup.ts
│   │   └── popup.css
│   │
│   └── 📁 shared/                    # Shared constants/types across all zones
│       ├── constants.ts              # Message action names, cache TTL, etc.
│       ├── types.ts                  # Global TS interfaces
│       └── languages.ts              # Full language list (ISO 639-1 codes + names)
│
├── 📁 public/                        # Static assets (icons, fonts)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
│
├── 📁 styles/                        # Global injected CSS
│   └── overlay.css                   # Video overlay styles (injected via manifest)
│
├── 📁 proxy/                         # Optional FastAPI microservice
│   ├── main.py                       # FastAPI app — /translate endpoint
│   ├── requirements.txt
│   └── vercel.json                   # Vercel deployment config
│
├── 📁 docs/                          # Living developer documentation
│   ├── TECHNICAL_ARCHITECTURE.md     # This file (technical design)
│   ├── PROJECT_OVERVIEW.md           # Product & monetization description
│   ├── DEVLOG.md                     # Step-by-step change log
│   └── API_CONTRACTS.md              # Message passing contracts between zones
│
└── 📁 tests/                         # Unit + integration tests
    ├── background/
    └── content/
```

