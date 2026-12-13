# Quiz Forge v2 — resume here

## 2026-12-12 status (read first)
- Priority from the owner: full freshman Biology (04104, 22 topics, plan in src/curriculum/coverage.json), then 9th-grade classes (Math I, English 9, Spanish I), then every Franklin class.
- Biology drafts: 7 of 22 (photosynthesis, cellular respiration, enzymes/ATP, cell structure, membranes/osmosis, homeostasis, cell cycle). Remaining assignments: .superpowers/sdd/2026-12-10-franklin-library-v2/assign-biology-{b2,c2,d2}.md.
- Run agents ONE at a time (owner's request: token burn).
- Member code now unlocks ONE topic (CODE_USES=1); stored codes keep their uses.
- BLOCKER before deploying bundles: the 12 visible legacy $5 plans expand to every bundle of their subject (src/library.ts expandUnlocks). Owner must say hide them or not.

Plan: docs/superpowers/plans/2026-12-10-franklin-library-v2.md · Ledger (git-ignored, this machine): .superpowers/sdd/2026-12-10-franklin-library-v2/progress.md
Bun: `export PATH=/Users/sayedsultani/.npm/_npx/5c4f1b4a21be27f7/node_modules/.bin:$PATH`

## Done (branch franklin-expansion)
- Content model v2: one JSON per bundle in src/server/lessons/<dir>/<slug>.json; validator + publish gate (scripts/lesson-rules.ts, `bun scripts/catalog.ts [--check files]`); authoring guide docs/authoring.md.
- Server rendering: src/server/rich.ts (escape + KaTeX MathML + mhchem); content.server.ts serves only published bundles, lazily, rendered + cached.
- Graph v2 (src/components/math-graph.tsx, safe parser src/curriculum/expr.ts): params sliders, multiple functions, points, asymptote breaks, trace, evaluate, zoom, table.
- Study/practice views render v2 blocks (src/components/blocks.tsx). Library sorts classes by published topics.
- scripts/provision-plans.ts: idempotent $5 plan creation (dry run default). NOT applied.
- Checks: tsc clean, 31 tests, vite build OK, lesson text only in server chunks.

## In progress
- Wave-1 authoring (12 subject agents, 5 bundles each; assignments in the ledger dir). First run hit the 5-hour usage limit before writing; resumed 3 at a time (biology-a, chemistry-a, math-1). Remaining: biology-b, chemistry-b, physics, math-2, math-3, calculus, english, us-history, world-history.
- Old drafts the agents deleted are in git at 6580ebd.

## Next
1. Review finished bundles (independent reviewer), set status "published", run `bun scripts/catalog.ts`.
2. `bun scripts/provision-plans.ts --apply`, commit plans.json.
3. Browser check desktop/mobile/dark, `whop apps deploy --render_check`, verify live, push to GitHub.
4. Ask the owner: hide the 12 legacy $5 plans on the Whop store (a new legacy purchase unlocks every bundle of that subject).

## 2026-12-12 night: Bio Semester 1 Final + test rebuild (branch franklin-expansion)
- `bio-final-semester-1` (140 q, 14 sections: Essentials, Ecology, Energy, Homeostasis) built from `content/bio-final-semester-1/` with `bun scripts/build-bundle.ts content/bio-final-semester-1`; both halves independently reviewed; status published LOCALLY ONLY. Not deployed: owner reviews on localhost:3000 first.
- Practice test + study guide rebuilt to copy the owner's free `/biology` test (`src/components/practice-test.tsx`, `learning.tsx`). Never bring back the Codex setup-screen test or the formula/zoom graph widget (`math-graph.tsx` is now a clean figure).
- Answer key for owner review: `bun scripts/export-review.ts src/server/lessons/biology/bio-final-semester-1.json` → `../outputs/`.
- On approval: `bun scripts/provision-plans.ts --apply` ($5 plan for the final), check LEGACY_EXPANSION_CUTOFF vs deploy time, tests/tsc/vite build/leak check, `whop apps deploy --render_check`, push to GitHub (set user.email first).
