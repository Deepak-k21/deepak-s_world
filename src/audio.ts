import { useStore } from './store'

/** Every sound is synthesised, so there are no audio files to download. */
let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null

function ready() {
  if (!useStore.getState().sound) return null
  if (!ctx) {
    ctx = new AudioContext()
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function hiss(dur: number, freq: number, q: number, vol: number, wobble = 0, slide = 1) {
  const c = ready()
  if (!c || !noise) return
  const s = c.createBufferSource(); s.buffer = noise; s.loop = true
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q
  const g = c.createGain(), t = c.currentTime
  f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq * slide, t + dur)
  g.gain.setValueAtTime(0, t)
  if (wobble) for (let i = 0; i < wobble; i++) {
    g.gain.linearRampToValueAtTime(vol, t + ((i + 0.4) / wobble) * dur)
    g.gain.linearRampToValueAtTime(vol * 0.15, t + ((i + 1) / wobble) * dur)
  } else g.gain.linearRampToValueAtTime(vol, t + dur * 0.3)
  g.gain.linearRampToValueAtTime(0, t + dur + 0.02)
  s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05)
}

function tone(freq: number, to: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0) {
  const c = ready()
  if (!c) return
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur)
}

export const sfx = {
  scratch: () => hiss(0.32, 3200 + Math.random() * 900, 1.4, 0.05, 4),
  whoosh: () => hiss(0.8, 420, 0.8, 0.12, 0, 4),
  tear: () => hiss(0.6, 2400, 0.5, 0.11, 14, 0.5),
  door: () => { tone(170, 120, 0.5, 0.025, 'sawtooth'); tone(90, 60, 0.18, 0.2, 'sine', 0.42) },
  step: () => tone(95, 55, 0.09, 0.1),
  pop: () => { tone(520, 780, 0.12, 0.07); tone(780, 1100, 0.14, 0.05, 'sine', 0.09) },
}
