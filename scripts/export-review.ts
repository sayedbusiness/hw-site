/**
 * Writes one self-contained HTML page with a bundle's whole study guide and every question with its answer and
 * explanation, for the owner to review before it goes on sale. Never shipped: the page holds the answer key.
 *
 *   bun scripts/export-review.ts src/server/lessons/biology/bio-final-semester-1.json [out.html]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import type { Block, Lesson, Question, TableData } from '../src/curriculum/types'
import { renderLessonHtml } from '../src/server/rich'

const src = process.argv[2]
if (!src) {
  console.error('usage: bun scripts/export-review.ts <lesson.json> [out.html]')
  process.exit(2)
}
const lesson = renderLessonHtml(JSON.parse(readFileSync(src, 'utf8')) as Lesson)
const out = process.argv[3] ?? `../outputs/${basename(src, '.json')}-review.html`
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const table = (t: TableData) =>
  `<table>${t.caption ? `<caption>${t.caption}</caption>` : ''}<thead><tr>${t.columns.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`

const graph = (g: NonNullable<Question['graph']>) =>
  `<div class="graph"><b>Interactive graph</b> (on the site): ${g.caption}<br><small>x ${g.xMin}…${g.xMax}, y ${g.yMin}…${g.yMax}${g.xLabel ? ` · x: ${esc(g.xLabel)}` : ''}${g.yLabel ? ` · y: ${esc(g.yLabel)}` : ''}</small><ul>${g.functions
    .map((f) => `<li><code>y = ${esc(f.expr)}</code>${f.label ? ` (${esc(f.label)})` : ''}</li>`)
    .join('')}${(g.points ?? []).map((p) => `<li>point (${p.x}, ${p.y})${p.label ? ` ${esc(p.label)}` : ''}</li>`).join('')}</ul></div>`

const block = (b: Block): string => {
  switch (b.type) {
    case 'text':
      return `<p>${b.text}</p>`
    case 'list':
      return `<${b.ordered ? 'ol' : 'ul'}>${b.items.map((i) => `<li>${i}</li>`).join('')}</${b.ordered ? 'ol' : 'ul'}>`
    case 'table':
      return table(b.table)
    case 'callout':
      return `<aside class="callout ${b.tone}">${b.title ? `<b>${b.title}</b><br>` : ''}${b.text}</aside>`
    case 'math':
      return `<div class="math">${b.tex}</div>`
    case 'example':
      return `<div class="example"><b>${b.title ?? 'Worked example'}</b><p>${b.prompt}</p><ol>${b.steps.map((s) => `<li>${s}</li>`).join('')}</ol><p><b>Answer:</b> ${b.answer}</p></div>`
    case 'graph':
      return graph(b.graph)
    case 'terms':
      return `<dl>${b.items.map((t) => `<dt>${t.term}</dt><dd>${t.definition}</dd>`).join('')}</dl>`
  }
}

let n = 0
const question = (q: Question) => {
  n++
  const choices = q.choices
    ? `<ol type="A">${q.choices.map((c) => `<li class="${c === q.answer ? 'right' : ''}">${c}${c === q.answer ? ' ✓' : ''}</li>`).join('')}</ol>`
    : `<p class="right"><b>Answer:</b> ${q.answer}${q.units ? ` ${q.units}` : ''}${q.tolerance ? ` (± ${q.tolerance})` : ''}</p>`
  return `<article class="q"><header>${n}. <span class="tag">${q.difficulty}</span> <span class="id">${q.id}</span></header>${q.stimulus ? `<div class="stim">${q.stimulus}</div>` : ''}${q.table ? table(q.table) : ''}${q.graph ? graph(q.graph) : ''}<p class="prompt">${q.prompt}</p>${choices}<p class="why"><b>Why:</b> ${q.explanation}</p></article>`
}

const words = JSON.stringify(lesson.sections).length
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Review: ${esc(lesson.title)}</title><style>
body{font:16px/1.6 -apple-system,system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px 18px 80px;color:#1b1f24}
h1{font-size:28px;line-height:1.2}h2{margin-top:48px;padding-top:16px;border-top:2px solid #1b1f24}h3{margin-top:28px}
table{border-collapse:collapse;margin:12px 0;font-size:14px}th,td{border:1px solid #c9cfd6;padding:4px 8px;text-align:left}caption{text-align:left;font-size:13px;color:#555}
.callout{border:1px solid #9cc5a1;background:#f1f8f2;border-radius:8px;padding:10px 12px;margin:12px 0}.callout.warning{border-color:#e3b27a;background:#fdf6ec}
.example{border:1px solid #c9cfd6;border-radius:8px;padding:10px 14px;margin:12px 0;background:#fafbfc}
.graph{border:1px dashed #9aa4ae;border-radius:8px;padding:8px 12px;margin:12px 0;font-size:14px}
dt{font-weight:600}dd{margin:0 0 8px 16px}.math{margin:10px 0;overflow-x:auto}
.q{border:1px solid #d5dbe1;border-radius:10px;padding:12px 14px;margin:14px 0;break-inside:avoid}.q header{font-weight:600}
.tag{font-size:12px;border:1px solid #9aa4ae;border-radius:99px;padding:1px 8px;font-weight:500}.id{font-size:12px;color:#777;font-weight:400}
.stim{background:#f4f6f8;border-radius:6px;padding:8px 10px;margin:8px 0}.right{color:#14652c;font-weight:600}.why{font-size:15px;color:#333}
.note{background:#fff7d6;border:1px solid #e8cf6a;border-radius:8px;padding:10px 12px}
</style></head><body>
<p class="note"><b>Review copy with the answer key.</b> Not for students. On the site the questions and choices are shuffled on every attempt.</p>
<h1>${lesson.title}</h1><p>${lesson.description}</p>
<p><b>${lesson.sections.length} sections · ${lesson.questions.length} questions</b> (${['foundation', 'application', 'reasoning']
  .map((d) => `${lesson.questions.filter((q) => q.difficulty === d).length} ${d}`)
  .join(', ')})</p>
<h3>Learning goals</h3><ul>${lesson.objectives.map((o) => `<li>${o}</li>`).join('')}</ul>
<h3>Contents</h3><ol>${lesson.sections.map((s) => `<li><a href="#${s.id}">${s.title}</a></li>`).join('')}</ol>
<h2>Study guide</h2>
${lesson.sections
  .map((s) => `<section id="${s.id}"><h3>${s.title}</h3>${s.blocks.map(block).join('')}<aside class="callout warning"><b>Common mistakes</b><ul>${s.pitfalls.map((p) => `<li>${p}</li>`).join('')}</ul></aside></section>`)
  .join('')}
<h3>Remember for the test</h3><ul>${lesson.summary.map((s) => `<li>${s}</li>`).join('')}</ul>
<h2>Practice final with answer key</h2>
${lesson.sections.map((s) => `<h3>${s.title}</h3>${lesson.questions.filter((q) => q.section === s.id).map(question).join('')}`).join('')}
<h3>Sources</h3><ul>${lesson.references.map((r) => `<li><a href="${esc(r.url)}">${r.label}</a></li>`).join('')}</ul>
</body></html>`
writeFileSync(out, html)
console.log(`wrote ${out} (${lesson.questions.length} questions, ${Math.round(html.length / 1024)} KB, sections json ${words} chars)`)
