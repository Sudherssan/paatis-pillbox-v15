import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 700;

export async function POST(request: NextRequest) {
  const backendUrl = (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000")
    .trim()
    .replace(/\/$/, "");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Request body must be valid JSON." }, { status: 400 });
  }

  const input = body as { text?: unknown; language?: unknown };
  const language = input?.language;
  const text = typeof input?.text === "string" ? input.text.trim() : "";
  if (language !== "en" && language !== "ta") {
    return NextResponse.json({ success: false, message: "Language must be en or ta." }, { status: 400 });
  }
  if (!text) {
    return NextResponse.json({ success: false, message: "Reminder text is required." }, { status: 400 });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json({ success: false, message: `Reminder text must be ${MAX_TEXT_LENGTH} characters or fewer.` }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${backendUrl}/api/voice/reminder`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "audio/mpeg, application/json" },
      body: JSON.stringify({ text, language }),
      cache: "no-store",
      signal: AbortSignal.timeout(35_000),
    });

    if (!upstream.ok) {
      const payload = await upstream.json().catch(() => null);
      return NextResponse.json(
        { success: false, message: payload?.message || `Voice service returned HTTP ${upstream.status}.`, providerStatus: payload?.providerStatus, providerCode: payload?.providerCode },
        { status: upstream.status, headers: { "Cache-Control": "no-store" } },
      );
    }

    const audio = await upstream.arrayBuffer();
    if (!audio.byteLength) {
      return NextResponse.json({ success: false, message: "Voice service returned an empty audio file." }, { status: 502 });
    }
    return new NextResponse(audio, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "audio/mpeg",
        "Content-Length": String(audio.byteLength),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Voice proxy error:", error);
    return NextResponse.json(
      { success: false, message: error instanceof Error && error.name === "TimeoutError" ? "Voice service timed out. Please try again." : "Could not reach the voice backend. Check that it is running and BACKEND_API_URL is correct." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
