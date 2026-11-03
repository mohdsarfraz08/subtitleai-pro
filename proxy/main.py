"""
proxy/main.py — Optional FastAPI proxy for hiding API keys.

This microservice acts as a relay between the Chrome extension and the
Google Gemini API. Deploy it on Vercel, Koyeb, or Render (all free tiers).

When to use this:
- When you need to hide your Gemini API key from extension code
- When you want server-side rate limiting or request logging
- For the Pro tier with paid API usage that must stay secure

Endpoints:
- POST /translate   — Translate text via Gemini Flash Lite
- GET  /health      — Health check

Deploy: `vercel deploy` from the /proxy directory
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
import os

app = FastAPI(title="SubtitleAI Pro Proxy", version="1.0.0")

# Allow requests only from Chrome extension origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["chrome-extension://*"],
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)

# Configure Gemini with the server-side API key
genai.configure(api_key=os.environ["GEMINI_API_KEY"])

MODEL = genai.GenerativeModel(
    model_name="gemini-1.5-flash-8b",
    system_instruction=(
        "You are a professional subtitle translator. "
        "Output ONLY the translated text. No explanations."
    ),
)


class TranslateRequest(BaseModel):
    text: str
    target_lang: str


class TranslateResponse(BaseModel):
    translated_text: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/translate", response_model=TranslateResponse)
async def translate(req: TranslateRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    if len(req.text) > 2000:
        raise HTTPException(status_code=400, detail="Text too long (max 2000 chars)")

    try:
        prompt = f"Translate to {req.target_lang}:\n\n{req.text}"
        result = MODEL.generate_content(prompt)
        return TranslateResponse(translated_text=result.text.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

