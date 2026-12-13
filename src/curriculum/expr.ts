/**
 * A small, safe expression compiler for graphs: no eval, no Function, no property access.
 *
 * Grammar: numbers, the allowed variable names, + - * / ^ (right-associative), unary minus, parentheses,
 * |absolute value|, implicit multiplication (2x, 3(x+1), ab), functions and the constants pi and e.
 * -x^2 means -(x^2). Domain errors evaluate to NaN or ±Infinity rather than throwing.
 */

export type Scope = Record<string, number>
export type Compiled = (scope: Scope) => number

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  floor: Math.floor,
  ceil: Math.ceil,
  sign: Math.sign,
}
const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E }

type Token = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string }

export class ExprError extends Error {}

function tokenize(src: string, vars: Set<string>): Token[] {
  const tokens: Token[] = []
  const s = src.replace(/−/g, '-').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi')
  let i = 0
  while (i < s.length) {
    const ch = s[i]
    if (/\s/.test(ch)) {
      i++
    } else if (/[0-9.]/.test(ch)) {
      const m = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(s.slice(i))
      if (!m) throw new ExprError(`bad number at ${i}`)
      tokens.push({ t: 'num', v: Number(m[0]) })
      i += m[0].length
    } else if (/[a-z]/i.test(ch)) {
      const word = /^[a-z]+/i.exec(s.slice(i))![0]
      i += word.length
      if (word in FUNCTIONS || word in CONSTANTS || vars.has(word)) tokens.push({ t: 'id', v: word })
      else if ([...word].every((c) => vars.has(c) || c in CONSTANTS))
        for (const c of word) tokens.push({ t: 'id', v: c })
      else throw new ExprError(`unknown name "${word}"`)
    } else if ('+-*/^()|,'.includes(ch)) {
      tokens.push({ t: 'op', v: ch })
      i++
    } else {
      throw new ExprError(`unexpected "${ch}"`)
    }
  }
  return tokens
}

export function compile(src: string, varNames: string[] = ['x']): Compiled {
  if (typeof src !== 'string' || !src.trim() || src.length > 200) throw new ExprError('empty or too long')
  const vars = new Set(varNames)
  const tokens = tokenize(src, vars)
  let pos = 0
  const peek = () => tokens[pos]
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v
  const expect = (v: string) => {
    if (!isOp(v)) throw new ExprError(`expected "${v}"`)
    pos++
  }

  function sum(): Compiled {
    let left = product()
    while (isOp('+') || isOp('-')) {
      const op = tokens[pos++].v
      const a = left,
        b = product()
      left = op === '+' ? (s) => a(s) + b(s) : (s) => a(s) - b(s)
    }
    return left
  }
  // Starts an implicit product: a number, a name, or an opening parenthesis right after a complete factor.
  const startsFactor = () => {
    const tk = peek()
    return !!tk && (tk.t === 'num' || tk.t === 'id' || (tk.t === 'op' && tk.v === '('))
  }
  function product(): Compiled {
    let left = unary()
    while (true) {
      if (isOp('*') || isOp('/')) {
        const op = tokens[pos++].v
        const a = left,
          b = unary()
        left = op === '*' ? (s) => a(s) * b(s) : (s) => a(s) / b(s)
      } else if (startsFactor()) {
        const a = left,
          b = power()
        left = (s) => a(s) * b(s)
      } else return left
    }
  }
  function unary(): Compiled {
    if (isOp('-')) {
      pos++
      const a = unary()
      return (s) => -a(s)
    }
    if (isOp('+')) {
      pos++
      return unary()
    }
    return power()
  }
  function power(): Compiled {
    const base = primary()
    if (isOp('^')) {
      pos++
      const exponent = unary()
      return (s) => base(s) ** exponent(s)
    }
    return base
  }
  function primary(): Compiled {
    const tk = tokens[pos++]
    if (!tk) throw new ExprError('unexpected end')
    if (tk.t === 'num') return () => tk.v
    if (tk.t === 'op' && tk.v === '(') {
      const inner = sum()
      expect(')')
      return inner
    }
    if (tk.t === 'op' && tk.v === '|') {
      const inner = sum()
      expect('|')
      return (s) => Math.abs(inner(s))
    }
    if (tk.t === 'id') {
      const fn = FUNCTIONS[tk.v]
      if (fn) {
        // sin x and sin(x) both work; sin x^2 means sin(x^2).
        const arg = isOp('(') ? (pos++, ((inner) => (expect(')'), inner))(sum())) : power()
        return (s) => fn(arg(s))
      }
      if (tk.v in CONSTANTS) {
        const value = CONSTANTS[tk.v]
        return () => value
      }
      const name = tk.v
      return (s) => s[name] ?? NaN
    }
    throw new ExprError(`unexpected "${tk.v}"`)
  }

  const result = sum()
  if (pos !== tokens.length) throw new ExprError(`unexpected "${tokens[pos].v}"`)
  return result
}

/** True when `src` compiles with the given variables. */
export function isValidExpr(src: string, varNames: string[] = ['x']): boolean {
  try {
    compile(src, varNames)
    return true
  } catch {
    return false
  }
}
