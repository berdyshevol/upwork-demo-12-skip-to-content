import type { Email } from "./store";

/**
 * Generate a deterministic gallery-tone draft locally.
 * Honors any literal "Always begin every reply with the exact sentence '...'"
 * instruction in the system prompt so prompt edits are observable in output.
 */
function honorExactOpening(systemPrompt: string): string | null {
  const m =
    systemPrompt.match(
      /(?:always\s+)?begin(?:\s+every\s+reply)?\s+with\s+the\s+exact\s+sentence\s+['"`]([^'"`]+)['"`]/i,
    ) || systemPrompt.match(/start(?:\s+every\s+reply)?\s+with\s+['"`]([^'"`]+)['"`]/i);
  return m ? m[1].trim() : null;
}

function classify(email: Email): "purchase" | "commission" | "shipping" | "generic" {
  const t = `${email.subject} ${email.body}`.toLowerCase();
  if (/commission/.test(t)) return "commission";
  if (/shipping|crate|duties|customs|tokyo|international/.test(t)) return "shipping";
  if (/acquire|acquiring|purchase|available|price|buy|interested in/.test(t)) return "purchase";
  return "generic";
}

function bodyFor(email: Email, kind: ReturnType<typeof classify>): string {
  const name = email.fromName.split(" ")[0];
  switch (kind) {
    case "purchase":
      return [
        `Dear ${name},`,
        ``,
        `Thank you for writing about Mara Levin's "Tideline IV." It remains in our care and is currently unspoken-for. We are grateful you carried it with you from Frieze.`,
        ``,
        `The work is offered at 14,200 USD, oil and graphite on linen, 36 by 48 inches. We can arrange a hand-finished maple float frame in three weeks, or leave it as the artist showed it.`,
        ``,
        `Would you like to schedule a private viewing — in person or by video — so you can see the surface in raking light before deciding? I can also send a condition PDF and a short note from Mara about the series.`,
        ``,
        `Warmly,`,
        `A.L.`,
      ].join("\n");
    case "commission":
      return [
        `Dear ${name},`,
        ``,
        `Thank you for trusting us with something so personal. We are honored you would consider Eli for a portrait of your father, and we are delighted to say his commission list reopens in early June.`,
        ``,
        `Eli's process begins with a one-hour conversation — by video is fine — followed by your photographs and any letters or recordings you'd like to share. From sitting to finished oil typically runs four to six months. Commissions in this size range begin at 8,500 USD.`,
        ``,
        `If you'd like, I can hold a June intake slot while we talk through scope. A short call this week would be a gentle way to begin.`,
        ``,
        `Warmly,`,
        `A.L.`,
      ].join("\n");
    case "shipping":
      return [
        `Dear ${name},`,
        ``,
        `Thank you for thinking of us for a piece destined for Tokyo. We are delighted to walk you through how we handle international placements.`,
        ``,
        `We crate in-house using museum-grade construction, then ship via Crozier or Atelier 4 depending on dimensions. Insured value is the full sale price, and we cover origin handling and export documentation. Japanese import duties and consumption tax are typically the collector's responsibility, though we'll share the broker estimate before you commit. Door-to-door usually runs four to six weeks.`,
        ``,
        `If you can send me the catalogue number you are considering, I'll prepare a complete logistics estimate this week.`,
        ``,
        `Warmly,`,
        `A.L.`,
      ].join("\n");
    default:
      return [
        `Dear ${name},`,
        ``,
        `Thank you for reaching out. We appreciate the time you took to write, and we'd be glad to help with what you described.`,
        ``,
        `Could you share a little more about the work or artist you have in mind, and the timeline you are working with? With that I can come back with specifics and a suggested next step.`,
        ``,
        `Warmly,`,
        `A.L.`,
      ].join("\n");
  }
}

function applyToneOverrides(text: string, systemPrompt: string): string {
  const opening = honorExactOpening(systemPrompt);
  if (opening) {
    // Insert as the very first sentence
    return `${opening}\n\n${text}`;
  }
  return text;
}

function tokenize(text: string): string[] {
  // Split into small chunks for visible streaming
  const out: string[] = [];
  const parts = text.split(/(\s+)/);
  for (const p of parts) {
    if (p.length <= 6) out.push(p);
    else {
      for (let i = 0; i < p.length; i += 4) out.push(p.slice(i, i + 4));
    }
  }
  return out;
}

export async function* streamDraft(
  email: Email,
  systemPrompt: string,
): AsyncGenerator<string, void, unknown> {
  const kind = classify(email);
  const composed = applyToneOverrides(bodyFor(email, kind), systemPrompt);
  const chunks = tokenize(composed);
  for (const c of chunks) {
    yield c;
    // Tiny pacing so the UI shows progressive streaming; total well under 5s
    await new Promise((r) => setTimeout(r, 2));
  }
}
