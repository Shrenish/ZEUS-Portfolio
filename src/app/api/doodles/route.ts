import { NextResponse } from "next/server";

export interface DoodleSubmission {
  id: string;
  author: string;
  message: string;
  dataUrl: string;
  createdAt: string;
  status: "new" | "viewed" | "archived";
}

// Server-side in-memory store (replace with database/object storage in production)
const DOODLE_STORE: DoodleSubmission[] = [];
const RATE_LIMIT_MS = 5000;
const LAST_SUBMIT = new Map<string, number>();

function isAuthorized(req: Request): boolean {
  const secret = process.env.ADMIN_DOODLE_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ doodles: DOODLE_STORE });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const now = Date.now();
  const prev = LAST_SUBMIT.get(ip) ?? 0;
  if (now - prev < RATE_LIMIT_MS) {
    return NextResponse.json(
      { error: "Please wait a moment before sending another doodle." },
      { status: 429 }
    );
  }

  let body: { author?: unknown; message?: unknown; dataUrl?: unknown };
  try {
    body = (await req.json()) as {
      author?: unknown;
      message?: unknown;
      dataUrl?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const dataUrl = typeof body.dataUrl === "string" ? body.dataUrl : "";
  if (!dataUrl.startsWith("data:image/png;base64,") || dataUrl.length > 500_000) {
    return NextResponse.json(
      { error: "Invalid or oversized PNG drawing." },
      { status: 422 }
    );
  }

  const author =
    typeof body.author === "string" ? body.author.trim().slice(0, 40) : "";
  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 200) : "";

  const entry: DoodleSubmission = {
    id: `doodle_${now}_${Math.random().toString(36).slice(2, 7)}`,
    author: author || "Visitor",
    message,
    dataUrl,
    createdAt: new Date(now).toISOString(),
    status: "new",
  };

  DOODLE_STORE.unshift(entry);
  if (DOODLE_STORE.length > 100) DOODLE_STORE.pop();
  LAST_SUBMIT.set(ip, now);

  return NextResponse.json({ ok: true, id: entry.id }, { status: 201 });
}

export async function PATCH(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    id?: string;
    status?: "new" | "viewed" | "archived";
  };
  const item = DOODLE_STORE.find((d) => d.id === body.id);
  if (!item || !body.status) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  item.status = body.status;
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = (await req.json()) as { id?: string };
  const idx = DOODLE_STORE.findIndex((d) => d.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  DOODLE_STORE.splice(idx, 1);
  return NextResponse.json({ ok: true });
}
