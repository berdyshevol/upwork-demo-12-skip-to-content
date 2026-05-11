import { getPrompt } from "@/lib/store";
import PromptForm from "./prompt-form";

export const dynamic = "force-dynamic";

export default function PromptPage() {
  const { systemPrompt } = getPrompt();
  return (
    <section className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight">System prompt</h1>
      <p className="text-ink/70 mt-1">
        The voice tuning is one knob, not magic. Edit the prompt and regenerate any draft to see
        the tone shift.
      </p>
      <PromptForm initial={systemPrompt} />
    </section>
  );
}
