import { NextRequest, NextResponse } from "next/server";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

// Best-effort in-memory limiter for single-instance runtimes.
const rateStore = new Map<string, { count: number; resetAt: number }>();

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
}

function isValidEmail(email: string): boolean {
  if (email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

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

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return NextResponse.json(
      { ok: false, error: "Invalid request structure." },
      { status: 422 }
    );
  }

  const record = parsed as Record<string, unknown>;
  const name = typeof record.name === "string" ? stripControlChars(record.name) : "";
  const email = typeof record.email === "string" ? stripControlChars(record.email) : "";
  const message =
    typeof record.message === "string"
      ? record.message.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim()
      : "";

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 100) {
    fieldErrors.name = "Name must be between 2 and 100 characters.";
  }
  if (!isValidEmail(email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }
  if (message.length < 10 || message.length > 2000) {
    fieldErrors.message = "Message must be between 10 and 2000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, error: "Validation failed.", fields: fieldErrors },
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
