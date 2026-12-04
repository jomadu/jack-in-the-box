import { useEffect, useState } from 'react'
import { Builder } from './Builder'
import { Scene, type Mode } from './Scene'
import { loadJack, randomJack, saveJack } from './jack'
import { setMuted } from './audio'
import './App.css'

export default function App() {
  const [jack, setJack] = useState(loadJack)
  const [mode, setMode] = useState<Mode>('build')
  const [muted, setMute] = useState(false)

  useEffect(() => saveJack(jack), [jack])
  useEffect(() => setMuted(muted), [muted])

  const name = jack.name.trim() || 'Jack'

  return (
    <div className="app">
      <header>
        <h1>Jack in the Box</h1>
        <button className="icon-btn" onClick={() => setMute(!muted)} aria-label={muted ? 'Unmute' : 'Mute'}>
          {muted ? '🔇' : '🔊'}
        </button>
      </header>
      <main className={mode === 'build' ? 'layout building' : 'layout playing'}>
        <section className="stage">
          <Scene jack={jack} mode={mode} onModeChange={setMode} />
        </section>
        <section className="side">
          {mode === 'build' && (
            <>
              <Builder jack={jack} onChange={setJack} />
              <div className="actions">
                <button className="btn ghost" onClick={() => setJack(randomJack())}>🎲 Surprise me</button>
                <button className="btn primary" onClick={() => setMode('closing')}>Stuff {name} in the box →</button>
              </div>
            </>
          )}
          {(mode === 'closing' || mode === 'wound') && (
            <div className="play-card">
              <h2>Turn the crank…</h2>
              <p>Drag the handle around clockwise, or hold the button (or the space bar). Nobody knows when {name} will pop.</p>
              <button className="btn ghost" onClick={() => setMode('build')}>← Back to building</button>
            </div>
          )}
          {mode === 'popped' && (
            <div className="play-card">
              <h2>POP!</h2>
              <p>Poke {name} for a boing.</p>
              <div className="actions">
                <button className="btn ghost" onClick={() => setMode('build')}>✏️ Edit {name}</button>
                <button className="btn primary" onClick={() => setMode('closing')}>Again!</button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
