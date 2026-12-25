# V14 — Separate Tamil and English ElevenLabs voices

- Patient dashboard now sends `language: "ta"` or `language: "en"` with each voice request.
- Backend selects `ELEVENLABS_TAMIL_VOICE_ID` or `ELEVENLABS_ENGLISH_VOICE_ID` accordingly.
- Keeps `ELEVENLABS_VOICE_ID` as a legacy fallback for requests without a language.
- Rejects unsupported language values and returns a clear configuration error when the selected voice ID is missing.
- Health endpoint reports ElevenLabs configured only when an API key and both language voices (or a legacy fallback) are present.
- API key remains backend-only.
