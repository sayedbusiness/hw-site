import type { Question } from './types'

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Accept a decimal, scientific notation or one explicit fraction, never executable expressions. */
export function parseNumber(input: string): number | null {
  const text = input.trim().replace(/−/g, '-')
  if (!text || text.length > 100) return null
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i
  const parts = text.split('/').map((s) => s.trim())
  if (parts.length > 2 || parts.some((p) => !decimal.test(p))) return null
  const value = parts.length === 2 ? Number(parts[0]) / Number(parts[1]) : Number(parts[0])
  return Number.isFinite(value) ? value : null
}

export function isCorrect(q: Question, response: string | undefined): boolean {
  if (!response?.trim() || q.type === 'written') return false
  if (q.type === 'choice') return response === q.answer
  const value = parseNumber(response),
    expected = parseNumber(q.answer)
  return (
    value !== null &&
    expected !== null &&
    Math.abs(value - expected) <= (q.tolerance ?? 0) + Number.EPSILON * Math.max(1, Math.abs(expected)) * 4
  )
}

export function summarize(questions: Question[], answers: Record<string, string>) {
  const graded = questions.filter((q) => q.type !== 'written')
  const correct = graded.filter((q) => isCorrect(q, answers[q.id])).length
  return {
    correct,
    total: graded.length,
    percent: graded.length ? Math.round((correct / graded.length) * 100) : null,
    unanswered: questions.filter((q) => !answers[q.id]?.trim()).length,
    written: questions.length - graded.length,
    missed: graded.filter((q) => !isCorrect(q, answers[q.id])).map((q) => q.id),
  }
}

export function prepareQuestions(bank: Question[], sections: string[], count: number): Question[] {
  return shuffle(bank.filter((q) => sections.includes(q.section)))
    .slice(0, Math.max(1, count))
    .map((q) => ({ ...q, choices: q.choices ? shuffle(q.choices) : undefined }))
}
