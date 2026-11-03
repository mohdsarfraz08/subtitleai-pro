# API Contracts — SubtitleAI Pro
## Message Passing Reference

All inter-zone communication uses `chrome.runtime.sendMessage`.

---

### TRANSLATE_CHUNK
**Sender:** `content/index.ts`  
**Receiver:** `background/index.ts`

**Request:**
```json
{
  "action": "TRANSLATE_CHUNK",
  "payload": {
    "text": "Subtitle text accumulated over 4 seconds",
    "targetLang": "es",
    "videoId": "dQw4w9WgXcQ"
  }
}
```

**Response:**
```json
{
  "action": "TRANSLATION_RESULT",
  "payload": {
    "originalText": "Subtitle text accumulated over 4 seconds",
    "translatedText": "Texto de subtítulo acumulado durante 4 segundos",
    "tier": 1,
    "fromCache": false
  }
}
```

---

### GET_SETTINGS / SETTINGS_RESULT
**Sender:** Any zone  
**Receiver:** `background/index.ts`

**Request:**
```json
{ "action": "GET_SETTINGS" }
```

**Response:**
```json
{
  "action": "SETTINGS_RESULT",
  "payload": {
    "targetLanguage": "es",
    "fontSize": 18,
    "enabled": true,
    "preferredTier": 1
  }
}
```

---

### UPDATE_SETTINGS
**Sender:** `sidepanel/App.tsx`  
**Receiver:** `background/index.ts`

```json
{
  "action": "UPDATE_SETTINGS",
  "payload": { "targetLanguage": "fr", "fontSize": 20 }
}
```

---

### CHECK_PRO_STATUS / PRO_STATUS_RESULT
```json
{ "action": "CHECK_PRO_STATUS" }
```
→
```json
{ "action": "PRO_STATUS_RESULT", "payload": { "isPro": false } }
```

---

### OPEN_PAYMENT_PAGE
**Sender:** `sidepanel/components/ProUpgrade.tsx`  
**Receiver:** `background/index.ts` (calls `extpay.openPaymentPage()`)

```json
{ "action": "OPEN_PAYMENT_PAGE" }
```

---

## FastAPI Proxy Contracts (Optional)

### POST /translate
```json
// Request body
{ "text": "...", "target_lang": "es" }

// Response
{ "translated_text": "..." }
```

### GET /health
```json
{ "status": "ok" }
```

