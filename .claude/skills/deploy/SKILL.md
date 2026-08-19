---
name: deploy
description: Ship landscapeai — runs this repo's real gates (build, Vitest suite, lint on changed files), scans for secrets, commits, and pushes after approval. Optionally runs the live evals.
argument-hint: "[commit message] (optional) | add 'evals' to also run npm run eval"
arguments: message
disable-model-invocation: true
allowed-tools:
  - Bash(git status:*)
  - Bash(git diff:*)
  - Bash(git branch:*)
  - Bash(git log:*)
  - Bash(git worktree:*)
  - Bash(git add:*)
  - Bash(git commit:*)
  - Bash(git push:*)
  - Bash(npm run build)
  - Bash(npm test)
  - Bash(npx eslint:*)
  - Read
  - Grep
---

## Repo state

!`git branch --show-current && echo "--- worktrees ---" && git worktree list && echo "--- status ---" && git status --short && echo "--- size ---" && git diff --stat HEAD | tail -1`

## What "deploy" means here right now

**There is no hosting platform configured for this project yet** — no `vercel`/`railway`/`netlify`/`flyctl` CLI, no `.vercel` or `.railway` link, no Dockerfile. So this skill does the verify → commit → push half. Say that plainly; don't imply anything reached a live environment.

When a host is chosen, add the deploy step as section 6 below. If it's Vercel's GitHub integration, the push in step 5 *is* the deploy, and this skill only needs its final report updated.

## Instructions

Optional commit message from me: `$message`. If it contains the word `evals`, also run the live eval suite in step 2.

### 1. Check I can actually see this work

This repo has a stale worktree at `.claude/worktrees/questionnaire-intake-how-it-works-3c366c/` from an earlier session — finished work once sat there invisibly while the dev server ran on `main`. Confirm which checkout you're in and warn me if it isn't the main one.

Stop if the working tree is clean.

### 2. Run the gates — in this order, stop at first failure

```bash
npm run build      # Next.js build + TypeScript
npm test           # Vitest: budget-fit properties, pricing, no-fabrication regression, selectors
```

Then lint **only the files this change touches** — the repo has thousands of pre-existing lint problems, so a bare `npm run lint` is noise:

```bash
npx eslint $(git diff --name-only HEAD -- '*.ts' '*.tsx' | tr '\n' ' ')
```

Paste real output for each. Known pre-existing items that are **not** blockers: the `react-hooks/set-state-in-effect` error in `UnifiedLandscapeStudio.tsx`'s auto-generate effect, unused `ArrowRight`, and the `no-img-element` warnings.

If I asked for `evals`: `npm run eval` needs a dev server on :3000 and spends real Gemini API calls. Check the server is up first; report the pass-rates, and specifically compare `raw-output-within-budget` against `final-design-within-budget` — if raw drops well below final, the budget prompt has regressed and the deterministic fitter is quietly masking it.

### 3. Review the staged diff

`git add` the intended files, then re-read the staged diff and flag:

- Credentials or `.env` content — read contents, don't trust filenames. `.env.local` holds `GOOGLE_GEMINI_API_KEY` and Supabase keys and must never be staged.
- Test debris: stray `*_estimate.pdf` / `*_render.jpg` downloads in the repo root, `evals/results/` output (gitignored, but check), captured fixtures you didn't mean to update.
- Placeholder values left in.

Stop and ask if you find any.

### 4. Commit

Match the existing log style. Note this repo is mid-refactor with several phases uncommitted — if the staged work spans unrelated concerns, propose splitting it into separate commits rather than one omnibus commit, and tell me the split before making it.

Branch first if we're on `main`.

### 5. Stop, then push

Show branch, commit subject(s), and file count. **Wait for my go-ahead** before pushing to `origin` (`shanthiacharya/landscapestudio`).

### 6. Deploy

Not configured yet — see above. After pushing, state explicitly that nothing was deployed and that a host still needs picking.
