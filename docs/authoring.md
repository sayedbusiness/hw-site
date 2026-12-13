# Quiz Forge topic bundle authoring guide

Each topic bundle is a study guide plus its matching practice test, sold together for $5 to students at
Franklin High School (Elk Grove Unified, Elk Grove, California), grades 9–12. A student pays real money for
each one, uses it the night before a test, and trusts every answer. Write the guide a strong teacher would
hand out, not a summary.

## Files

- One bundle = one file: `src/server/lessons/<your-directory>/<slug>.json`. Slug: lowercase-hyphenated, ≤ 48 chars.
- Types: `src/curriculum/types.ts` (`Lesson`, `Section`, `Block`, `Question`, `Graph`). Read it first.
- Course ids: `src/curriculum/courses.json`. The first id in `courseIds` is the primary course.
- Check after every file: `bun scripts/catalog.ts --check src/server/lessons/<dir>/<slug>.json`
  (Bun: `export PATH=/Users/sayedsultani/.npm/_npx/5c4f1b4a21be27f7/node_modules/.bin:$PATH`, run from the repo root).
  Fix every `error:` line and every `gate:` line. Leave `"status": "draft"`; a reviewer publishes it.
- Write each file as soon as it is finished (files are independent; a half-finished run keeps its finished files).
- Touch nothing outside your directory except deleting the superseded draft files you were assigned.

## Depth targets (the validator's gate is the floor, not the goal)

| | Floor (gate) | Target |
|---|---|---|
| Sections | 4 | 5–7, one idea each, ordered so each builds on the last |
| Guide words | 1,200 | 1,800–3,000 |
| Worked examples | 1 per section, ≥ 2 steps | 1–2 per section, 3–6 steps that show the reasoning, not just arithmetic |
| Common mistakes | 1 per section | 2–3 per section, each saying why students make it and how to avoid it |
| Key terms | 6 | 8–15, precise definitions |
| Summary points | 4 | 5–8: what to remember the night before the test |
| Questions | 20 (≥ 3 per section) | 24–32, ≥ 4 per section |
| Difficulty | ≥ 3 foundation, ≥ 4 application, ≥ 4 reasoning | about 25% foundation, 40% application, 35% reasoning |

Use the block types well: `table` for comparisons and data, `callout` (tone `key` for the rule to remember,
`tip`, `warning`), `math` for display equations, `graph` for functions and data, `terms`, `list`.
Science and statistics bundles need real data work: at least 3 questions with a `table` or `graph`
(read a trend, compute a rate, judge a claim, identify variables and controls). Math bundles need numeric
questions with worked solutions. English and history bundles need passage- or source-based questions
(`stimulus`): original passages written by you, or public-domain primary sources quoted briefly and attributed.

## Questions that are worth paying for

- **Foundation**: one fact or definition, precisely worded. **Application**: use the idea in a new
  situation (calculate, classify, predict, read data). **Reasoning**: multi-step, explain why, evaluate a claim,
  design or critique an experiment, compare two models, find the error in someone's work.
- Choice questions have exactly 4 options. One is unambiguously best; the other three are plausible
  misconceptions a real student holds. Options are shuffled, so never write "All/None of the above",
  "Both A and B", or "option C". Keep options similar in length and grammar.
- `answer` for a choice question is the exact text of the right option.
- Numeric: `answer` is a decimal or fraction string ("12.5", "3/4"); `units` when there are units; `tolerance`
  is absolute and fits the precision you ask for (say what to round to in the prompt, e.g. "to the nearest
  tenth" → tolerance 0.05). Compute every numeric answer twice, independently, before writing it.
- Written: a model `answer` plus a `rubric` of 2–4 concrete points a complete response contains.
- Every `explanation` says why the answer is right and, for choice questions, why the most tempting wrong
  option is wrong. Show the work for calculations.

## Accuracy and source rules

- Align with California standards (Common Core math, NGSS, CA ELA and History–Social Science frameworks) and,
  for AP courses, the College Board course framework. Use the course descriptions in
  `../work/curriculum/franklin-2026-27.txt` to stay in scope.
- No copied textbook prose, no copyrighted passages, song lyrics or long quotations. Primary sources in the
  public domain (founding documents, speeches before 1929, court opinions) may be quoted briefly with attribution.
- No dated deadlines, no "your teacher said", no claims about what a specific Franklin teacher assigns.
- State conventions where they vary (significant figures, sign conventions, radians vs degrees, ATP yields).
- Prefer precise, current science: e.g. ATP hydrolysis is exergonic overall but breaking a bond itself
  requires energy; modern estimates of ATP per glucose are about 30–32, textbooks often cite 36–38.
- `references`: 1–3 reputable https links (CA standards pages, OpenStax, College Board, Library of Congress,
  National Archives, Khan Academy). No made-up URLs: use only pages you are confident exist.

## Text and math syntax

- Plain fields (title, description, unit, objectives, prerequisites, section titles, graph captions) are shown
  as-is on public pages: no markup, no LaTeX. Use Unicode there (x², √, π, ≤, Δ, →).
- Rich fields (everything else) allow `**bold**`, `*italic*`, `\n` line breaks, inline math `\\(...\\)` and
  display math `\\[...\\]`. In a math block, `tex` is LaTeX without delimiters.
- **JSON eats single backslashes.** Write `"\\frac{a}{b}"`, `"\\(x^2\\)"`, `"\\theta"`. A single backslash turns
  `\frac` into a form feed and `\theta` into a tab; the validator rejects that and tells you where.
- Chemistry: `"\\(\\ce{2H2 + O2 -> 2H2O}\\)"`, `"\\(\\ce{H2O}\\)"`. Units in text: "9.8 m/s²".
- Dollar signs are plain text ("$5"); `$` is not a math delimiter.

## Graphs

```json
{ "type": "graph", "graph": {
  "caption": "Vertex form: drag a, h and k", "xMin": -8, "xMax": 8, "yMin": -8, "yMax": 8,
  "functions": [{ "expr": "a*(x-h)^2+k", "label": "f(x)" }],
  "params": [{ "name": "a", "min": -3, "max": 3, "step": 0.5, "value": 1 },
             { "name": "h", "min": -5, "max": 5, "step": 1, "value": 2 },
             { "name": "k", "min": -5, "max": 5, "step": 1, "value": -3 }],
  "points": [{ "x": 2, "y": -3, "label": "vertex" }] } }
```

Expressions: `x`, one-letter params (not x or e), `+ - * / ^`, parentheses, `|x|`, implicit multiplication,
`sin cos tan asin acos atan sqrt cbrt abs ln log exp floor ceil`, `pi`, `e`. Radians. Scatter data: `points`
with `functions: []` (or a fitted line).

## Shape of a file (abbreviated)

```json
{
  "slug": "chem-mole-molar-mass", "title": "The mole and molar mass",
  "description": "Count particles by weighing them: Avogadro's number, molar mass and conversions.",
  "department": "Science", "subject": "Chemistry", "courseIds": ["04204", "04209"],
  "unit": "Quantities in chemistry", "status": "draft",
  "prerequisites": ["Scientific notation", "Reading the periodic table"],
  "objectives": ["Convert between mass, moles and particles", "..."],
  "keyTerms": [{ "term": "Mole", "definition": "6.022 × 10²³ particles of a substance." }],
  "summary": ["Moles connect the scale you can weigh to the particles you cannot count.", "..."],
  "sections": [{
    "id": "avogadro", "title": "Why chemists count in moles",
    "blocks": [
      { "type": "text", "text": "A mole is **6.022 × 10²³** particles, so \\(1\\ \\text{mol}\\) of carbon-12 has a mass of exactly 12 g." },
      { "type": "callout", "tone": "key", "title": "The bridge", "text": "grams ⇄ moles ⇄ particles" },
      { "type": "example", "title": "Particles in a sample", "prompt": "How many molecules are in 0.250 mol of \\(\\ce{CO2}\\)?",
        "steps": ["Multiply by Avogadro's number: \\(0.250 \\times 6.022 \\times 10^{23}\\)", "= \\(1.51 \\times 10^{23}\\) molecules (3 significant figures)"],
        "answer": "\\(1.51 \\times 10^{23}\\) molecules" }
    ],
    "pitfalls": ["Dividing by Avogadro's number when converting moles to particles: more particles than moles, so multiply."]
  }],
  "questions": [{
    "id": "q1", "section": "avogadro", "difficulty": "application", "type": "numeric",
    "prompt": "What is the mass in grams of 0.500 mol of water? Round to the nearest tenth.",
    "answer": "9.0", "tolerance": 0.05, "units": "g",
    "explanation": "Molar mass of \\(\\ce{H2O}\\) = 2(1.008) + 16.00 = 18.02 g/mol; 0.500 × 18.02 = 9.01 ≈ 9.0 g."
  }],
  "references": [{ "label": "OpenStax Chemistry 2e: The Mole", "url": "https://openstax.org/books/chemistry-2e/pages/3-1-formula-mass-and-the-mole-concept" }]
}
```
