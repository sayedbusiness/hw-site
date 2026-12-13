import type { Block, TableData } from '../curriculum/types'
import { MathGraph } from './math-graph'

/**
 * Lesson text arrives from the server already rendered (src/server/rich.ts): every author string is HTML-escaped
 * there and only <strong>, <em>, <br> and KaTeX MathML are added, so it is safe to inject here.
 */
export function Html({ html, as: Tag = 'span', className }: { html: string; as?: 'span' | 'div' | 'p' | 'h3' | 'li'; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

export function TableView({ table }: { table: TableData }) {
  return (
    <div className="lx-table-wrap" tabIndex={0} role="region" aria-label={table.caption ? undefined : 'Data table'}>
      <table className="lx-table">
        {table.caption && (
          <caption>
            <Html html={table.caption} />
          </caption>
        )}
        <thead>
          <tr>
            {table.columns.map((c, i) => (
              <th key={i} scope="col">
                <Html html={c} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    <Html html={cell} />
                  </th>
                ) : (
                  <td key={j}>
                    <Html html={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const TONE_LABEL = { key: 'Key idea', tip: 'Tip', warning: 'Watch out' } as const

export function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return <Html as="p" html={block.text} />
    case 'list': {
      const items = block.items.map((item, i) => <Html as="li" key={i} html={item} />)
      return block.ordered ? <ol className="lx-list">{items}</ol> : <ul className="lx-list">{items}</ul>
    }
    case 'table':
      return <TableView table={block.table} />
    case 'callout':
      return (
        <aside className={`lx-callout lx-callout-${block.tone}`}>
          <p className="lx-callout-title">{block.title ? <Html html={block.title} /> : TONE_LABEL[block.tone]}</p>
          <Html as="div" html={block.text} />
        </aside>
      )
    case 'math':
      return <Html as="div" className="lx-math" html={block.tex} />
    case 'example':
      return (
        <div className="lx-example">
          <p className="lx-example-label">Worked example{block.title ? ': ' : ''}{block.title && <Html html={block.title} />}</p>
          <Html as="p" className="lx-example-prompt" html={block.prompt} />
          <ol>
            {block.steps.map((s, i) => (
              <Html as="li" key={i} html={s} />
            ))}
          </ol>
          <p className="lx-example-answer">
            <strong>Answer: </strong>
            <Html html={block.answer} />
          </p>
        </div>
      )
    case 'graph':
      return <MathGraph graph={block.graph} />
    case 'terms':
      return (
        <dl className="lx-terms">
          {block.items.map((t, i) => (
            <div key={i}>
              <dt>
                <Html html={t.term} />
              </dt>
              <dd>
                <Html html={t.definition} />
              </dd>
            </div>
          ))}
        </dl>
      )
  }
}
