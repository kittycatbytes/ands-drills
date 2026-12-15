import { PlayPage } from './PlayPage.tsx'

export default function App() {
  return (
    <div className="app">
      <header className="masthead">
        <div className="masthead-copy">
          <p className="eyebrow">Play</p>
          <h1>A&amp;DS Drills</h1>
        </div>
      </header>
      <main>
        <PlayPage />
      </main>
    </div>
  )
}
