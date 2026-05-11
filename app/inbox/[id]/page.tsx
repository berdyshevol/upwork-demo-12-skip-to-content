import { notFound } from "next/navigation";
import Link from "next/link";
import { getEmail } from "@/lib/store";
import DraftClient from "./draft-client";

export const dynamic = "force-dynamic";

export default async function EmailDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const email = getEmail(id);
  if (!email) return notFound();

  return (
    <section>
      <Link href="/" className="text-sm text-ink/60 hover:text-ink">
        ← Back to inbox
      </Link>
      <header className="mt-4 border-b border-ink/10 pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">{email.subject}</h1>
        <p className="text-sm text-ink/70 mt-1">
          From <span className="font-medium">{email.fromName}</span>{" "}
          <span className="text-ink/50">&lt;{email.from}&gt;</span>
        </p>
      </header>
      <article className="mt-4 whitespace-pre-wrap text-ink/90 bg-white border border-ink/10 rounded-lg p-5">
        {email.body}
      </article>

      <DraftClient
        id={email.id}
        initialDraft={email.draft ?? ""}
        initialStatus={email.status}
      />
    </section>
  );
}
