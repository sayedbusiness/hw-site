/**
 * Public metadata and serializable learning types.
 *
 * Lesson bodies, answers and explanations are server-only data (src/server/lessons/**). The browser receives a
 * Lesson only after the server has checked access, and by then every text field has been rendered to HTML on the
 * server (src/server/rich.server.ts): **bold**, *italic*, inline math \( … \) and display math \[ … \].
 */

export type Course = { id: string; name: string; department: string; grades: string; page: number }

/** A table of data or comparisons. Cells are rich text. */
export type TableData = { caption?: string; columns: string[]; rows: string[][] }

/** A named slider parameter that function expressions may use, e.g. `a` in `a*(x-h)^2+k`. */
export type GraphParam = { name: string; label?: string; min: number; max: number; step: number; value: number }

/**
 * An interactive coordinate graph. Expressions use x, the named params, + - * / ^, parentheses, implicit
 * multiplication and sin cos tan sqrt abs ln log exp pi e. Angles are radians unless the caption says otherwise.
 */
export type Graph = {
  caption: string
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  functions: { expr: string; label?: string }[]
  points?: { x: number; y: number; label?: string }[]
  params?: GraphParam[]
  xLabel?: string
  yLabel?: string
}

export type Block =
  | { type: 'text'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'table'; table: TableData }
  | { type: 'callout'; tone: 'key' | 'tip' | 'warning'; title?: string; text: string }
  | { type: 'math'; tex: string }
  | { type: 'example'; title?: string; prompt: string; steps: string[]; answer: string }
  | { type: 'graph'; graph: Graph }
  | { type: 'terms'; items: { term: string; definition: string }[] }

export type Section = { id: string; title: string; blocks: Block[]; pitfalls: string[] }

export type Question = {
  id: string
  /** The section this question assesses. */
  section: string
  prompt: string
  /** A passage, scenario or source excerpt shown above the prompt. */
  stimulus?: string
  table?: TableData
  graph?: Graph
  difficulty: 'foundation' | 'application' | 'reasoning'
  type: 'choice' | 'numeric' | 'written'
  /** Choice questions: the exact text of each option. Options are shuffled, so none may refer to another. */
  choices?: string[]
  /** choice: the exact text of the correct option. numeric: a decimal or fraction. written: a model response. */
  answer: string
  /** numeric: absolute tolerance. */
  tolerance?: number
  units?: string
  explanation: string
  /** written: what a complete response includes, for self-assessment. */
  rubric?: string[]
}

export type Lesson = {
  slug: string
  title: string
  description: string
  /** Catalog department, e.g. "Science". */
  department: string
  /** Display subject, e.g. "Biology". */
  subject: string
  /** Catalog course ids this topic serves. The first is the primary course. */
  courseIds: string[]
  /** Unit name inside the primary course, e.g. "Energy in living systems". */
  unit: string
  status: 'published' | 'draft'
  /** 'final' combines a whole semester's topics and sells at FINAL_PRICE_USD. Default 'topic'. */
  format?: 'topic' | 'final'
  prerequisites: string[]
  objectives: string[]
  keyTerms: { term: string; definition: string }[]
  summary: string[]
  sections: Section[]
  questions: Question[]
  references: { label: string; url: string }[]
}

/** Public, answer-free description of a published bundle (src/curriculum/bundles.json). */
export type BundleMeta = Pick<
  Lesson,
  'slug' | 'title' | 'description' | 'department' | 'subject' | 'courseIds' | 'unit' | 'objectives' | 'prerequisites' | 'format'
> & {
  sections: { id: string; title: string }[]
  questionCount: number
  questionMix: { foundation: number; application: number; reasoning: number; written: number }
  readingMinutes: number
  words: number
}

/** Planned topics for one course: what a complete study set for the course covers. */
export type CoursePlan = {
  kind: 'academic' | 'performance' | 'service'
  note?: string
  units: { title: string; topics: { title: string; slug?: string }[] }[]
}
