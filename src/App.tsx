import { PlayPage } from './PlayPage.tsx'
import { AnimationAdmin } from './play/AnimationAdmin.tsx'
import { SoundToggle } from './play/SoundToggle.tsx'

function animationAdmin(): boolean {
  return /^\/animations\/admin\/?$/.test(window.location.pathname)
}

export default function App() {
  const admin = animationAdmin()
  return (
    <div className="app">
      <header className="masthead">
        <div className="masthead-copy">
          <p className="eyebrow">{admin ? 'Review' : 'Play'}</p>
          <div className="title-row">
            <h1>A&amp;DS Drills</h1>
            <SoundToggle />
          </div>
        </div>
      </header>
      <main>{admin ? <AnimationAdmin /> : <PlayPage />}</main>
    </div>
  )
}
