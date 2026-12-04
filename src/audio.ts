let ctx: AudioContext | null = null
let muted = false

export function setMuted(m: boolean) {
  muted = m
}

function audio(): AudioContext | null {
  if (muted) return null
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

const F: Record<string, number> = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, C5: 523.25, D5: 587.33,
}

// "Pop Goes the Weasel" (traditional), one note per eighth-turn of the crank.
const TUNE = [
  'C4', 'F4', 'F4', 'G4', 'G4', 'A4', 'C5', 'A4', 'F4', // all around the mulberry bush
  'C4', 'F4', 'F4', 'G4', 'G4', 'A4', 'F4', //            the monkey chased the weasel
  'C4', 'F4', 'F4', 'G4', 'G4', 'A4', 'C5', 'A4', 'F4', // the monkey thought 'twas all in fun
]
const TAIL = ['G4', 'Bb4', 'A4', 'F4'] //                  (POP!) goes the weasel

export const NOTES_BEFORE_POP = TUNE.length

/** A music-box plink: bright sine with a fast decay and a faint overtone. */
function plink(freq: number, at = 0, vol = 0.25) {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime + at
  const out = ac.createGain()
  out.gain.setValueAtTime(0.0001, t)
  out.gain.exponentialRampToValueAtTime(vol, t + 0.006)
  out.gain.exponentialRampToValueAtTime(0.0001, t + 1.1)
  out.connect(ac.destination)
  for (const [mult, g] of [[1, 1], [3, 0.12], [4.2, 0.05]]) {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq * 2 * mult
    gain.gain.value = g
    osc.connect(gain).connect(out)
    osc.start(t)
    osc.stop(t + 1.2)
  }
}

export function playTuneNote(i: number) {
  plink(F[TUNE[i % TUNE.length]])
}

export function playPop() {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  // "boing": a wobbly pitch sweep
  const osc = ac.createOscillator()
  const g = ac.createGain()
  const lfo = ac.createOscillator()
  const lfoGain = ac.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(140, t)
  osc.frequency.exponentialRampToValueAtTime(620, t + 0.12)
  osc.frequency.exponentialRampToValueAtTime(260, t + 0.7)
  lfo.frequency.value = 18
  lfoGain.gain.value = 40
  lfo.connect(lfoGain).connect(osc.frequency)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8)
  osc.connect(g).connect(ac.destination)
  osc.start(t)
  lfo.start(t)
  osc.stop(t + 0.85)
  lfo.stop(t + 0.85)
  // "pop": short noise burst
  const len = Math.floor(ac.sampleRate * 0.08)
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2
  const noise = ac.createBufferSource()
  const ng = ac.createGain()
  ng.gain.value = 0.5
  noise.buffer = buf
  noise.connect(ng).connect(ac.destination)
  noise.start(t)
  // finish the tune
  plink(F.D5, 0, 0.3)
  TAIL.forEach((n, i) => plink(F[n], 0.45 + i * 0.22, 0.22))
}

export function playBoing() {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(300, t)
  osc.frequency.exponentialRampToValueAtTime(700, t + 0.08)
  osc.frequency.exponentialRampToValueAtTime(350, t + 0.35)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.2, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
  osc.connect(g).connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.45)
}

export function playThunk() {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = 'square'
  osc.frequency.setValueAtTime(120, t)
  osc.frequency.exponentialRampToValueAtTime(50, t + 0.1)
  g.gain.setValueAtTime(0.12, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
  osc.connect(g).connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.15)
}
