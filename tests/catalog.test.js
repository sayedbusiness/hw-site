import { describe, expect, test } from 'bun:test'
import courses from '../src/curriculum/courses.json'
import { renderLessonHtml } from '../src/server/rich'
import { validateLesson } from '../scripts/lesson-rules'
import sample from './fixtures/qa-sample-lesson.json'

const ids = new Set(courses.map((c) => c.id))
const clone = () => structuredClone(sample)

describe('validateLesson', () => {
  test('the QA sample has no errors but fails the publish gate', () => {
    const { errors, gate } = validateLesson(clone(), ids, '/x/qa-sample-lesson.json')
    expect(errors).toEqual([])
    expect(gate.length).toBeGreaterThan(0)
  })
  test('catches a lost backslash, a bad graph expression and a mismatched choice answer', () => {
    const l = clone()
    l.sections[0].blocks[0].text = 'Area \\(\frac{1}{2}\\)'
    l.sections[0].blocks[6].graph.functions[0].expr = 'm*x+alert(1)'
    l.questions[1].answer = '-3'
    const { errors } = validateLesson(l, ids)
    expect(errors.some((e) => e.includes('control character'))).toBe(true)
    expect(errors.some((e) => e.includes('expression'))).toBe(true)
    expect(errors.some((e) => e.includes('exactly match'))).toBe(true)
  })
  test('rejects positional choices and unknown courses', () => {
    const l = clone()
    l.questions[1].choices[3] = 'All of the above'
    l.courseIds = ['99999']
    const { errors } = validateLesson(l, ids)
    expect(errors.some((e) => e.includes('position-dependent'))).toBe(true)
    expect(errors.some((e) => e.includes('unknown course'))).toBe(true)
  })
})

describe('renderLessonHtml', () => {
  test('escapes author markup, renders math, keeps numeric answers raw', () => {
    const r = renderLessonHtml(clone())
    expect(r.sections[0].blocks[0].text).toContain('&lt;script&gt;')
    expect(r.sections[0].blocks[0].text).toContain('<math')
    expect(r.questions[0].answer).toBe('6')
    expect(r.questions[1].choices).toContain(r.questions[1].answer)
  })
})
