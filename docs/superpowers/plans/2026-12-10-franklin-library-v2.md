# Franklin Library v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the thin 78-draft library with deep, verified topic bundles (guide + matching practice test, $5 one time), a redesigned library/reader/practice UI, and an honest per-course coverage map for all 220 Franklin catalog courses.

**Architecture:** Each topic bundle is one JSON file under `src/server/lessons/<department>/<slug>.json` (server-only, loaded lazily after the access check). `scripts/catalog.ts` validates every file, enforces a publish gate, renders a coverage report and writes the public manifest plus the lazy loader index. Rich text and LaTeX math are rendered to HTML/MathML on the server (KaTeX, MathML output) so no math library or answer text reaches public bundles. Purchases stay plan-per-bundle on product `prod_9ykCA5YLCp9RK`.

**Tech Stack:** React 19, TanStack Start, TypeScript, Vite 8, Bun tests, KaTeX (server only), Whop CLI/API.

**Spec:** `docs/superpowers/specs/2026-12-09-franklin-library.md` plus the user's 2026-12-10 handoff (makeover, depth, honesty).

## Global Constraints

- Price: $5 ONE-TIME per topic bundle (guide + its practice test share one entitlement). Never change community subscription pricing.
- Preserve: free Biology test at `/biology`, legacy plan IDs in `src/config.ts`, code unlocks, membership logic for `prod_GXKrleKizkDHl`; `prod_4D45GgB8oErKb` must never qualify.
- Never hand-write `whop.app.json`, `package.json` or the Vite config; dependency changes go through `bun add`.
- Lesson bodies, answers and explanations never ship in client JS; gated responses stay `no-store`.
- Only bundles with `status: "published"` that pass the publish gate are listed or sold. Drafts are counted as drafts in coverage.
- Coverage language is honest: a course is "complete" only when every planned topic in its coverage map is published.
- No copyrighted textbook prose; passages are original or public domain.
- Choice questions never use position-dependent options ("All of the above", "Both A and B") because choices shuffle.

## Review Focus

1. LaTeX inside JSON: `"\frac"` silently becomes form-feed + `rac`. Validator rejects control characters and any math span KaTeX cannot parse.
2. Legacy unlocks: a user holding a legacy code/purchase (`bio-guide`, `chem-test`, …) still opens every bundle mapped to that subject after the rewrite. Test in `tests/access.test.js`.
3. Currency vs math: `$5` in economics text must render as a dollar sign; math uses `\( \)` / `\[ \]` only.
4. Saved practice attempts from older question banks must be discarded, not crash (signature check).
5. Graph expressions with asymptotes (`1/(x-2)`) or invalid input must not draw vertical spikes or throw; parser never uses `eval`/`Function`.

---

### Task 1: Content model v2, JSON store, migration

**Files:** Modify `src/curriculum/types.ts`; create `src/server/lessons/<dept>/*.json`, `scripts/migrate-v1.ts` (one-off); delete `src/server/lessons/{math,science,humanities}.ts` after migration.

**Interfaces (produces):** `Lesson`, `Section`, `Block`, `Question`, `Graph`, `TableData` (see types.ts). `Block` = text | list | table | callout | math | example | graph | terms. `Lesson.status: 'published' | 'draft'`.

- [x] Define types; migrate the 78 v1 drafts into JSON files with `status: "draft"`.
- [ ] Commit.

### Task 2: Catalog validator + publish gate + coverage report

**Files:** `scripts/catalog.ts`, `scripts/lesson-rules.ts`, `tests/catalog.test.js`, `src/curriculum/coverage.json`.

- Structural checks (unique slugs, real course IDs, section/question links, choice identity, numeric parse/tolerance, rubrics), control-character and KaTeX checks for every string.
- Publish gate: ≥4 sections, ≥1,200 guide words, a worked example in every section, ≥6 key terms, ≥4 summary points, ≥20 questions with ≥3 per section, ≥4 application and ≥4 reasoning questions, explanations ≥ 40 characters.
- Writes `src/curriculum/bundles.json` (published only), `src/server/lessons/index.ts` (lazy loaders), `../outputs/franklin-coverage.json` + `docs/coverage.md`.
- `bun scripts/catalog.ts --check <file…>` validates given files only (for authors).

### Task 3: Server delivery with rich text and math

**Files:** `src/server/content.server.ts`, `src/server/rich.server.ts`, `tests/rich.test.js`.

- `renderLesson(lesson): Lesson` returns HTML strings: escape → `**bold**`/`*italic*` → KaTeX MathML for `\( \)`/`\[ \]`. Numeric answers untouched. Cached per slug.
- Build check: `grep` dist/client for a known answer string and `katex` must find nothing.

### Task 4: Graph v2

**Files:** `src/curriculum/expr.ts` (safe recursive-descent parser), `src/components/math-graph.tsx`, `tests/expr.test.js`.

- `compile(expr, vars) → (scope) => number`; supports + − × ÷ ^, unary minus, implicit multiplication, sin cos tan sqrt abs ln log exp, pi, e. Rejects anything else.
- Graph: multiple functions, points, sliders bound to named params, window/zoom/reset, value table, asymptote break when |Δy| exceeds the window.

### Task 5: UI makeover

**Files:** `src/routes/index.tsx`, `src/components/course-library.tsx`, `src/routes/courses/$courseId.tsx`, `src/routes/library/$slug.tsx`, `src/components/learning.tsx`, `src/components/learning-css.ts`, `src/components/rich.tsx`.

- Library: department tiles + search; courses with published topics first; others collapsed and labelled with their coverage status.
- Course page: units → topics (published cards, planned topics muted), cumulative practice.
- Topic page: locked preview (outline, reading time, question mix, one $5 buy, code redeem); unlocked reader (sticky contents rail, section selection, key terms, summary, print) + practice.
- Verify desktop 1440 and mobile 390 in the browser, light and dark, no console errors.

### Task 6: Coverage map for all 220 courses (agent)

- `src/curriculum/coverage.json`: per course `{ kind: 'academic'|'performance'|'service', units: [{ title, topics: [{ title, slug? }] }], note }`, derived from the catalog description and CA standards.

### Task 7: Content wave 1 (agents, parallel, one directory each)

Biology, Chemistry, Physics, Math I, Math II, Math III/Precalc, Calculus AB/BC, Statistics, English 9–12/AP, US History, World History, Government & Economics: about 10 granular bundles each, authored to `docs/authoring.md`.

### Task 8: Independent content review (agents + parent spot checks)

- Reviewer per domain re-solves every numeric/choice item, checks facts, flags issues; fixes applied; only then `status: "published"`.

### Task 9: Commerce

- `scripts/provision-plans.ts`: for each published bundle without a plan, create a $5 one-time plan on `prod_9ykCA5YLCp9RK` with metadata `{ bundle_slug }` and an idempotency key `qf-bundle-<slug>`; write `src/curriculum/plans.json`.

### Task 10: Verify, deploy, sync

- `bun test`, `tsc`, `vite build`, bundle-leak grep, browser checks, `whop apps deploy --render_check`, live checks, push branch to GitHub, update `RESUME.md` and the coverage report.
