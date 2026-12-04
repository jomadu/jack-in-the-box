import { useCallback, useEffect, useRef, useState } from 'react'
import { Character, CHAR_H, CHAR_W } from './Character'
import { type Jack, shade } from './jack'
import { NOTES_BEFORE_POP, playBoing, playPop, playThunk, playTuneNote } from './audio'

export type Mode = 'build' | 'closing' | 'wound' | 'popped'

const S = 0.75 // character scale inside the scene
const CX = 200 // centre line of the box
const FLOOR = 570 // where the spring is bolted to the box
const INSIDE = 566 // feet position when squashed in the box
const OUT = 324 // feet position when sprung out
const BOX = { x: 80, y: 380, w: 240, h: 195 }
const LID = { x: 72, y: 362, w: 256, h: 20 }
const AXLE = { x: 322, y: 472 }
const ARM = 38
const STEP = Math.PI / 4 // one note per eighth turn

function springPath(top: number, bottom: number) {
  const coils = 9
  const amp = 22
  const a = bottom - 6
  const b = top + 6
  let d = `M${CX},${bottom} L${CX},${a}`
  const seg = (a - b) / (coils * 2)
  for (let i = 0; i < coils * 2; i++) {
    d += ` L${CX + (i % 2 === 0 ? amp : -amp)},${a - seg * (i + 0.5)}`
  }
  d += ` L${CX},${b} L${CX},${top}`
  return d
}

type Props = {
  jack: Jack
  mode: Mode
  onModeChange: (m: Mode) => void
}

export function Scene({ jack, mode, onModeChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const phys = useRef({ y: OUT, v: 0, tilt: 0, tv: 0 })
  const [pose, setPose] = useState({ y: OUT, tilt: 0 })
  const [crank, setCrank] = useState(0)
  const [notes, setNotes] = useState(0)
  const crankRef = useRef(0)
  const progress = useRef(0)
  const noteRef = useRef(0)
  const modeRef = useRef(mode)
  const holding = useRef(false)
  const drag = useRef<number | null>(null)
  const changeMode = useRef(onModeChange)
  changeMode.current = onModeChange

  useEffect(() => {
    modeRef.current = mode
    if (mode === 'wound') {
      progress.current = 0
      noteRef.current = 0
      setNotes(0)
    }
  }, [mode])

  const pop = useCallback(() => {
    const p = phys.current
    p.v = -1150
    p.tv = (Math.random() < 0.5 ? -1 : 1) * (90 + Math.random() * 60)
    playPop()
    changeMode.current('popped')
  }, [])

  const advance = useCallback(
    (delta: number) => {
      crankRef.current += delta
      setCrank(crankRef.current)
      if (delta <= 0 || modeRef.current !== 'wound') return
      progress.current += delta
      while (progress.current >= (noteRef.current + 1) * STEP && modeRef.current === 'wound') {
        if (noteRef.current >= NOTES_BEFORE_POP) {
          modeRef.current = 'popped'
          pop()
          return
        }
        playTuneNote(noteRef.current)
        noteRef.current += 1
        setNotes(noteRef.current)
      }
    },
    [pop],
  )

  // physics + hold-to-crank loop
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const m = modeRef.current
      const p = phys.current
      const inside = m === 'closing' || m === 'wound'
      const target = inside ? INSIDE : OUT
      const k = inside ? 140 : 230
      const c = inside ? 24 : 7
      p.v += (-k * (p.y - target) - c * p.v) * dt
      p.y += p.v * dt
      if (inside && p.y > INSIDE) {
        p.y = INSIDE
        p.v = 0
      }
      p.tv += (-70 * p.tilt - 3.5 * p.tv) * dt
      p.tilt += p.tv * dt
      if (inside) p.tilt *= 0.85
      setPose((prev) =>
        Math.abs(prev.y - p.y) < 0.01 && Math.abs(prev.tilt - p.tilt) < 0.01 ? prev : { y: p.y, tilt: p.tilt },
      )
      if (m === 'closing' && p.y > INSIDE - 1.5) {
        modeRef.current = 'wound'
        playThunk()
        changeMode.current('wound')
      }
      if (holding.current && m === 'wound') advance(dt * Math.PI * 2 * 0.9)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [advance])

  // keyboard: hold space / right arrow to crank
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'ArrowRight') && modeRef.current === 'wound') {
        const t = e.target as HTMLElement
        if (t.tagName === 'INPUT' || t.tagName === 'BUTTON') return
        e.preventDefault()
        holding.current = true
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowRight') holding.current = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  const toSvg = (e: React.PointerEvent) => {
    const svg = svgRef.current!
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    return pt.matrixTransform(svg.getScreenCTM()!.inverse())
  }
  const angleAt = (e: React.PointerEvent) => {
    const p = toSvg(e)
    return Math.atan2(p.y - AXLE.y, p.x - AXLE.x)
  }

  const onCrankDown = (e: React.PointerEvent) => {
    if (modeRef.current !== 'wound') return
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
    drag.current = angleAt(e)
  }
  const onCrankMove = (e: React.PointerEvent) => {
    if (drag.current === null) return
    const a = angleAt(e)
    let d = a - drag.current
    if (d > Math.PI) d -= Math.PI * 2
    if (d < -Math.PI) d += Math.PI * 2
    drag.current = a
    advance(d)
  }
  const onCrankUp = () => {
    drag.current = null
  }

  const poke = () => {
    if (modeRef.current === 'build' || modeRef.current === 'popped') {
      phys.current.v -= 420
      phys.current.tv += (Math.random() < 0.5 ? -1 : 1) * 80
      playBoing()
    }
  }

  // squash the jack as it is pushed into the box so it fits under the lid
  const squash = 1 - 0.22 * Math.min(1, Math.max(0, (pose.y - (INSIDE - 70)) / 70))
  const lidOpen = mode === 'build' || mode === 'popped' || (mode === 'closing' && pose.y < INSIDE - 40)
  const rattle = mode === 'wound' && notes >= NOTES_BEFORE_POP - 7
  const knob = { x: AXLE.x + ARM * Math.cos(crank), y: AXLE.y + ARM * Math.sin(crank) }
  const box = jack.boxColor
  const trim = box === '#ffbe0b' ? '#3a86ff' : '#ffbe0b'
  const name = jack.name.trim() || 'Jack'

  return (
    <div className="scene">
      <svg ref={svgRef} viewBox="0 40 400 560" role="img" aria-label={`${name} in the box`}>
        <ellipse cx={200} cy={582} rx={150} ry={12} fill="#000" opacity={0.12} />
        <g className={rattle ? 'rattle' : undefined}>
          {/* spring */}
          <path d={springPath(pose.y, FLOOR)} fill="none" stroke="#5c636a" strokeWidth={6} strokeLinejoin="round" />
          <path d={springPath(pose.y, FLOOR)} fill="none" stroke="#dee2e6" strokeWidth={2} strokeLinejoin="round" />

          {/* the jack */}
          <g
            className="jack"
            transform={`translate(${CX} ${pose.y}) rotate(${pose.tilt}) scale(${S} ${S * squash}) translate(${-CHAR_W / 2} ${-CHAR_H})`}
            onClick={poke}
          >
            <Character jack={jack} />
          </g>

          {/* box front */}
          <g stroke="#2b2233" strokeWidth={3} strokeLinejoin="round">
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={6} fill={box} />
            <rect x={BOX.x + 12} y={BOX.y + 12} width={BOX.w - 24} height={BOX.h - 24} rx={4} fill={shade(box, -0.12)} />
            <path
              d="M200,418 l9,18 20,3 -14.5,14 3.5,20 -18,-9.5 -18,9.5 3.5,-20 -14.5,-14 20,-3z"
              fill={trim}
            />
            {[
              [BOX.x + 12, BOX.y + 12],
              [BOX.x + BOX.w - 12, BOX.y + 12],
              [BOX.x + 12, BOX.y + BOX.h - 12],
              [BOX.x + BOX.w - 12, BOX.y + BOX.h - 12],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={6} fill={trim} />
            ))}
            <rect x={110} y={506} width={180} height={40} rx={20} fill="#fff8e7" />
          </g>
          <text x={200} y={534} textAnchor="middle" className="box-name" fill="#2b2233">
            {name.length > 12 ? name.slice(0, 12) + '…' : name}
          </text>

          {/* lid */}
          <g
            className="lid"
            style={{
              transformOrigin: `${LID.x}px ${LID.y + LID.h / 2}px`,
              transform: lidOpen ? 'rotate(-100deg)' : 'rotate(0deg)',
              transition: lidOpen
                ? 'transform 0.35s cubic-bezier(.2,1.8,.4,1)'
                : 'transform 0.25s cubic-bezier(.6,0,.9,.5)',
            }}
            stroke="#2b2233"
            strokeWidth={3}
          >
            <rect x={LID.x} y={LID.y} width={LID.w} height={LID.h} rx={5} fill={shade(box, -0.2)} />
            <rect x={LID.x + 8} y={LID.y + 6} width={LID.w - 16} height={6} rx={3} fill={trim} strokeWidth={2} />
          </g>

          {/* crank */}
          <g stroke="#2b2233" strokeWidth={3}>
            <circle cx={AXLE.x} cy={AXLE.y} r={13} fill="#ffbe0b" />
            <line x1={AXLE.x} y1={AXLE.y} x2={knob.x} y2={knob.y} strokeWidth={9} strokeLinecap="round" />
            <line x1={AXLE.x} y1={AXLE.y} x2={knob.x} y2={knob.y} stroke="#c9ced6" strokeWidth={4} strokeLinecap="round" />
            <circle cx={AXLE.x} cy={AXLE.y} r={5} fill="#2b2233" />
            <circle cx={knob.x} cy={knob.y} r={11} fill="#a0522d" />
            <circle cx={knob.x - 3} cy={knob.y - 3} r={3} fill="#e0a370" stroke="none" />
          </g>
          {mode === 'wound' && notes === 0 && (
            <g className="hint" fill="none" stroke="#2b2233" strokeWidth={3} strokeLinecap="round">
              <path d={`M${AXLE.x + 30},${AXLE.y - 50} A58,58 0 0 1 ${AXLE.x + 52},${AXLE.y + 26}`} />
              <path d={`M${AXLE.x + 42},${AXLE.y + 24} L${AXLE.x + 52},${AXLE.y + 28} L${AXLE.x + 58},${AXLE.y + 17}`} />
            </g>
          )}
          <circle
            cx={AXLE.x}
            cy={AXLE.y}
            r={72}
            fill="transparent"
            className={mode === 'wound' ? 'crank-hit active' : 'crank-hit'}
            onPointerDown={onCrankDown}
            onPointerMove={onCrankMove}
            onPointerUp={onCrankUp}
            onPointerCancel={onCrankUp}
          />
        </g>
      </svg>
      {mode === 'wound' && (
        <button
          className="hold-btn"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            holding.current = true
          }}
          onPointerUp={() => (holding.current = false)}
          onPointerCancel={() => (holding.current = false)}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              holding.current = true
            }
          }}
          onKeyUp={() => (holding.current = false)}
          onBlur={() => (holding.current = false)}
        >
          Hold to crank
        </button>
      )}
    </div>
  )
}
