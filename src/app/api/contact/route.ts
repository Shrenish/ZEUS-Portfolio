import { NextRequest, NextResponse } from "next/server";
import { validateContactPayload } from "@/lib/contactValidation";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

// Best-effort in-memory limiter for single-instance runtimes.
// For multi-instance serverless deployments, replace with a shared store (e.g., Upstash Redis).
const rateStore = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") ?? "local";
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const current = rateStore.get(key);
  if (!current || now >= current.resetAt) {
    rateStore.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  current.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const clientKey = getClientKey(req);
  if (!checkRateLimit(clientKey)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Payload too large." },
      { status: 413 }
    );
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to read request body." },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Payload too large." },
      { status: 413 }
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateContactPayload(parsed);
  if (!validation.valid) {
    return NextResponse.json(
      { ok: false, error: "Validation failed.", fields: validation.fields },
      { status: 422 }
    );
  }

  // Email delivery service is not configured yet: never fabricate a 200 success.
  return NextResponse.json(
    {
      ok: false,
      configured: false,
      fallback: "mailto",
      error: "Direct server email delivery is not configured. Opening mailto fallback.",
    },
    { status: 501 }
  );
}
