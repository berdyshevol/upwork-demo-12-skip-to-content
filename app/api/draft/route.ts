import { NextRequest } from "next/server";
import { getEmail, getPrompt, updateEmail } from "@/lib/store";
import { streamDraft } from "@/lib/draft";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { id } = (await req.json()) as { id: string };
  const email = getEmail(id);
  if (!email) {
    return new Response("Not found", { status: 404 });
  }
  const prompt = getPrompt().systemPrompt;

  let buffer = "";
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enc = new TextEncoder();
      try {
        for await (const chunk of streamDraft(email, prompt)) {
          buffer += chunk;
          controller.enqueue(enc.encode(chunk));
        }
        updateEmail(email.id, { draft: buffer, status: email.status === "sent" ? "sent" : "drafted" });
        controller.close();
      } catch (e) {
        controller.error(e);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
