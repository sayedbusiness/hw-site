/**
 * Author text → HTML, on the server only (imported by content.server.ts and the catalog scripts, never by a route
 * or component, so KaTeX and lesson text stay out of the browser bundle).
 *
 * Author syntax: **bold**, *italic*, line breaks, inline math \( … \) and display math \[ … \]. Chemistry uses
 * mhchem inside math: \( \ce{2H2 + O2 -> 2H2O} \). Everything else is escaped, so lesson text can never inject
 * markup. A literal dollar sign needs no escaping ("$5").
 */
import katex from 'katex'
import 'katex/contrib/mhchem'

import type { Block, Lesson, Question, TableData } from '../curriculum/types'

// Tab, form feed, backspace and friends: what "\frac", "\theta", "\beta" become when a JSON string loses a backslash.
const CONTROL = /[\u0000-\u0009\u000b-\u001f\u007f]/

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

function inlineMarks(escaped: string): string {
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?!\s)([^*]+?)\*(?![*\w])/g, '$1<em>$2</em>')
    .replace(/\n/g, '<br>')
}

function tex(source: string, displayMode: boolean): string {
  if (source.includes('\n')) throw new Error(`newline inside math (a lost backslash such as \\n…?): ${source}`)
  return katex.renderToString(source, { displayMode, output: 'mathml', throwOnError: true, strict: 'ignore' })
}

type Piece = { kind: 'text' | 'inline' | 'display'; value: string }

function split(src: string): Piece[] {
  const pieces: Piece[] = []
  let i = 0
  while (i < src.length) {
    const open = src.slice(i).search(/\\\(|\\\[/)
    if (open < 0) {
      pieces.push({ kind: 'text', value: src.slice(i) })
      break
    }
    const start = i + open
    const display = src[start + 1] === '['
    const close = src.indexOf(display ? '\\]' : '\\)', start + 2)
    if (close < 0) throw new Error(`unclosed ${display ? '\\[' : '\\('} in: ${src.slice(start, start + 40)}`)
    if (start > i) pieces.push({ kind: 'text', value: src.slice(i, start) })
    pieces.push({ kind: display ? 'display' : 'inline', value: src.slice(start + 2, close).trim() })
    i = close + 2
  }
  return pieces
}

/** Renders one author string. Throws on control characters, unclosed delimiters or LaTeX KaTeX cannot parse. */
export function richHtml(src: string): string {
  if (CONTROL.test(src)) {
    const at = src.search(CONTROL)
    throw new Error(`control character U+${src.charCodeAt(at).toString(16).padStart(4, '0')} (lost backslash?) near: ${JSON.stringify(src.slice(Math.max(0, at - 15), at + 15))}`)
  }
  return split(src)
    .map((p) => {
      if (p.kind === 'text') {
        if (/\\[)\]]/.test(p.value)) throw new Error(`closing math delimiter without an opening one: ${p.value.slice(0, 60)}`)
        return inlineMarks(escapeHtml(p.value))
      }
      return tex(p.value, p.kind === 'display')
    })
    .join('')
}

/** Plain fields (titles, descriptions, objectives) are public and shown without rendering: no markup or math. */
export function plainErrors(src: string): string[] {
  const errors: string[] = []
  if (CONTROL.test(src)) errors.push(`control character in plain text: ${JSON.stringify(src.slice(0, 60))}`)
  if (/\\[([)\]]|\*\*/.test(src)) errors.push(`math or markup in a plain-text field (use Unicode, e.g. x², √): ${src.slice(0, 60)}`)
  return errors
}

const table = (t: TableData, f: (s: string) => string): TableData => ({
  ...(t.caption ? { caption: f(t.caption) } : {}),
  columns: t.columns.map(f),
  rows: t.rows.map((r) => r.map(f)),
})

function block(b: Block, f: (s: string) => string): Block {
  switch (b.type) {
    case 'text':
      return { ...b, text: f(b.text) }
    case 'list':
      return { ...b, items: b.items.map(f) }
    case 'table':
      return { ...b, table: table(b.table, f) }
    case 'callout':
      return { ...b, text: f(b.text), ...(b.title ? { title: f(b.title) } : {}) }
    case 'math':
      return { ...b, tex: f(`\\[${b.tex}\\]`) }
    case 'example':
      return { ...b, prompt: f(b.prompt), steps: b.steps.map(f), answer: f(b.answer), ...(b.title ? { title: f(b.title) } : {}) }
    case 'terms':
      return { ...b, items: b.items.map((t) => ({ term: f(t.term), definition: f(t.definition) })) }
    case 'graph':
      return b
  }
}

function question(q: Question, f: (s: string) => string): Question {
  return {
    ...q,
    prompt: f(q.prompt),
    ...(q.stimulus ? { stimulus: f(q.stimulus) } : {}),
    ...(q.table ? { table: table(q.table, f) } : {}),
    ...(q.choices ? { choices: q.choices.map(f) } : {}),
    // A numeric answer stays a number for grading; choice answers render exactly like their option.
    answer: q.type === 'numeric' ? q.answer : f(q.answer),
    explanation: f(q.explanation),
    ...(q.rubric ? { rubric: q.rubric.map(f) } : {}),
  }
}

/** Applies `f` to every rich-text field of a lesson (the same walk validates and renders). */
export function mapRich(lesson: Lesson, f: (s: string) => string): Lesson {
  return {
    ...lesson,
    keyTerms: lesson.keyTerms.map((t) => ({ term: f(t.term), definition: f(t.definition) })),
    summary: lesson.summary.map(f),
    sections: lesson.sections.map((s) => ({ ...s, blocks: s.blocks.map((b) => block(b, f)), pitfalls: s.pitfalls.map(f) })),
    questions: lesson.questions.map((q) => question(q, f)),
  }
}

export const renderLessonHtml = (lesson: Lesson): Lesson => mapRich(lesson, richHtml)
