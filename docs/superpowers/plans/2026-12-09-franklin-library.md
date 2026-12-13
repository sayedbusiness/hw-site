# Franklin curriculum library implementation plan

> **For agentic workers:** Use superpowers:subagent-driven-development for independent content domains; parent integrates and reviews.

**Goal:** A Franklin High School class/topic library with substantive guides, test-worthy practice, interactive math, and one $5 entitlement per guide/test pair.
**Architecture:** Public course and bundle metadata are separate from server-only lesson and answer banks. Existing Whop identity and database unlocks protect both study and practice. A shared renderer and assessment engine consume typed lessons. Course tests combine only authorized bundles.
**Tech Stack:** React, TanStack Start, TypeScript, Whop, Bun, SVG.

## 1. Inventory and contracts
- [x] Extract all 220 course entries from Franklin's official 2026–27 catalog; retain course code, department, grade range and PDF page.
- [x] Define serializable Lesson, Section, Question and GraphSpec in src/curriculum/types.ts. Choice answers are exact choice text, never position-dependent. Numeric tolerance is absolute. Written responses use explicit self-assessment rubrics.
- [ ] Produce public manifest from server lesson data; assert unique slugs, valid course/section references, nonempty worked examples and explanations, valid choices and finite numeric answers.

## 2. Independently authored curriculum
- [ ] src/server/lessons/math.ts: Mathematics I–III, precalculus, calculus AB/BC, probability/statistics, financial and applied math. Connect support and split courses only where content genuinely matches.
- [ ] src/server/lessons/science.ts: all science courses, supplied biology guide accuracy edits, experimental design, data interpretation and calculations.
- [ ] src/server/lessons/humanities.ts: English and history/social science, original passages, document analysis, argument and reasoning, language support.
- [ ] src/server/lessons/electives.ts: CTE, arts, languages, health, PE and electives; practical rubrics alongside knowledge checks. Performance/lab requirements remain distinct from quizzes.
- [ ] Record exact topic coverage; do not label partially covered courses complete. Authors review their own answers, parent independently spot-checks and runs consistency checks.

## 3. Learning tools
- [ ] src/curriculum/assessment.ts: shuffle stable answer identities, selected sections, numeric fractions/tolerance, score excludes rubric-only writing from auto-score.
- [ ] src/components/learning.tsx: guide section selector, worked examples, pitfalls, printing, test setup/attempt/results, timed and practice modes, flags, missed-only retakes and device-local resume with schema validation.
- [ ] src/components/math-graph.tsx: parameter controls, labeled SVG axes, bounded view window, reset and accessible value table. Use typed functions, never eval.
- [ ] tests/assessment.test.ts: answer identities after shuffle, fractional/negative answers, zero tolerance, blank input, written scoring and selected coverage.

## 4. Discovery and access
- [ ] src/components/course-library.tsx: searchable course directory, subject filter, selected class and topic search, published coverage counts.
- [ ] src/routes/index.tsx: replace false page counts and old placeholder cards, retain existing free biology route.
- [ ] src/library.ts, src/server/content.server.ts, src/access.ts, src/server/fns.ts: bundles and server-checked delivery; preserve old unlocks through explicit alias migration.
- [ ] src/routes/library/$slug.tsx: guide/practice route on same entitlement; locked page shows genuine coverage and one $5 purchase.
- [ ] Course cumulative assessment server function returns lessons only after per-bundle access checks.

## 5. Commerce and release
- [ ] Verify actual library product; create real one-time $5 variants for ready bundles using Whop tools/CLI, save resulting IDs; no changes to community subscription pricing.
- [ ] Run Bun tests, TypeScript, build, and Whop render_check. Check public production assets exclude lesson answer text.
- [ ] Run Whop dev and inspect directory, selectors, guide, graph, test, results, signed-out purchase gate and mobile layout in browser. No production auth bypass.
- [ ] Review access tests: active intended-product member, archived/foreign/expired memberships, prior unlocks, payment matching and unavailable service.
- [ ] Deploy verified build, inspect live routes, sync GitHub, record exact coverage and limitations.
