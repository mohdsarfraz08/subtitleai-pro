# SubtitleAI Pro — Project Overview

See the full description artifact for the complete project overview.
This file mirrors the artifact at: C:\Users\mdsar\.gemini\antigravity\brain\9021927b-54e0-46ca-abde-6d35785768a7\PROJECT_OVERVIEW.md

---

## What Is This Extension?

**SubtitleAI Pro** is a Chrome Extension that overlays translated subtitles on any HTML5 video in the user's chosen language.

## Revenue Model
- **Primary**: Display ads in Side Panel (ExtAds, CPM/CPC)
- **Secondary**: Pro subscription ($2.99/month via ExtensionPay + Stripe)

## Compliance Strategy
- Ads NEVER injected into video overlay or host pages
- Only in our own extension Side Panel UI
- Minimum permissions, no PII collection

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend (Overlay) | Vanilla JS + CSS |
| Frontend (Side Panel) | React 18 + Vite |
| Background Worker | Chrome Service Worker (MV3) |
| Local Cache | chrome.storage.local |
| Translation Tier 1 | Google Translate Web API (free) |
| Translation Tier 2 | Gemini Flash Lite (GenAI SDK) |
| Translation Tier 3 (Pro) | Gemini Pro / OpenAI Whisper |
| Payments | ExtensionPay (Stripe) |
| Ads | ExtAds SDK |

