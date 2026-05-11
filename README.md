# Atelier — AI Inquiry Studio (demo)

## Live demo

https://upwork-demo-12-skip-to-content-4bcegg6vi-berdyshevols-projects.vercel.app


Live demo for an art-gallery email assistant. Paste-in inbox of collector inquiries → a Claude-style server route streams a tone-appropriate draft reply → the gallerist edits, regenerates, and marks as sent. The system prompt lives on `/prompt` and is editable: change the voice, regenerate, see the tone shift.

## What this demonstrates

- Server-streamed draft generation (token-by-token) for snappy UX
- Tone tuning as a single knob: edit the system prompt, watch the next draft pick it up
- Clean separation between the LLM call (server-only) and the editable UI so no API key is shipped to the browser
- In-memory state only; no database, no auth — small but real

## Routes

- `/` — inbox of three seeded collector inquiries (purchase interest, commission request, international shipping)
- `/inbox/[id]` — email detail with streaming draft, editable textarea, Regenerate / Mark as sent
- `/prompt` — view and edit the gallery system prompt

## Run locally

```bash
pnpm install
pnpm dev   # http://localhost:3000
```

### Tests

Behavioral Playwright tests cover every PRD acceptance criterion.

```bash
pnpm exec playwright install --with-deps chromium  # one-time
pnpm test
```

### Build

```bash
pnpm build
```

## Deploy

Designed for Vercel. No required runtime env vars — the draft endpoint streams a deterministic gallery-tone reply by default. To wire up real Claude (Sonnet) instead, set `ANTHROPIC_API_KEY` in Vercel and swap the generator in `lib/draft.ts`.

Live URL: _to be filled in after deploy_

## Layout

```
app/
  page.tsx                  inbox list
  inbox/[id]/page.tsx       email detail (server)
  inbox/[id]/draft-client.tsx  streaming + editing UI
  prompt/page.tsx           system prompt editor
  api/draft/route.ts        streamed draft endpoint
  actions.ts                server actions (save prompt, mark sent)
lib/
  store.ts                  in-memory emails + prompt
  draft.ts                  draft generator (server-only)
tests/
  acceptance.spec.ts        Playwright behavioral tests
```
