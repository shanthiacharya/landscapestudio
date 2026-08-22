# LandscapeAI Build Guide

**Status**: Next.js App Router implementation, ported from a Google AI Studio (Vite + Express) prototype on 2026-08-09. This file previously described that pre-port Vite structure — it now reflects what's actually in this repo.

---

## Project Structure (Current)

```
landscapeai/
├── app/
│   ├── page.tsx                      Home / marketing page
│   ├── layout.tsx                    Root layout, fonts, wraps children in <AuthProvider>
│   ├── globals.css                   Tailwind import, font bindings, `@theme` color tokens (~40, sourced from DESIGN.md), scrollbar styling
│   ├── login/page.tsx                Email/password + magic-link auth form
│   ├── builder/
│   │   └── page.tsx                  Renders <UnifiedLandscapeStudio />
│   ├── components/
│   │   ├── Navbar.tsx                 Session-aware: Sign In vs. user email + Sign Out
│   │   ├── HeroSection.tsx
│   │   ├── HowItWorksSection.tsx
│   │   ├── PricingSection.tsx
│   │   ├── TestimonialsSection.tsx
│   │   ├── FaqSection.tsx
│   │   ├── FooterSection.tsx
│   │   ├── AuthProvider.tsx          Client-side auth context (useAuth hook), wraps the whole app
│   │   ├── pdf/EstimateDocument.tsx  Real PDF layout (@react-pdf/renderer), not text-as-blob
│   │   └── UnifiedLandscapeStudio.tsx  The full designer: upload, real AI 3D render, 2D blueprint, plant catalog, cost estimate, save
│   └── api/
│       ├── marketing-copy/route.ts          GET    → default marketing copy JSON
│       ├── generate-expert-design/route.ts  POST   → full landscape design (plants, hardscape, cost)
│       ├── -render/route.ts         POST   → real AI-transformed yard photo (Gemini image gen)
│       ├── designs/route.ts                 GET/POST → list / save the signed-in user's designs
│       └── designs/[id]/route.ts            DELETE → remove a saved design
├── lib/
│   ├── gemini.ts                     Shared Gemini text client + retry helper (@google/genai generateContent)
│   ├── gemini-image.ts               Gemini image generation (@google/genai interactions.create — different API surface)
│   ├── types.ts                      Shared TS interfaces (marketing copy + design schema)
│   ├── marketingData.ts              Default/fallback marketing copy
│   └── supabase/
│       ├── client.ts                 Browser Supabase client (returns null if env vars missing — no crash)
│       └── server.ts                 Server Supabase client for Route Handlers (same null-safe pattern)
├── proxy.ts                          Session-refresh proxy (Next.js 16 renamed "middleware" → "proxy")
├── public/images/                    4 local fallback render images, used only when Gemini image gen is unavailable
├── package.json
├── tsconfig.json
└── next.config.ts
```

There is **no `server.ts`, no Express, no Vite, no react-konva** — those were part of the original AI Studio prototype and were not carried over. The studio canvas is plain React (absolutely-positioned divs), not a canvas library.

Note the file is `proxy.ts`, not `middleware.ts` — Next.js 16.0.0 deprecated and renamed the middleware convention (confirmed via this project's own `node_modules/next/dist/docs`, not general knowledge, since this detail is easy to get wrong on a version this new).

---

## Environment Variables

Set in `.env.local` (not committed):

```bash
GOOGLE_GEMINI_API_KEY=...            # required — used server-side by lib/gemini.ts and lib/gemini-image.ts
NEXT_PUBLIC_SUPABASE_URL=...         # required for auth/persistence — client + server safe (NEXT_PUBLIC_ prefix needed for browser access)
NEXT_PUBLIC_SUPABASE_ANON_KEY=...    # required for auth/persistence — the anon/public key, NOT service_role
```

`SUPABASE_URL`/`SUPABASE_ANON_KEY` (unprefixed) may still exist from earlier setup but are dead — `lib/supabase/client.ts` and `lib/supabase/server.ts` only read the `NEXT_PUBLIC_` names. Without them, the app degrades gracefully (no crash — `createClient()` returns `null`, `Navbar` just always shows "Sign In", `/login` shows a clear "not configured" message) rather than working.

`NEXT_PUBLIC_GEMINI_MODEL` was in earlier `.env.local` drafts but is unused — the model is hardcoded in `lib/gemini.ts` (`GEMINI_MODEL = 'gemini-3.6-flash'` for text) and `lib/gemini-image.ts` (`gemini-3.1-flash-image` for image generation — a different model, different API surface, verified against the actual installed `@google/genai` SDK types, not assumed from docs).

### One-time Supabase setup (run once in the Supabase SQL Editor)

Three tables back the app: `designs`, `projects`, and `user_profiles`. None of this existed in
one place before — it's reconstructed here from what the code actually reads/writes across
`app/api/designs/`, `app/dashboard/page.tsx`, `app/login/page.tsx`, and `lib/hooks/useConceptUsage.ts`,
plus the RLS policies confirmed working (or fixed) live against the actual project in
2026-08-21's session — this is the real, current contract, not the original design.

```sql
-- designs: one row per saved/generated design, optionally attached to a dashboard project
create table public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  design_name text not null,
  design_data jsonb not null,
  input_params jsonb,
  render_image_url text,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.designs enable row level security;

create policy "select own designs" on public.designs for select using (auth.uid() = user_id);
-- required for the public share link (/design/[id]) to work for signed-out visitors
create policy "select public designs" on public.designs for select using (is_public = true);
create policy "insert own designs" on public.designs for insert with check (auth.uid() = user_id);
create policy "update own designs" on public.designs for update using (auth.uid() = user_id);
create policy "delete own designs" on public.designs for delete using (auth.uid() = user_id);

-- projects: dashboard "Yard Projects" — named areas of a user's yard
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null,
  space_type text,
  yard_size text,
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create policy "select own projects" on public.projects for select using (auth.uid() = user_id);
create policy "insert own projects" on public.projects for insert with check (auth.uid() = user_id);
create policy "delete own projects" on public.projects for delete using (auth.uid() = user_id);

-- user_profiles: subscription tier, lazily created on first dashboard load
create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  subscription_tier text not null default 'free',
  projects_created_count integer not null default 0
);

alter table public.user_profiles enable row level security;

create policy "select own profile" on public.user_profiles for select using (auth.uid() = id);
create policy "insert own profile" on public.user_profiles for insert with check (auth.uid() = id);
create policy "update own profile" on public.user_profiles for update using (auth.uid() = id) with check (auth.uid() = id);
```

Without these tables, sign-in still works but `/api/designs` returns a 500 on save/list, and the
dashboard's lazy-create logic (`app/dashboard/page.tsx`) fails with a row-level-security error on
first load — this was an actual bug found and fixed live: `user_profiles` was missing its INSERT
policy entirely, so every first-time profile creation failed with Postgres error `42501`.

### Production email (custom SMTP)

Supabase's default built-in mailer caps out at roughly 2–4 emails/hour — fine for a couple of
manual test signups, but it will silently block real signup/magic-link volume in production
(surfaces as `over_email_send_rate_limit`, mapped to a friendly message in `app/login/page.tsx`,
but the underlying send is still blocked). Before shipping:

1. Supabase Dashboard → **Authentication → Settings → SMTP Settings** → enable Custom SMTP.
2. Any transactional email provider works (Resend, Postmark, SendGrid, SES). To skip domain
   verification entirely for a quick start, Resend's own pre-verified sender needs no setup:
   host `smtp.resend.com`, port `465`, username `resend`, password = a Resend API key, sender
   email `onboarding@resend.dev`.
3. Swap in a branded sender address once a real domain is verified with the provider.

---

## Build Phases

### ✅ PHASE 1: Frontend (DONE)
- Home page: hero, how-it-works, pricing, testimonials, FAQ, footer, dev JSON-copy modal
- Studio page: image upload (device/link/sample), 3D render viewer (before/after), 2D CAD blueprint canvas, nursery plant catalog, cost estimate export

### ✅ PHASE 2: Gemini Integration (DONE)
- `/api/generate-expert-design` — structured JSON-schema output via `@google/genai`, with a rich hardcoded fallback design if Gemini is unavailable
- `/api/marketing-copy` — static default copy, no AI call

### ✅ Design Tokens / Theming (DONE — 2026-08-10)
- Colors defined once via Tailwind v4's native `@theme` block in `app/globals.css` (not `tailwind.config.js`, not a plain `:root` block) — this is what makes classes like `bg-primary`, `text-on-surface`, `border-outline-variant/20` valid, matching every token documented in `DESIGN.md`.
- All component files migrated from hardcoded hex (`bg-[#95441b]`) to token classes (`bg-primary`): 753 → 26 remaining occurrences, all in `UnifiedLandscapeStudio.tsx`.
- The 26 remaining hex values are an intentional exception, not leftover work: functional/data-viz colors (2D CAD blueprint plant water-need markers, hardscape-type color coding, dark code-panel background) that were never part of `DESIGN.md`'s design-token palette to begin with. If these should become formal tokens later, that needs new entries added to `DESIGN.md` first.
- `JsonPayloadModal.tsx` (dev-only JSON viewer, unused in the final UI) and its backing `/api/generate-copy` route were removed on 2026-08-10 — users only need the PDF cost estimate, not raw marketing-copy JSON.
- Verified zero visual regression via build + browser screenshot diff against the pre-tokenization baseline.

### ✅ PHASE 3: Making it real — AI render, PDF, auth + persistence (DONE — 2026-08-10)

Full plan at `~/.claude/plans/gentle-floating-wozniak.md`. All three verified end-to-end against the real APIs, not just "the build passed":

1. **Real photo-to-render pipeline** — `lib/gemini-image.ts` + `app/api/generate-render/route.ts` call Gemini's image generation model (`gemini-3.1-flash-image`, via the newer `ai.interactions.create()` API surface — confirmed by inspecting `node_modules/@google/genai/dist/genai.d.ts` directly, since this differs from the `generateContent` pattern used elsewhere). Verified with a real photo: uploaded a plain lawn photo, got back the same fence/house/camera-angle transformed into a genuine zen-garden redesign — not a stock-photo swap. The old 4-canned-image lookup (`getFallbackRenderImage`, formerly `getTransformedRenderImage`) is kept as a graceful fallback when Gemini image gen fails or the key is missing.
2. **Real PDF export** — `app/components/pdf/EstimateDocument.tsx` (`@react-pdf/renderer`) replaces the old text-blob-mislabeled-as-PDF. Verified the downloaded blob starts with the real `%PDF-1.3` magic header.
3. **Supabase Auth + persistence** — real accounts (email/password + magic link), not anonymous. `middleware`→`proxy.ts` refreshes sessions; RLS on the `designs` table means a user can only ever see their own rows, enforced by Postgres itself. "Save Design" button in the Cost Estimate tab; signed-out users are routed to `/login` first.

**Scoped out, flagged as fast-follows, not blocking**:
- A "My Designs" listing/reload page — saving works, browsing past saves doesn't yet.
- Generated render images are returned as base64 data URLs, not uploaded to Supabase Storage — fine for now, but `designs.render_image_url` will store large data URLs until that's built.
- "Premium" plan selection still just shows an `alert()` — no real billing.
- CSV shopping list export — the nursery catalog table exists, no dedicated CSV download button yet.

---

## Running Locally

```bash
npm install
npm run dev
```

Visit http://localhost:3000. There is a single dev server — no separate backend process.

## Deployment

```bash
npm run build
npm run start   # or deploy to Vercel
```

All API routes are Next.js Route Handlers, so they deploy alongside the frontend as serverless functions — no separate backend deploy step needed. `proxy.ts` deploys as Vercel Middleware automatically.

---

**Next**: See TESTING.md for what's actually testable today vs. still aspirational.
