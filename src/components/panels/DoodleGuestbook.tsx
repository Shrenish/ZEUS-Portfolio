"use client";

import React, { useRef, useState } from "react";
import { Eraser, PenTool, Redo2, Send, Trash2, Undo2 } from "lucide-react";

const COLORS = ["#080B0F", "#00897B", "#C84B31", "#5E35B1"];
const BRUSH_SIZES = [2, 4, 8];

export const DoodleGuestbook: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [color, setColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(4);
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function snapshot() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((prev) => [...prev.slice(-19), canvas.toDataURL("image/png")]);
    setRedoStack([]);
  }

  function restoreDataUrl(dataUrl: string | undefined) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!dataUrl) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = dataUrl;
  }

  function handleUndo() {
    if (history.length === 0) return;
    const canvas = canvasRef.current;
    if (canvas) {
      setRedoStack((r) => [...r, canvas.toDataURL("image/png")]);
    }
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    restoreDataUrl(history.length > 1 ? history[history.length - 2] : undefined);
    void prev;
  }

  function handleRedo() {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, next]);
    restoreDataUrl(next);
  }

  function clearCanvas(confirmIfDirty = true) {
    if (confirmIfDirty && history.length > 0) {
      if (!window.confirm("Clear your current doodle?")) return;
    }
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHistory([]);
    setRedoStack([]);
  }

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.stopPropagation();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    drawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.globalCompositeOperation =
      tool === "eraser" ? "destination-out" : "source-over";
    ctx.strokeStyle = color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 2.2 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    e.stopPropagation();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    e.stopPropagation();
    drawingRef.current = false;
    snapshot();
  }

  async function handleSubmit() {
    const canvas = canvasRef.current;
    if (!canvas || history.length === 0 || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/doodles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author,
          message,
          dataUrl: canvas.toDataURL("image/png"),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setSubmitState("error");
        setErrorMsg(data.error ?? "Failed to send doodle.");
        return;
      }
      setSubmitState("success");
      clearCanvas(false);
      setAuthor("");
      setMessage("");
    } catch {
      setSubmitState("error");
      setErrorMsg("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <div className="border-t border-[#222D32] pt-4">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-[#00BFA6]">
          <PenTool className="h-3.5 w-3.5" />
          LEAVE A DOODLE
        </p>
        <p className="mt-1 text-xs text-[#93A1A8]">
          Have something to say? Draw a little something and send it my way.
        </p>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setSubmitState("idle");
          }}
          className="mt-3 rounded border border-[#00BFA6]/60 bg-[#00BFA6]/10 px-3.5 py-2 font-mono text-xs font-semibold tracking-[0.1em] text-[#E9EDE8] transition hover:bg-[#00BFA6] hover:text-[#080B0F]"
        >
          START DOODLING
        </button>
      </div>
    );
  }

  return (
    <div
      className="border-t border-[#222D32] pt-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-[#00BFA6]">
          <PenTool className="h-3.5 w-3.5" />
          LEAVE A DOODLE
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTool("pen")}
            aria-label="Pen tool"
            aria-pressed={tool === "pen"}
            className={`rounded p-1.5 transition ${
              tool === "pen" ? "bg-[#00BFA6] text-[#080B0F]" : "text-[#93A1A8] hover:text-[#E9EDE8]"
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTool("eraser")}
            aria-label="Eraser tool"
            aria-pressed={tool === "eraser"}
            className={`rounded p-1.5 transition ${
              tool === "eraser" ? "bg-[#00BFA6] text-[#080B0F]" : "text-[#93A1A8] hover:text-[#E9EDE8]"
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            aria-label="Undo"
            className="rounded p-1.5 text-[#93A1A8] transition hover:text-[#E9EDE8] disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            aria-label="Redo"
            className="rounded p-1.5 text-[#93A1A8] transition hover:text-[#E9EDE8] disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => clearCanvas(true)}
            aria-label="Clear canvas"
            className="rounded p-1.5 text-[#93A1A8] transition hover:text-[#E47C59]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                setTool("pen");
              }}
              aria-label={`Color ${c}`}
              style={{ backgroundColor: c }}
              className={`h-4 w-4 rounded-full border ${
                color === c && tool === "pen"
                  ? "scale-110 border-[#E9EDE8]"
                  : "border-white/20 opacity-75"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1 font-mono text-[10px]">
          {BRUSH_SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setBrushSize(s)}
              className={`rounded px-1.5 py-0.5 ${
                brushSize === s
                  ? "bg-[#00BFA6] text-[#080B0F]"
                  : "bg-[#141B20] text-[#93A1A8]"
              }`}
            >
              {s}px
            </button>
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={340}
        height={140}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="mt-2.5 w-full cursor-crosshair touch-none rounded border border-[#222D32] bg-[#F5F2EB]"
      />

      {submitState === "success" ? (
        <div className="mt-3 rounded border border-[#00BFA6]/40 bg-[#00BFA6]/10 p-3 text-xs text-[#E9EDE8]">
          <p>Your doodle has been sent. Thanks for leaving a little creativity behind!</p>
          <button
            type="button"
            onClick={() => setSubmitState("idle")}
            className="mt-2 font-mono text-[11px] text-[#00BFA6] underline"
          >
            DRAW ANOTHER
          </button>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Nickname (optional)"
            maxLength={40}
            className="w-full rounded border border-[#222D32] bg-[#080B0F] px-2.5 py-1.5 text-xs text-[#E9EDE8] placeholder:text-[#93A1A8]"
          />
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Short message (optional)"
            maxLength={200}
            className="w-full rounded border border-[#222D32] bg-[#080B0F] px-2.5 py-1.5 text-xs text-[#E9EDE8] placeholder:text-[#93A1A8]"
          />
          {errorMsg && (
            <p role="alert" className="text-[11px] text-[#E47C59]">
              {errorMsg}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded border border-[#222D32] px-3 py-1.5 font-mono text-[11px] text-[#93A1A8] hover:text-[#E9EDE8]"
            >
              CLOSE
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={history.length === 0 || submitting}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#00BFA6] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#080B0F] transition disabled:opacity-40"
            >
              <Send className="h-3 w-3" />
              {submitting ? "SENDING..." : "SEND DOODLE"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
