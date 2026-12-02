import { useId, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import type { PracticeCase } from '../../data/chapter-practice'

export function ChapterPracticeCase({ practice, sourceUrl }: { practice: PracticeCase; sourceUrl: string }) {
  const titleId = useId()
  const [checked, setChecked] = useState<boolean[]>(() => practice.tasks.map(() => false))
  const completed = checked.filter(Boolean).length

  return <section className="panel standalone chapter-case" aria-labelledby={titleId}>
    <header className="case-heading">
      <h3 id={titleId}>{practice.title}</h3>
      <a className="source-note" href={sourceUrl} target="_blank" rel="noreferrer">ICAI · p. {practice.page} <ExternalLink size={13} aria-hidden="true" /></a>
    </header>
    <p className="case-scenario">{practice.scenario}</p>
    <div className="case-grid">
      <div className="case-inputs">
        <h4>Case data</h4>
        <div className="summary-table-scroll" tabIndex={0} role="region" aria-label="Case data">
          <table>
            <thead><tr>{practice.data.headers.map((header, index) => <th key={index} scope="col">{header}</th>)}</tr></thead>
            <tbody>{practice.data.rows.map((row, index) => <tr key={index}>{row.map((cell, column) => column === 0
              ? <th key={column} scope="row">{cell}</th> : <td key={column}>{cell || <span className="muted">Missing</span>}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      <fieldset className="case-tasks">
        <legend>Tasks</legend>
        <ol>{practice.tasks.map((task, index) => <li key={index}>
          <label>
            <input type="checkbox" checked={checked[index]} onChange={event => {
              const value = event.target.checked
              setChecked(current => current.map((done, taskIndex) => taskIndex === index ? value : done))
            }} />
            <span>{task.instruction}</span>
          </label>
        </li>)}</ol>
        <p className="case-progress" role="status">{completed} of {practice.tasks.length} complete</p>
      </fieldset>
    </div>
    <label className="case-scratchpad">Your working <textarea rows={3} /></label>
    <details className="case-solution">
      <summary>Show worked answer</summary>
      <ol>{practice.tasks.map((task, index) => <li key={index}>{task.answer}</li>)}</ol>
    </details>
  </section>
}
