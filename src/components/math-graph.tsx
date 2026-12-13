import { useId, useMemo, useState } from 'react'

import { compile, type Compiled } from '../curriculum/expr'
import type { Graph } from '../curriculum/types'

/**
 * A clean figure for a graph in a guide or a question: title, named lines, labelled axes and data points, drawn
 * like a textbook figure. No formulas, zoom or evaluate tools. A graph with params keeps its sliders, because moving
 * them is the point of that graph.
 */
const W = 600,
  H = 360,
  L = 64,
  R = 14,
  T = 12,
  B = 52,
  PW = W - L - R,
  PH = H - T - B
const COLORS = ['var(--graph-1)', 'var(--graph-2)', 'var(--graph-3)', 'var(--graph-4)']

/** 1, 2 or 5 × 10ⁿ: the tick step that gives about `target` gridlines. */
function niceStep(span: number, target: number) {
  const raw = span / target
  const pow = 10 ** Math.floor(Math.log10(raw))
  const m = raw / pow
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * pow
}
function ticks(min: number, max: number, target: number) {
  const step = niceStep(max - min, target)
  const out: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(Number(v.toPrecision(12)))
  return out
}
const fmt = (v: number) => (Number.isFinite(v) ? Number(v.toPrecision(4)).toLocaleString('en-US') : '–')

/** SVG path for y = f(x); the line breaks where f is undefined or jumps across the window (an asymptote). */
function tracePath(f: Compiled, scope: Record<string, number>, g: Graph) {
  const span = g.yMax - g.yMin
  const px = (x: number) => L + ((x - g.xMin) / (g.xMax - g.xMin)) * PW
  const py = (y: number) => T + PH - ((Math.min(Math.max(y, g.yMin - span), g.yMax + span) - g.yMin) / span) * PH
  let d = ''
  let prev: number | null = null
  const n = 480
  for (let i = 0; i <= n; i++) {
    const x = g.xMin + ((g.xMax - g.xMin) * i) / n
    const y = f({ ...scope, x })
    if (!Number.isFinite(y)) {
      prev = null
      continue
    }
    const jumped = prev !== null && ((prev < g.yMin && y > g.yMax) || (prev > g.yMax && y < g.yMin))
    d += `${prev === null || jumped ? 'M' : 'L'}${px(x).toFixed(1)},${py(y).toFixed(1)}`
    prev = y
  }
  return d
}

export function MathGraph({ graph: g }: { graph: Graph }) {
  const id = useId().replace(/:/g, '')
  const initial = useMemo(() => Object.fromEntries((g.params ?? []).map((p) => [p.name, p.value])), [g])
  const [params, setParams] = useState<Record<string, number>>(initial)

  const fns = useMemo(() => {
    const names = ['x', ...(g.params ?? []).map((p) => p.name)]
    return g.functions.map((f, i) => {
      let fn: Compiled | null = null
      try {
        fn = compile(f.expr, names)
      } catch {}
      return { label: f.label, fn, color: COLORS[i % COLORS.length] }
    })
  }, [g])

  const px = (x: number) => L + ((x - g.xMin) / (g.xMax - g.xMin)) * PW
  const py = (y: number) => T + PH - ((y - g.yMin) / (g.yMax - g.yMin)) * PH
  const xt = ticks(g.xMin, g.xMax, 8)
  const yt = ticks(g.yMin, g.yMax, 6)
  const points = g.points ?? []
  const named = fns.filter((f) => f.label)
  const described = [
    g.caption,
    g.xLabel && g.yLabel ? `${g.yLabel} against ${g.xLabel}` : '',
    named.length ? `Lines: ${named.map((f) => f.label).join(', ')}` : '',
    points.length ? `Points: ${points.map((p) => `${p.label ? p.label + ' ' : ''}(${fmt(p.x)}, ${fmt(p.y)})`).join('; ')}` : '',
  ]
    .filter(Boolean)
    .join('. ')

  return (
    <figure className="graph">
      <figcaption>{g.caption}</figcaption>
      {named.length > 1 && (
        <ul className="graph-legend" aria-hidden="true">
          {named.map((f, i) => (
            <li key={i}>
              <span className="graph-swatch" style={{ background: f.color }} />
              {f.label}
            </li>
          ))}
        </ul>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={described}>
        <defs>
          <clipPath id={`${id}-clip`}>
            <rect x={L} y={T} width={PW} height={PH} />
          </clipPath>
        </defs>
        {xt.map((x) => (
          <g key={`x${x}`}>
            <line x1={px(x)} x2={px(x)} y1={T} y2={T + PH} className="graph-grid" />
            <text x={px(x)} y={T + PH + 18} textAnchor="middle" className="graph-tick">
              {fmt(x)}
            </text>
          </g>
        ))}
        {yt.map((y) => (
          <g key={`y${y}`}>
            <line x1={L} x2={L + PW} y1={py(y)} y2={py(y)} className="graph-grid" />
            <text x={L - 8} y={py(y) + 4} textAnchor="end" className="graph-tick">
              {fmt(y)}
            </text>
          </g>
        ))}
        <line x1={L} x2={L} y1={T} y2={T + PH} className="graph-axis" />
        <line x1={L} x2={L + PW} y1={T + PH} y2={T + PH} className="graph-axis" />
        <g clipPath={`url(#${id}-clip)`}>
          {fns.map(
            (f, i) =>
              f.fn && (
                <path key={i} d={tracePath(f.fn, params, g)} fill="none" stroke={f.color} strokeWidth="3" strokeLinecap="round" />
              ),
          )}
          {points.map((p, i) => (
            <circle key={i} cx={px(p.x)} cy={py(p.y)} r="5" className="graph-point" />
          ))}
        </g>
        {points.map(
          (p, i) =>
            p.label && (
              <text
                key={i}
                x={Math.min(px(p.x) + 8, L + PW - 4)}
                y={Math.max(py(p.y) - 9, T + 12)}
                textAnchor={px(p.x) + 8 > L + PW - 80 ? 'end' : 'start'}
                className="graph-point-label"
              >
                {p.label}
              </text>
            ),
        )}
        {named.length === 1 && (
          <text x={L + PW - 6} y={T + 18} textAnchor="end" className="graph-point-label" style={{ fill: named[0].color }}>
            {named[0].label}
          </text>
        )}
        {g.xLabel && (
          <text x={L + PW / 2} y={H - 8} textAnchor="middle" className="graph-axis-label">
            {g.xLabel}
          </text>
        )}
        {g.yLabel && (
          <text
            x={0}
            y={0}
            transform={`translate(16 ${T + PH / 2}) rotate(-90)`}
            textAnchor="middle"
            className="graph-axis-label"
          >
            {g.yLabel}
          </text>
        )}
      </svg>
      {(g.params ?? []).length > 0 && (
        <div className="graph-controls">
          {(g.params ?? []).map((p) => (
            <label key={p.name} className="graph-slider">
              <span>
                {p.label ?? p.name}: <output>{fmt(params[p.name])}</output>
              </span>
              <input
                type="range"
                min={p.min}
                max={p.max}
                step={p.step}
                value={params[p.name]}
                onChange={(e) => setParams({ ...params, [p.name]: Number(e.target.value) })}
              />
            </label>
          ))}
          <button type="button" className="graph-reset" onClick={() => setParams(initial)}>
            Reset
          </button>
        </div>
      )}
    </figure>
  )
}
