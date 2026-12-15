import { drills } from './drills/index.ts'

export function DrillIndex() {
  return (
    <section className="index" aria-labelledby="drill-index-title">
      <h2 id="drill-index-title">Drills</h2>
      <p className="prompt">
        Each one is a Medium or Hard problem from the JavaScript set. The first thing on the page is a
        strategy quiz. Open the walkthrough after you pick.
      </p>
      <ol className="drill-list">
        {drills.map((drill) => (
          <li key={drill.id}>
            <a href={`#/drills/${drill.id}`}>
              <span className={`difficulty ${drill.difficulty.toLowerCase()}`}>{drill.difficulty}</span>
              <span className="drill-name">
                {drill.number}. {drill.title}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
