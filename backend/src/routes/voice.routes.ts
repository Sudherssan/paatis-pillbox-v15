import { Router, Request, Response } from "express";

const router = Router();
const MAX_TEXT_LENGTH = 700;
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 8;
const windows = new Map<string, { startedAt: number; count: number }>();

router.post("/reminder", async (req: Request, res: Response) => {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  const language = req.body?.language === "ta" ? "ta" : req.body?.language === "en" ? "en" : "";
  const voiceId = language === "ta"
    ? (process.env.ELEVENLABS_TAMIL_VOICE_ID || process.env.ELEVENLABS_VOICE_ID)?.trim()
    : language === "en"
      ? (process.env.ELEVENLABS_ENGLISH_VOICE_ID || process.env.ELEVENLABS_VOICE_ID)?.trim()
      : process.env.ELEVENLABS_VOICE_ID?.trim();
  const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";
  if (!apiKey || !voiceId) {
    return res.status(503).json({ success: false, message: "ElevenLabs is not configured for this language. Check ELEVENLABS_API_KEY and the matching voice ID in backend/.env, then restart the backend." });
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (req.body?.language !== undefined && !["ta", "en"].includes(req.body.language)) return res.status(400).json({ success: false, message: "Language must be ta or en." });
  if (!text) return res.status(400).json({ success: false, message: "Reminder text is required." });
  if (text.length > MAX_TEXT_LENGTH) return res.status(400).json({ success: false, message: `Reminder text must be ${MAX_TEXT_LENGTH} characters or fewer.` });

  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const previous = windows.get(key);
  const current = !previous || now - previous.startedAt >= WINDOW_MS ? { startedAt: now, count: 0 } : previous;
  if (current.count >= MAX_REQUESTS) return res.status(429).json({ success: false, message: "Voice reminder limit reached. Please wait one minute." });
  current.count += 1;
  windows.set(key, current);
  if (windows.size > 1000) for (const [client, value] of windows) if (now - value.startedAt >= WINDOW_MS) windows.delete(client);

  try {
    const providerResponse = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: { stability: 0.58, similarity_boost: 0.78, style: 0.15, use_speaker_boost: true },
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!providerResponse.ok) {
      const detail = (await providerResponse.text().catch(() => "")).slice(0, 300);
      console.error("ElevenLabs provider error", providerResponse.status, detail);
      let providerError: { detail?: { code?: string; message?: string; type?: string } } | null = null;
      try { providerError = JSON.parse(detail); } catch { /* Provider may return plain text. */ }
      const code = providerError?.detail?.code || "";
      const providerMessage = providerError?.detail?.message || "";
      let status = 502;
      let message = "ElevenLabs could not generate audio. Check the selected voice, model and account access.";
      if (providerResponse.status === 401) {
        status = 401;
        message = "ElevenLabs rejected the API key. Check the key in backend/.env.";
      } else if (providerResponse.status === 402 || code === "paid_plan_required") {
        status = 402;
        message = "This ElevenLabs voice requires a paid plan for API use. Choose an API-eligible voice or upgrade the ElevenLabs plan.";
      } else if (providerResponse.status === 403) {
        status = 403;
        message = "ElevenLabs denied access to this voice. Check that the voice belongs to your account and is available through the API.";
      } else if (providerResponse.status === 404) {
        status = 404;
        message = "ElevenLabs could not find this voice ID. Check the matching language voice ID in backend/.env.";
      } else if (providerResponse.status === 422) {
        status = 422;
        message = "ElevenLabs rejected the model or voice settings. Check ELEVENLABS_MODEL_ID and the selected voice.";
      } else if (providerResponse.status === 429) {
        status = 429;
        message = "ElevenLabs quota or rate limit reached. Check your account usage and try again later.";
      }
      console.error("ElevenLabs provider error", providerResponse.status, code || "unknown_code", providerMessage || detail);
      return res.status(status).json({ success: false, message, providerStatus: providerResponse.status, providerCode: code || undefined });
    }
    const audio = Buffer.from(await providerResponse.arrayBuffer());
    res.status(200).set({ "Content-Type": "audio/mpeg", "Content-Length": String(audio.length), "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }).send(audio);
  } catch (error) {
    console.error("ElevenLabs connection failed", error);
    return res.status(502).json({ success: false, message: "Could not connect to ElevenLabs. Check internet access and try again." });
  }
});

export default router;
