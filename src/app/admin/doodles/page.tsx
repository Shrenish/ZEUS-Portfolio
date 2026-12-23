"use client";

import { useState } from "react";
import { Archive, Check, Download, Trash2 } from "lucide-react";

interface DoodleSubmission {
  id: string;
  author: string;
  message: string;
  dataUrl: string;
  createdAt: string;
  status: "new" | "viewed" | "archived";
}

export default function AdminDoodlesPage() {
  const [secret, setSecret] = useState("");
  const [doodles, setDoodles] = useState<DoodleSubmission[]>([]);
  const [filter, setFilter] = useState<"all" | "new" | "viewed" | "archived">("all");
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  async function loadDoodles() {
    setError(null);
    const res = await fetch("/api/doodles", {
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (!res.ok) {
      setError("Unauthorized or invalid admin secret.");
      return;
    }
    const data = (await res.json()) as { doodles: DoodleSubmission[] };
    setDoodles(data.doodles);
    setLoaded(true);
  }

  async function updateStatus(id: string, status: "viewed" | "archived") {
    await fetch("/api/doodles", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ id, status }),
    });
    setDoodles((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
  }

  async function deleteDoodle(id: string) {
    if (!window.confirm("Delete this doodle permanently?")) return;
    await fetch("/api/doodles", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ id }),
    });
    setDoodles((prev) => prev.filter((d) => d.id !== id));
  }

  const visible = doodles.filter((d) => filter === "all" || d.status === filter);

  return (
    <main className="min-h-screen bg-[#080B0F] p-6 text-[#E9EDE8]">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="font-serif text-3xl">ZEUS // Doodle Inbox</h1>

        {!loaded ? (
          <div className="flex max-w-md gap-2">
            <input
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Enter ADMIN_DOODLE_SECRET"
              className="flex-1 rounded border border-[#222D32] bg-[#141B20] px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={loadDoodles}
              className="rounded bg-[#00BFA6] px-4 py-2 font-mono text-xs font-semibold text-[#080B0F]"
            >
              UNLOCK
            </button>
          </div>
        ) : (
          <div className="flex gap-2 font-mono text-xs">
            {(["all", "new", "viewed", "archived"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded px-3 py-1.5 uppercase ${
                  filter === f ? "bg-[#00BFA6] text-[#080B0F]" : "bg-[#141B20] text-[#93A1A8]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}

        {error && <p className="text-sm text-[#E47C59]">{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((d) => (
            <div key={d.id} className="rounded-lg border border-[#222D32] bg-[#141B20] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={d.dataUrl}
                alt={`Doodle by ${d.author}`}
                className="h-36 w-full rounded bg-[#F5F2EB] object-contain"
              />
              <p className="mt-2 font-mono text-xs text-[#00BFA6]">
                {d.author} · {d.status.toUpperCase()}
              </p>
              {d.message && <p className="mt-1 text-sm text-[#E9EDE8]">{d.message}</p>}
              <div className="mt-3 flex gap-2">
                <a
                  href={d.dataUrl}
                  download={`${d.id}.png`}
                  className="rounded border border-[#222D32] p-1.5 text-[#93A1A8] hover:text-[#E9EDE8]"
                >
                  <Download className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => updateStatus(d.id, "viewed")}
                  className="rounded border border-[#222D32] p-1.5 text-[#93A1A8] hover:text-[#00BFA6]"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(d.id, "archived")}
                  className="rounded border border-[#222D32] p-1.5 text-[#93A1A8] hover:text-[#D8B58B]"
                >
                  <Archive className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteDoodle(d.id)}
                  className="rounded border border-[#222D32] p-1.5 text-[#93A1A8] hover:text-[#E47C59]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
