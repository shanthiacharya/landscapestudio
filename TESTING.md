# LandscapeAI Testing Guide

**Note**: This file originally described a 10-prompt validation process against a separate `All_Prompts_Reference.md` file that does not exist in this repo, and referenced features (auth, Supabase, Stripe, PDF export) that aren't built yet. Rewritten 2026-08-09 to reflect what's actually in the codebase after the Next.js port.

---

## What actually exists to test today

Three API routes, all in `app/api/`, backed by `lib/gemini.ts` (`@google/genai`, model `gemini-3.6-flash`, with a hardcoded fallback response if Gemini errors or is unavailable):

| Route | Method | Purpose |
|---|---|---|
| `/api/marketing-copy` | GET | Returns static default marketing copy (no AI call) |
| `/api/generate-copy` | POST `{ style, audience }` | AI-regenerated marketing copy, used by the dev "Smart Copy Generator" tab in the JSON payload modal |
| `/api/generate-expert-design` | POST `{ mood, length, width, sun_exposure, climate_zone, budget, user_notes }` | Full landscape design: zones, 20-35 plants, hardscape, focal point, cost estimate |

---

## PART 1: Manual API Testing

### Test `/api/generate-expert-design`

```bash
curl -X POST http://localhost:3000/api/generate-expert-design \
  -H "Content-Type: application/json" \
  -d '{"mood":"Modern Zen Oasis","length":40,"width":30,"sun_exposure":"full_sun","climate_zone":"7b","budget":2500}'
```

**Check**:
- `source` is `"gemini"` (not `"fallback"`) if the API key is healthy
- 20-35 plants, each with valid `position.x` within `[0, length]` and `position.y` within `[0, width]`
- `estimated_cost.total_materials` roughly tracks the requested budget
- Response time: currently **~20-25 seconds** for a full design (large structured JSON output) — this is a real latency to design around (loading state, timeout handling), not a bug

### Test `/api/generate-copy`

```bash
curl -X POST http://localhost:3000/api/generate-copy \
  -H "Content-Type: application/json" \
  -d '{"style":"Modern Eco-Friendly","audience":"Homeowners"}'
```

**Check**: valid JSON matching `MarketingCopyData` shape in `lib/types.ts` — hero, how_it_works (4 steps), free/premium tiers, 3 testimonials, pricing section, 3 FAQ items, footer.

### Error handling to verify

- Missing/invalid `GOOGLE_GEMINI_API_KEY` → both AI routes should fall back gracefully (`source: "fallback"`), not 500
- Malformed request body → routes use `.catch(() => ({}))` and defaults, should not crash

---

## PART 2: UI / Integration Testing

### Home page (`/`)
- [ ] All sections render: Hero, How It Works, Pricing, Testimonials, FAQ, Footer
- [ ] "Start Designing Free" / hero CTA navigates to `/builder`
- [ ] All images load (verify via browser console: `[...document.images].filter(i => i.complete && i.naturalWidth === 0)` should be empty — several Unsplash image IDs in the original AI-Studio export were hallucinated/broken; fixed 2026-08-09, but re-check after any further edits to Hero/HowItWorks/Studio images)
- [ ] JSON payload modal opens, shows current copy, "Smart Copy Generator" tab calls `/api/generate-copy` and updates the page live

### Studio page (`/builder`)
- [ ] Auto-generates a design on mount (calls `/api/generate-expert-design` with defaults)
- [ ] Upload from device / link / sample image all work (simulated 1.5s "processing" steps, not real analysis)
- [ ] All 4 viewport tabs render with data: 3D Render (before/after toggle, pin annotations), 2D CAD Blueprint (click plant/hardscape to inspect), Plants catalog (filterable table), Cost Estimate
- [ ] "Re-render Transformation" re-calls the API with updated form values
- [ ] "Download PDF" — **known issue**: downloads a `.txt` file, not a real PDF (see BUILD.md Phase 3)

---

## PART 3: Not yet testable (not built)

These were in the original launch checklist but have no corresponding code yet — don't spend QA time on them until they exist:

- Google OAuth / authentication
- Supabase-backed saved designs or photo storage
- Real PDF generation
- Payment processing (Stripe) — "Upgrade to Premium" is currently a stub `alert()`
- CSV shopping list download

---

## Scoring System (for AI output quality, if manually reviewing generated designs)

- **10** = Spatially sensible, climate-appropriate, no overlaps, cost matches budget
- **7-9** = Good, minor issues (e.g. slightly over budget, one awkward placement)
- **4-6** = Usable but needs manual cleanup
- **1-3** = Broken (invalid JSON, wildly wrong climate zone plants, overlapping positions)

Run a handful of these manually against `/api/generate-expert-design` with varied `mood`/`climate_zone`/`budget` combinations before trusting the output for a real launch.
