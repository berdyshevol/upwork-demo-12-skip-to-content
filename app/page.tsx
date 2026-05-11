import Link from "next/link";
import { getEmails } from "@/lib/store";

export const dynamic = "force-dynamic";

function fmt(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function statusBadge(status: string): string {
  switch (status) {
    case "new":
      return "bg-amber-100 text-amber-900 border-amber-200";
    case "drafted":
      return "bg-sky-100 text-sky-900 border-sky-200";
    case "sent":
      return "bg-emerald-100 text-emerald-900 border-emerald-200";
    default:
      return "bg-ink/10 text-ink border-ink/15";
  }
}

export default function HomePage() {
  const emails = getEmails();
  return (
    <section>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Inbox</h1>
          <p className="text-ink/70 mt-1">
            Three live collector inquiries. Click any one to draft a reply with the gallery&apos;s voice.
          </p>
        </div>
        <span className="text-sm text-ink/60">{emails.length} open</span>
      </div>
      <ul className="divide-y divide-ink/10 border border-ink/10 rounded-lg overflow-hidden bg-white">
        {emails.map((e) => (
          <li key={e.id}>
            <Link
              href={`/inbox/${e.id}`}
              data-testid="email-item"
              className="block px-5 py-4 hover:bg-parchment focus:bg-parchment outline-none"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-medium truncate">{e.fromName}</span>
                    <span className="text-xs text-ink/50">{e.from}</span>
                  </div>
                  <div className="mt-1 text-ink/90">{e.subject}</div>
                  <div className="mt-1 text-sm text-ink/60 line-clamp-1">
                    {e.body.split("\n").find((l) => l.trim().length)?.slice(0, 140)}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span
                    className={`text-xs px-2 py-0.5 border rounded-full capitalize ${statusBadge(e.status)}`}
                  >
                    {e.status}
                  </span>
                  <span className="text-xs text-ink/50">{fmt(e.receivedAt)}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
