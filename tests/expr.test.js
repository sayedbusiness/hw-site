import { describe, expect, test } from 'bun:test'
import { compile, isValidExpr } from '../src/curriculum/expr'

const at = (src, x, scope = {}) => compile(src, ['x', ...Object.keys(scope)])({ x, ...scope })

describe('compile', () => {
  test('precedence, unary minus and right-associative powers', () => {
    expect(at('-x^2', 3)).toBe(-9)
    expect(at('2^3^2', 0)).toBe(512)
    expect(at('2^-1', 0)).toBe(0.5)
    expect(at('1+2*3', 0)).toBe(7)
  })
  test('implicit multiplication and params', () => {
    expect(at('2x', 4)).toBe(8)
    expect(at('3(x+1)', 1)).toBe(6)
    expect(at('a*(x-h)^2+k', 3, { a: 2, h: 1, k: -1 })).toBe(7)
    expect(at('ax+b', 2, { a: 3, b: 1 })).toBe(7)
  })
  test('functions, constants and absolute value', () => {
    expect(at('sin(pi/2)', 0)).toBeCloseTo(1)
    expect(at('ln(e)', 0)).toBeCloseTo(1)
    expect(at('log(1000)', 0)).toBeCloseTo(3)
    expect(at('|x-5|', 2)).toBe(3)
    expect(at('sqrt x', 9)).toBe(3)
    expect(at('sin(x)^2', 1)).toBeCloseTo(Math.sin(1) ** 2)
  })
  test('domain errors are NaN or infinite, never throws', () => {
    expect(at('sqrt(x)', -1)).toBeNaN()
    expect(at('1/(x-2)', 2)).toBe(Infinity)
  })
  test('rejects anything that is not math', () => {
    for (const bad of ['alert(1)', 'x.constructor', 'y+1', 'x+', '(x', 'x;1', 'process', '']) expect(isValidExpr(bad)).toBe(false)
  })
})
