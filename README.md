# LandscapeAI

Upload a photo of your yard and get more than a pretty picture: a photorealistic AI redesign,
a scaled 2D blueprint, a region-matched plant list, an itemized cost estimate, and a
contractor-ready PDF — all generated from one photo and a short brief.

## Features

### The design studio (`/builder`)
- **Photo-to-render AI transformation** — upload a yard photo (or try one of the built-in sample
  yards) and generate a photorealistic redesign with Gemini's image model. The result keeps your
  actual fence, house, and camera angle — it's a transformation of your yard, not a stock-photo
  swap.
- **Design brief** — style (Zen Oasis, Cottage Garden, Xeriscape, and more), ZIP code, sun
  exposure, who uses the yard, maintenance tolerance, budget, space type, and yard size all feed
  into the generated design.
- **2D CAD blueprint** — a scaled top-down plan of the same design.
- **Region-matched plant catalog** — a nursery-style list of species matched to your climate and
  sunlight, each priced individually.
- **Itemized cost estimate** — botanical and hardscape costs broken out separately, plus a total,
  respecting whatever budget cap you set.
- **Refine and regenerate** — tweak the design with suggested add-ins or a free-text prompt and
  re-render without starting over.
- **Contractor-ready PDF export** — a downloadable, itemized estimate document you can hand
  straight to a contractor for a real quote.
- **Save & share** — signed-in users can save a design to their account and toggle a public
  share link (`/design/[id]`) that works even for people who aren't signed in.

### Accounts & dashboard
- **Sign in with a magic link or a password** — no account needed to try the studio; an account
  is only required to save a design.
- **Yard Projects dashboard** (`/dashboard`) — each project is a named area of your yard (front
  lawn, backyard patio, etc.) with its own saved designs. Reopening a project loads its most
  recently generated design instead of a blank canvas.
- **Usage tracking** — free-tier design generations are metered per account, with a paywall
  prompting an upgrade once the limit is hit.

### Pricing (`/pricing`)
Two tiers, both one-time-purchase or free — no subscriptions:

| | **Explore** | **Yard Project** |
|---|---|---|
| Price | Free | $29 one-time |
| Design concepts | 3 / month | 20 / project |
| Saved projects | 1 | Up to 5 |
| Output resolution | Standard, watermarked | HD, watermark-free |
| Editing tools, budget/maintenance guidance, contractor brief | — | ✓ |

## How it works

LandscapeAI is a single Next.js app — one server handles the frontend, the API routes, and
session refresh; there's no separate backend service to deploy.

```
Photo + brief  →  Gemini (design)  →  Gemini (image render)  →  cost estimator
                                                                        │
                                                    Supabase (auth, saved designs, RLS)
                                                                        │
                                                        PDF export (@react-pdf/renderer)
```

- **Design generation** (`app/api/generate-expert-design`, `app/api/generate-design-skeleton`) —
  Gemini returns a structured design (plants, hardscape, focal point) as JSON, matched to the
  brief's climate, budget, and style inputs. A deterministic budget-fitting step trims the design
  to stay within any budget cap you set.
- **Image rendering** (`app/api/generate-render`) — Gemini's image model transforms the uploaded
  photo into the redesigned yard. If image generation is unavailable, the app falls back to a
  curated sample render rather than failing outright.
- **Cost estimation** (`app/api/estimate-cost`) — prices out every plant and hardscape item in
  the generated design.
- **Persistence** (`app/api/designs`) — signed-in users' designs are saved to Supabase Postgres,
  gated by Row Level Security so a user can only ever read or write their own rows. A saved
  design can optionally belong to a dashboard project via `project_id`.
- **PDF export** — the cost estimate renders as a real PDF (not a text file with a `.pdf`
  extension) via `@react-pdf/renderer`.
- **Auth** — Supabase Auth (email/password and magic link), with session refresh handled by
  `proxy.ts` (Next.js 16's renamed middleware convention).

## Tech stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **AI**: Google Gemini (`@google/genai`) for both design generation and image rendering
- **Backend**: Supabase (Postgres + Auth + Row Level Security), accessed via Next.js Route
  Handlers — no separate backend process
- **PDF**: `@react-pdf/renderer`
- **Styling**: Tailwind CSS v4, design tokens defined via Tailwind's native `@theme` block
- **Testing**: Vitest

## Getting started

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Environment variables

Create `.env.local`:

```bash
GOOGLE_GEMINI_API_KEY=...          # required — design generation and image rendering
NEXT_PUBLIC_SUPABASE_URL=...       # required for auth and saved designs
NEXT_PUBLIC_SUPABASE_ANON_KEY=...  # the anon/public key, not service_role
```

Without the Supabase variables, the app still runs — sign-in is disabled and design generation
still works, but nothing can be saved.

### One-time Supabase setup

Run once in the Supabase SQL Editor to create the tables and RLS policies. See
[BUILD.md](BUILD.md) for the full schema and setup SQL for `designs`, `projects`, and
`user_profiles`, including custom SMTP configuration for auth emails in production.

## Other docs

- [BUILD.md](BUILD.md) — detailed build log, project structure, and phase-by-phase history
- [DESIGN.md](DESIGN.md) — design tokens and visual system
- [TESTING.md](TESTING.md) — what's covered by the test suite today
