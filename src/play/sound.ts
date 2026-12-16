const KEY = 'ands-sound'

let ctx: AudioContext | null = null
let enabled = false

export function readSound(): boolean {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored == null) return true
    return stored === 'on'
  } catch {
    return true
  }
}

enabled = readSound()

export function setSoundEnabled(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* private mode can reject the write; the in-memory flag still applies */
  }
  if (on) void tone()
}

function tone(): AudioContext | null {
  if (!enabled) return null
  const Ctx = window.AudioContext
  if (!ctx) ctx = new Ctx()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function beep(audio: AudioContext, freq: number, start: number, duration: number, gain: number) {
  const osc = audio.createOscillator()
  const amp = audio.createGain()
  osc.type = 'square'
  osc.frequency.setValueAtTime(freq, audio.currentTime + start)
  amp.gain.setValueAtTime(gain, audio.currentTime + start)
  amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + start + duration)
  osc.connect(amp)
  amp.connect(audio.destination)
  osc.start(audio.currentTime + start)
  osc.stop(audio.currentTime + start + duration + 0.02)
}

function play(notes: { freq: number; start: number; duration: number }[]) {
  const audio = tone()
  if (!audio) return
  const run = () => {
    for (const note of notes) beep(audio, note.freq, note.start, note.duration, 0.07)
  }
  if (audio.state === 'suspended') void audio.resume().then(run)
  else run()
}

/** Pitch steps up with the combo. A second note joins at combo 2, a third at 5. */
export function playCorrect(streak: number) {
  const base = 440 + Math.min(Math.max(streak, 1), 8) * 36
  const notes = [{ freq: base, start: 0, duration: 0.08 }]
  if (streak >= 2) notes.push({ freq: base * 1.5, start: 0.07, duration: 0.09 })
  if (streak >= 5) notes.push({ freq: base * 2, start: 0.15, duration: 0.11 })
  play(notes)
}

export function playCheckpoint() {
  play([
    { freq: 523, start: 0, duration: 0.09 },
    { freq: 659, start: 0.09, duration: 0.09 },
    { freq: 784, start: 0.18, duration: 0.16 },
  ])
}

export function playPerfect() {
  play([
    { freq: 523, start: 0, duration: 0.09 },
    { freq: 659, start: 0.1, duration: 0.09 },
    { freq: 784, start: 0.2, duration: 0.09 },
    { freq: 1046, start: 0.3, duration: 0.2 },
  ])
}

/** Fast chromatic climb. Plays when a bonus answer is right. */
export function playGrow() {
  const start = 392
  const notes = Array.from({ length: 13 }, (_, index) => {
    const freq = start * 2 ** (index / 12)
    return { freq, start: index * 0.045, duration: index === 12 ? 0.16 : 0.04 }
  })
  play(notes)
}
