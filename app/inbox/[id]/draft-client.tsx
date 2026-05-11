"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { markSentAction } from "@/app/actions";

type Status = "idle" | "drafting" | "ready" | "sent" | "error";

export default function DraftClient({
  id,
  initialDraft,
  initialStatus,
}: {
  id: string;
  initialDraft: string;
  initialStatus: "new" | "drafted" | "sent";
}) {
  const [draft, setDraft] = useState(initialDraft);
  const [status, setStatus] = useState<Status>(
    initialStatus === "sent" ? "sent" : initialDraft ? "ready" : "idle",
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const abortRef = useRef<AbortController | null>(null);

  const generate = useCallback(async () => {
    setError(null);
    setStatus("drafting");
    setDraft("");
    const ctrl = new AbortController();
    abortRef.current?.abort();
    abortRef.current = ctrl;

    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        throw new Error(`Draft service returned ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          setDraft((prev) => prev + decoder.decode(value, { stream: true }));
        }
      }
      setStatus("ready");
    } catch (e: unknown) {
      if ((e as { name?: string })?.name === "AbortError") return;
      setError((e as Error).message);
      setStatus("error");
    }
  }, [id]);

  // Auto-draft on first load when there is no existing draft and not already sent
  useEffect(() => {
    if (status === "idle") {
      void generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onMarkSent = () => {
    startTransition(async () => {
      await markSentAction(id, draft);
      setStatus("sent");
    });
  };

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-medium tracking-tight">AI-drafted reply</h2>
        <span
          data-testid="draft-status"
          className="text-xs px-2 py-0.5 border rounded-full border-ink/15 text-ink/70"
        >
          {status === "drafting"
            ? "Drafting…"
            : status === "ready"
            ? "Ready"
            : status === "sent"
            ? "Sent"
            : status === "error"
            ? "Error"
            : "Idle"}
        </span>
      </div>

      <textarea
        data-testid="draft-textarea"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="w-full min-h-[260px] bg-white border border-ink/15 rounded-lg p-4 font-serif text-ink/90 leading-relaxed focus:outline-none focus:ring-2 focus:ring-ink/30"
        placeholder="The draft will stream here…"
      />

      {error && (
        <p data-testid="draft-error" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          data-testid="regenerate"
          onClick={generate}
          disabled={status === "drafting"}
          className="px-4 py-2 rounded-md border border-ink/20 hover:bg-ink hover:text-parchment disabled:opacity-50 transition-colors"
        >
          Regenerate
        </button>
        <button
          data-testid="mark-sent"
          onClick={onMarkSent}
          disabled={status === "drafting" || isPending || !draft.trim()}
          className="px-4 py-2 rounded-md bg-ink text-parchment hover:opacity-90 disabled:opacity-40 transition-opacity"
        >
          {isPending ? "Saving…" : "Mark as sent"}
        </button>
        {status === "sent" && (
          <span data-testid="sent-confirmation" className="text-sm text-emerald-800">
            Marked as sent.
          </span>
        )}
      </div>
    </section>
  );
}
