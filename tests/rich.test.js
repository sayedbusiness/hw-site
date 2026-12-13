import { describe, expect, test } from 'bun:test'
import { plainErrors, richHtml } from '../src/server/rich'

describe('richHtml', () => {
  test('escapes markup and applies bold/italic', () => {
    expect(richHtml('<b>x</b> **bold** and *it*')).toBe('&lt;b&gt;x&lt;/b&gt; <strong>bold</strong> and <em>it</em>')
  })
  test('renders inline and display math to MathML', () => {
    expect(richHtml('Area \\(\\frac{1}{2}bh\\)')).toContain('<mfrac>')
    expect(richHtml('\\[x^2\\]')).toContain('display="block"')
  })
  test('renders mhchem formulas', () => {
    expect(richHtml('\\(\\ce{H2O}\\)')).toContain('<math')
  })
  test('dollar signs stay text', () => {
    expect(richHtml('It costs $5 and $10.')).toBe('It costs $5 and $10.')
  })
  test('rejects a lost backslash (JSON "\\frac" became a form feed)', () => {
    expect(() => richHtml('\\(\frac{1}{2}\\)')).toThrow(/control character/)
    expect(() => richHtml('angle \\(\theta\\)')).toThrow(/control character/)
  })
  test('rejects unclosed math and bad LaTeX', () => {
    expect(() => richHtml('\\(x^2')).toThrow(/unclosed/)
    expect(() => richHtml('\\(\\frac{1}\\)')).toThrow()
  })
  test('newlines become <br> in text', () => {
    expect(richHtml('a\nb')).toBe('a<br>b')
  })
})

describe('plainErrors', () => {
  test('flags math and markup in plain fields', () => {
    expect(plainErrors('Solve \\(x^2\\)').length).toBe(1)
    expect(plainErrors('**Bold** title').length).toBe(1)
    expect(plainErrors('Solve x² − 4 = 0')).toEqual([])
  })
})
