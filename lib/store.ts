export type EmailStatus = "new" | "drafted" | "sent";

export type Email = {
  id: string;
  from: string;
  fromName: string;
  subject: string;
  body: string;
  receivedAt: string;
  status: EmailStatus;
  draft?: string;
};

export type PromptConfig = {
  systemPrompt: string;
};

const DEFAULT_SYSTEM_PROMPT = `You are the inquiry concierge for a small fine-art gallery representing emerging contemporary painters.

Voice:
- Warm, unhurried, and personal — like a knowledgeable curator, never a salesperson.
- Address the collector by their first name when one is provided.
- Reference the specific artwork, artist, or request the collector raised.
- Acknowledge the human first; commercial details (price, shipping, timing) come second, plainly and without pressure.
- Close with a concrete next step (a viewing, a phone call, an attached PDF) and your initials.

Never use: sales clichés ("act now", "limited time offer", "buy now", "don't miss out"), exclamation marks, em-dashes used decoratively, or filler like "I hope this email finds you well."

Length: 90-150 words. Never longer.`;

type Store = {
  emails: Email[];
  prompt: PromptConfig;
};

const globalAny = globalThis as unknown as { __artStore?: Store };

function seed(): Store {
  return {
    emails: [
      {
        id: "1",
        from: "claire.aldon@northoak.example",
        fromName: "Claire Aldon",
        subject: "Interested in acquiring 'Tideline IV'",
        body: `Hello,

I came across Mara Levin's 'Tideline IV' at your booth at Frieze last month and have not stopped thinking about it. Is the piece still available, and if so, could you share the price and any framing options? I am building a small collection of coastal abstractions for our home in Maine.

Best,
Claire Aldon`,
        receivedAt: "2026-05-09T14:22:00Z",
        status: "new",
      },
      {
        id: "2",
        from: "j.okafor@studiooak.example",
        fromName: "Jide Okafor",
        subject: "Commission request — a portrait of my late father",
        body: `Hi there,

I have been following Eli Marsden's work for years and would love to commission a portrait of my father, who passed away last summer. I have a handful of photographs and a few stories I'd want the painter to know.

Is Eli currently open to commissions, and what would the process and timeline look like? Budget is flexible within reason.

Thank you,
Jide Okafor`,
        receivedAt: "2026-05-10T09:05:00Z",
        status: "new",
      },
      {
        id: "3",
        from: "matsuda.r@kanto-collective.example",
        fromName: "Rika Matsuda",
        subject: "International shipping to Tokyo — duties and crating?",
        body: `Dear gallery team,

I am considering purchasing one of the medium-format works from your current spring catalogue and shipping it to Tokyo. Could you walk me through your usual shipping partner, crating standards, insured value, and how duties are typically handled on your end versus mine?

A rough lead time would also help me plan around an upcoming move.

Kind regards,
Rika Matsuda`,
        receivedAt: "2026-05-10T19:48:00Z",
        status: "new",
      },
    ],
    prompt: { systemPrompt: DEFAULT_SYSTEM_PROMPT },
  };
}

export function getStore(): Store {
  if (!globalAny.__artStore) {
    globalAny.__artStore = seed();
  }
  return globalAny.__artStore;
}

export function getEmails(): Email[] {
  return getStore().emails;
}

export function getEmail(id: string): Email | undefined {
  return getStore().emails.find((e) => e.id === id);
}

export function updateEmail(id: string, patch: Partial<Email>): Email | undefined {
  const e = getEmail(id);
  if (!e) return undefined;
  Object.assign(e, patch);
  return e;
}

export function getPrompt(): PromptConfig {
  return getStore().prompt;
}

export function setPrompt(systemPrompt: string): void {
  getStore().prompt.systemPrompt = systemPrompt;
}

export const DEFAULT_PROMPT = DEFAULT_SYSTEM_PROMPT;
