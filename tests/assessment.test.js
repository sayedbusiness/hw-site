import { describe, it, expect } from 'bun:test'
import { parseNumber, isCorrect, prepareQuestions, summarize } from '../src/curriculum/assessment'
const base = { id: 'q', section: 's', prompt: 'Solve', difficulty: 'application', explanation: 'Reason' }
describe('assessment scoring', () => {
  it('accepts signed decimals and fractions but not executable input or blanks', () => {
    for (const [raw, value] of [
      ['-3/4', -0.75],
      ['−.5', -0.5],
      ['1e3', 1000],
      ['0', 0],
    ])
      expect(parseNumber(raw)).toBe(value)
    for (const raw of ['', ' ', '1/0', '2+3', '0x10', 'NaN', 'Infinity', '1/2/3', '1;alert(1)'])
      expect(parseNumber(raw)).toBeNull()
  })
  it('uses exact choice identity after shuffling', () => {
    const q = { ...base, type: 'choice', choices: ['A', 'B', 'C'], answer: 'B' }
    for (let i = 0; i < 20; i++) {
      const [test] = prepareQuestions([q], ['s'], 1)
      expect(test.choices.sort()).toEqual(['A', 'B', 'C'])
      expect(isCorrect(test, 'B')).toBe(true)
      expect(isCorrect(test, 'A')).toBe(false)
    }
  })
  it('uses absolute tolerance and never scores unanswered zero correct', () => {
    const q = { ...base, type: 'numeric', answer: '0', tolerance: 0.01 }
    expect(isCorrect(q, '')).toBe(false)
    expect(isCorrect(q, '.005')).toBe(true)
    expect(isCorrect(q, '.02')).toBe(false)
    expect(isCorrect({ ...q, answer: '0.5', tolerance: 0 }, '1/2')).toBe(true)
  })
  it('excludes written rubric work from automatically graded percentage', () => {
    const qs = [
      { ...base, type: 'choice', answer: 'B' },
      { ...base, id: 'w', type: 'written', answer: 'Model' },
    ]
    expect(summarize(qs, { q: 'B' })).toEqual({
      correct: 1,
      total: 1,
      percent: 100,
      unanswered: 1,
      written: 1,
      missed: [],
    })
  })
  it('limits coverage to selected sections', () =>
    expect(prepareQuestions([{ ...base, type: 'choice', answer: 'A' }], ['other'], 10)).toEqual([]))
})
