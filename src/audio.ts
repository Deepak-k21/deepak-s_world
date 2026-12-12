import { useStore } from './store'

/** Effects are synthesised. The only file is the music, fetched the first time sound is turned on. */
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

/* ---------- Music ---------- */

const THEME = '/audio/theme.mp3'
/** Exact length of the piece, so the loop skips the encoder's silence at both ends. */
const THEME_SECONDS = 4576864 / 44100
const LEVEL = 0.32

let theme: Promise<AudioBuffer | null> | null = null
let music: { src: AudioBufferSourceNode; gain: GainNode } | null = null

const loadTheme = (c: AudioContext) => (theme ??= fetch(THEME)
  .then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).catch(() => null))

/** Where the music really starts, past the silent frames the MP3 encoder adds. */
function firstSound(b: AudioBuffer) {
  const d = b.getChannelData(0)
  for (let i = 0; i < Math.min(d.length, b.sampleRate); i++) if (Math.abs(d[i]) > 1e-4) return i / b.sampleRate
  return 0
}

async function startMusic() {
  const c = ready()
  if (!c || music) return
  const buffer = await loadTheme(c)
  // The visitor may have switched sound off again while it downloaded.
  if (!buffer || music || !useStore.getState().sound) return
  const src = c.createBufferSource(), gain = c.createGain()
  src.buffer = buffer; src.loop = true
  src.loopStart = firstSound(buffer)
  src.loopEnd = Math.min(buffer.duration, src.loopStart + THEME_SECONDS)
  gain.gain.setValueAtTime(0, c.currentTime)
  gain.gain.linearRampToValueAtTime(LEVEL, c.currentTime + 2.5)
  src.connect(gain).connect(c.destination)
  src.start(0, src.loopStart)
  music = { src, gain }
}

function stopMusic() {
  if (!ctx || !music) return
  const { src, gain } = music, t = ctx.currentTime
  music = null
  gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.6)
  src.stop(t + 0.65)
}

/** Lets an effect be heard: the music dips, then comes back. */
function duck(depth = 0.4, hold = 0.6) {
  if (!ctx || !music) return
  const g = music.gain.gain, t = ctx.currentTime
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t)
  g.linearRampToValueAtTime(LEVEL * depth, t + 0.15); g.setValueAtTime(LEVEL * depth, t + 0.15 + hold); g.linearRampToValueAtTime(LEVEL, t + 1.4 + hold)
}

// The sound button drives the music. This runs inside the click, so browsers allow audio to start.
useStore.subscribe((s, p) => { if (s.sound !== p.sound) { if (s.sound) void startMusic(); else stopMusic() } })
// Quiet while the tab is hidden.
document.addEventListener('visibilitychange', () => {
  if (!ctx) return
  if (document.hidden) void ctx.suspend()
  else if (useStore.getState().sound) void ctx.resume()
})

export const sfx = {
  scratch: () => hiss(0.32, 3200 + Math.random() * 900, 1.4, 0.05, 4),
  whoosh: () => { duck(); hiss(0.8, 420, 0.8, 0.12, 0, 4) },
  tear: () => { duck(0.5, 0.3); hiss(0.6, 2400, 0.5, 0.11, 14, 0.5) },
  door: () => { duck(0.45, 0.9); tone(170, 120, 0.5, 0.025, 'sawtooth'); tone(90, 60, 0.18, 0.2, 'sine', 0.42) },
  step: () => tone(95, 55, 0.09, 0.1),
  pop: () => { tone(520, 780, 0.12, 0.07); tone(780, 1100, 0.14, 0.05, 'sine', 0.09) },
}
