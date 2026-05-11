"use server";

import { revalidatePath } from "next/cache";
import { setPrompt, updateEmail } from "@/lib/store";

export async function savePromptAction(formData: FormData): Promise<void> {
  const next = String(formData.get("systemPrompt") ?? "");
  if (next.trim()) {
    setPrompt(next);
    revalidatePath("/prompt");
    revalidatePath("/");
  }
}

export async function markSentAction(id: string, draft: string): Promise<void> {
  updateEmail(id, { draft, status: "sent" });
  revalidatePath("/");
  revalidatePath(`/inbox/${id}`);
}
