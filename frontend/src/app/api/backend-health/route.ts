import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "")
    .trim()
    .replace(/\/$/, "");

  if (!baseUrl) {
    return NextResponse.json(
      { success: false, message: "Set BACKEND_API_URL in frontend/.env.local." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const response = await fetch(`${baseUrl}/api/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.success) {
      return NextResponse.json(
        { success: false, message: payload?.message || `Backend returned HTTP ${response.status}.` },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(
      { success: false, message: "Could not reach the backend. Check that it is running and BACKEND_API_URL is correct." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
