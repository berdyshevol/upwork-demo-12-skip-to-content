"use client";

import { useState, useTransition } from "react";
import { savePromptAction } from "@/app/actions";

export default function PromptForm({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData();
    fd.set("systemPrompt", value);
    setSaved(false);
    startTransition(async () => {
      await savePromptAction(fd);
      setSaved(true);
    });
  };

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <textarea
        data-testid="system-prompt"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setSaved(false);
        }}
        className="w-full min-h-[360px] bg-white border border-ink/15 rounded-lg p-4 font-mono text-sm leading-6 focus:outline-none focus:ring-2 focus:ring-ink/30"
      />
      <div className="flex items-center gap-3">
        <button
          data-testid="save-prompt"
          type="submit"
          disabled={isPending}
          className="px-4 py-2 rounded-md bg-ink text-parchment hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? "Saving…" : "Save prompt"}
        </button>
        {saved && (
          <span data-testid="prompt-saved" className="text-sm text-emerald-800">
            Saved. New drafts will use this voice.
          </span>
        )}
      </div>
    </form>
  );
}
