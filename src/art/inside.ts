import { INK, PAPER, type Pen, type Pt } from './pen'
import { logos } from './logos'
import { getImage } from '../gl/textures'

/** Tiles along its length: every line leaves the bottom where it enters the top. */
export const planks = (tones = ['#c98f55', '#d69d63', '#bd8249', '#cf965a', '#c48a50']) => (p: Pen) => {
  const { w, h, ctx: c } = p
  const n = 6, pw = w / n
  for (let i = 0; i < n; i++) {
    c.fillStyle = p.painted ? tones[i % tones.length] : PAPER
    c.fillRect(i * pw, 0, pw + 1, h)
    const seams = [p.rand(0.05, 0.45) * h, p.rand(0.55, 0.95) * h]
    if (p.painted) { c.fillStyle = 'rgba(90,45,15,.1)'; c.fillRect(i * pw, seams[0], pw, seams[1] - seams[0]) }
    const harmonic = (x: number, amp: number, k: number, ph: number): Pt[] =>
      Array.from({ length: 25 }, (_, j) => [x + Math.sin((j / 24) * Math.PI * 2 * k + ph) * amp, (j / 24) * h])
    for (let g = 0; g < 7; g++) {
      const x = i * pw + pw * p.rand(0.1, 0.9)
      p.stroke(harmonic(x, p.rand(2, 7), 1 + Math.floor(p.r() * 3), p.rand(0, 6)), { w: 1.5, passes: 1, jitter: 0, alpha: 0.3 + p.r() * 0.25 })
    }
    for (const y of seams) {
      p.line(i * pw, y, (i + 1) * pw, y, { w: 3 })
      for (const x of [0.2, 0.8]) { c.fillStyle = INK; c.globalAlpha = 0.6; c.beginPath(); c.arc((i + x) * pw, y - 12, 2.6, 0, 7); c.arc((i + x) * pw, y + 12, 2.6, 0, 7); c.fill(); c.globalAlpha = 1 }
    }
    if (p.r() > 0.4) { const x = (i + 0.5) * pw, y = h * p.rand(0.2, 0.8); for (const r of [5, 11, 18]) p.stroke(p.oval(x, y, r, r * 1.9), { closed: true, w: 1.5, passes: 1, alpha: 0.5 }) }
    c.globalAlpha = 0.85; c.fillStyle = INK; c.fillRect(i * pw - 1.4, 0, 2.8, h); c.globalAlpha = 1
  }
}

export const wall = (p: Pen) => {
  const { w, h, ctx: c } = p
  c.fillStyle = p.painted ? '#f7dfae' : '#fdfbf2'; c.fillRect(0, 0, w, h)
  if (p.painted) for (let x = 0; x < w; x += 64) { c.fillStyle = x % 128 ? '#f3d394' : '#f9e6bd'; c.fillRect(x, 0, 64, h) }
  for (let i = 0; i < 9; i++) { const x = p.rand(40, w - 120), y = p.rand(60, h * 0.7), s = p.rand(14, 50); p.stroke([[x, y], [x + s, y - s * 0.3], [x + s * 1.6, y + 4]], { w: 1.2, passes: 1, alpha: 0.16 }) }
  c.fillStyle = p.painted ? '#fffaf0' : '#fdfbf2'; c.fillRect(0, h - 62, w, 62)
  for (const [y, t] of [[h - 62, 2.6], [h - 50, 1.4], [h - 4, 4]] as Pt[]) { c.globalAlpha = 0.7; c.fillStyle = INK; c.fillRect(0, y, w, t) }
  c.globalAlpha = 0.35; c.fillRect(0, 3, w, 2); c.globalAlpha = 1
}

export const ceiling = (p: Pen) => {
  const { w, h, ctx: c } = p
  c.fillStyle = p.painted ? '#fff6dc' : '#fffdf5'; c.fillRect(0, 0, w, h)
  for (let i = 0; i < 7; i++) { const x = p.rand(30, w - 100), y = p.rand(30, h - 30); p.stroke([[x, y], [x + 30, y + 7], [x + 60, y - 4]], { w: 1.3, passes: 1, alpha: 0.2 }) }
}

export const lamp = (p: Pen) => {
  const { w, h } = p
  p.rect(8, 8, w - 16, h - 16, '#fff2a8', { w: 4 })
  for (let i = 1; i < 8; i++) p.line((w * i) / 8, 12, (w * i) / 8, h - 12, { w: 2.2, alpha: 0.6 })
  p.line(12, h / 2, w - 12, h / 2, { w: 2, alpha: 0.6 })
}

export const letter = (ch: string, color: string) => (p: Pen) => p.block(ch, p.w / 2 - 8, p.h / 2 + 8, p.h * 0.86, color, 22)

export const handText = (s: string, size = 84, paint = '#5b3df5') => (p: Pen) => p.text(s, p.w / 2, p.h / 2, { size, font: 'hand', paint, maxWidth: p.w - 16 })

export const sparkles = (p: Pen) => {
  const { w, h } = p
  const star = (x: number, y: number, r: number, color: string) => {
    const pts: Pt[] = []
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - 1.57, k = i % 2 ? 0.45 : 1; pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]) }
    p.shape(pts, color, { smooth: false, w: 3 })
  }
  star(w * 0.1, h * 0.3, 26, '#f2b632'); star(w * 0.9, h * 0.62, 20, '#e2574c')
  for (const [x, y, r] of [[0.82, 0.18, 34], [0.82, 0.18, 14], [0.16, 0.5, 10], [0.92, 0.36, 8]]) p.stroke(p.oval(w * x, h * y, r), { closed: true, w: 4 })
  for (let i = 0; i < 9; i++) { p.ctx.fillStyle = INK; p.ctx.beginPath(); p.ctx.arc(w * (0.87 + i * 0.013), h * (0.4 + Math.sin(i) * 0.015), 3.4, 0, 7); p.ctx.fill() }
  p.stroke([[w * 0.05, h * 0.72], [w * 0.08, h * 0.66], [w * 0.11, h * 0.74], [w * 0.14, h * 0.67], [w * 0.17, h * 0.73]], { w: 4, color: p.painted ? '#3f8fd6' : INK })
  p.text('</>', w * 0.18, h * 0.16, { size: 64, paint: '#5fa35b' }); p.text('{ }', w * 0.94, h * 0.84, { size: 58, paint: '#8a5fc9' })
}

/* ---------- Room doors ---------- */

export const doorFrame = (p: Pen) => {
  const { w, h } = p
  const t = 34
  p.shape([[6, h], [6, 6], [w - 6, 6], [w - 6, h], [w - 6 - t, h], [w - 6 - t, 6 + t], [6 + t, 6 + t], [6 + t, h]], '#9a6537', { smooth: false, w: 4 })
  p.line(6, 6, 6 + t, 6 + t, { w: 2.2 }); p.line(w - 6, 6, w - 6 - t, 6 + t, { w: 2.2 })
}

export const roomDoor = (kind: string) => (p: Pen) => {
  const { w, h, ctx: c } = p
  p.rect(5, 5, w - 10, h - 10, '#d9923f', { w: 4.4 })
  for (let i = 0; i < 18; i++) { const x = p.rand(14, w - 14), y = p.rand(14, h - 160); p.stroke([[x, y], [x + p.rand(-4, 4), y + 60], [x, y + 130]], { w: 1.1, passes: 1, alpha: 0.28 }) }
  p.rect(36, 34, w - 72, h * 0.5, '#e6a654', { w: 3 }); p.rect(36, h * 0.63, w - 72, h * 0.32, '#e6a654', { w: 3 })
  p.ellipse(w - 30, h * 0.585, 13, 13, '#f4cf5a', { w: 3 }); p.stroke([[w - 30, h * 0.585], [w - 62, h * 0.588]], { w: 5 })
  const note = (x: number, y: number, nw: number, nh: number, rot: number, color: string, text: string, size = 30) => {
    c.save(); c.translate(x, y); c.rotate(rot)
    p.rect(-nw / 2, -nh / 2, nw, nh, color, { w: 2.6 }); p.text(text, 0, 2, { size, font: 'hand', maxWidth: nw - 14 })
    p.ellipse(0, -nh / 2 + 6, 5, 5, '#e2574c', { w: 1.8 }); c.restore()
  }
  if (kind === 'projects') {
    note(w * 0.5, h * 0.17, 190, 92, -0.05, '#fff3d2', '25+ built', 44)
    for (const [k, x, y] of [['react', 0.32, 0.36], ['flutter', 0.66, 0.35], ['python', 0.5, 0.47]] as const) { p.ellipse(w * x, h * y, 38, 38, '#fffdf5', { w: 2.6 }); p.icon(logos[k].path, w * x, h * y, 42, logos[k].color) }
    p.ellipse(w * 0.5, h * 0.79, 66, 66, '#bfe0ee', { w: 3 }); p.text('WIP', w * 0.5, h * 0.79, { size: 56, paint: '#1f6fa8' })
  } else if (kind === 'achievements') {
    note(w * 0.36, h * 0.2, 130, 100, 0.08, '#ffe66d', 'shipped!'); note(w * 0.62, h * 0.4, 150, 92, -0.06, '#f7b267', 'top 10', 40)
    p.ellipse(w * 0.5, h * 0.79, 70, 56, '#f2b632', { w: 3 }); p.text('#1', w * 0.5, h * 0.79, { size: 70, paint: '#fff' })
  } else if (kind === 'about') {
    note(w * 0.5, h * 0.2, 170, 110, 0.05, '#ffe66d', 'knock knock', 36)
    p.ellipse(w * 0.5, h * 0.42, 46, 46, '#ffd97a', { w: 3.4 }); p.stroke([[w * 0.5 - 22, h * 0.42 + 10], [w * 0.5, h * 0.42 + 25], [w * 0.5 + 22, h * 0.42 + 10]], { w: 3.4 })
    for (const s of [-1, 1]) p.line(w * 0.5 + s * 15, h * 0.42 - 16, w * 0.5 + s * 15, h * 0.42 - 4, { w: 5, passes: 1 })
    note(w * 0.5, h * 0.79, 170, 96, -0.05, '#cfe6f2', "who's there?", 36)
  } else {
    c.save(); c.translate(w * 0.5, h * 0.28); c.rotate(-0.06)
    p.rect(-88, -58, 176, 116, '#fffdf5', { w: 3.2 }); p.stroke([[-86, -56], [0, 18], [86, -56]], { smooth: false, w: 3 }); p.ellipse(0, 14, 18, 18, '#e2574c', { w: 2.6 }); c.restore()
    note(w * 0.5, h * 0.79, 160, 86, 0.05, '#c9e4b4', 'say hi!', 46)
  }
}

/** What you glimpse through an open door. */
export const beyond = (kind: string) => (p: Pen) => {
  const { w, h, ctx: c } = p
  c.fillStyle = p.painted ? '#dff0f7' : '#fffef8'; c.fillRect(0, 0, w, h)
  const base = { w: 2.4, alpha: 0.5 }
  if (kind === 'hall') {
    for (let i = -7; i <= 7; i++) p.line(w / 2 + i * 10, h * 0.6, w / 2 + i * 90, h, { w: 1.8, alpha: 0.5 })
    p.text('DEEPAK K', w / 2, h * 0.47, { size: 70, alpha: 0.6 })
  } else if (kind === 'projects') {
    p.stroke([[0, h * 0.25], [w / 2, h * 0.31], [w, h * 0.25]], base)
    for (const x of [0.12, 0.42, 0.72]) p.rect(w * x, h * 0.31, w * 0.2, h * 0.17, '#f2b632', base)
    p.stroke([[0, h * 0.7], [w * 0.3, h * 0.64], [w * 0.6, h * 0.7], [w, h * 0.62]], base)
  } else if (kind === 'achievements') {
    for (const [x, y] of [[0.2, 0.2], [0.55, 0.36], [0.15, 0.55], [0.5, 0.7]]) { p.rect(w * x, h * y, 110, 80, '#d9923f', base); p.rect(w * x + 12, h * y + 12, 66, 54, '#bfe0ee', base) }
  } else if (kind === 'about') {
    for (const [x, y] of [[0.3, 0.3], [0.65, 0.48], [0.35, 0.68]]) p.stroke([[w * x - 70, h * y], [w * x - 40, h * y - 30], [w * x, h * y - 40], [w * x + 40, h * y - 28], [w * x + 70, h * y]], { ...base, closed: true })
  } else for (let i = 0; i < 12; i++) { const y = h * (0.5 + i * 0.042); p.stroke(Array.from({ length: 8 }, (_, j) => [j * w / 7, y + (j % 2 ? 6 : -6)] as Pt), base) }
}

export const arrow = (flip: boolean) => (p: Pen) => {
  const m = (x: number) => (flip ? p.w - x : x)
  p.stroke([[m(14), 30], [m(70), 26], [m(120), 46], [m(160), 84]], { w: 4.6 }); p.stroke([[m(128), 82], [m(162), 88], [m(164), 50]], { w: 4.6, smooth: false })
}

/* ---------- Things on the walls and floor ---------- */

const frame = (p: Pen, color: string) => {
  const { w, h } = p
  p.rect(8, 8, w - 16, h - 16, color, { w: 4.4 }); p.rect(34, 34, w - 68, h - 68, '#fffdf5', { w: 2.8 })
  for (const [x, y, a, b] of [[8, 8, 34, 34], [w - 8, 8, w - 34, 34], [8, h - 8, 34, h - 34], [w - 8, h - 8, w - 34, h - 34]]) p.line(x, y, a, b, { w: 2 })
}

export const portrait = (p: Pen) => {
  frame(p, '#8a5a35')
  const { w, h, ctx: c } = p
  const img = getImage(p.painted ? '/avatar/paint.webp' : '/avatar/ink.webp')
  if (p.painted) { c.fillStyle = '#f7cf7d'; c.fillRect(36, 36, w - 72, h - 72) }
  c.save(); c.beginPath(); c.rect(36, 36, w - 72, h - 72); c.clip()
  if (img) { const s = (w - 80) / img.width; c.drawImage(img, 40, 62, img.width * s, img.height * s) }
  c.restore()
}

export const poster = (lines: string[], color: string, paint: string) => (p: Pen) => {
  frame(p, color)
  const { w, h } = p, step = (h - 120) / lines.length
  lines.forEach((l, i) => p.text(l, w / 2, 62 + step * (i + 0.5), { size: Math.min(step * 0.9, 120), paint, maxWidth: w - 110 }))
}

export const certificate = (p: Pen) => {
  frame(p, '#c9a23a')
  const { w, h } = p
  p.text('HACKATHON', w / 2, h * 0.28, { size: 54, maxWidth: w - 130 }); p.text('WINNER', w / 2, h * 0.45, { size: 78, paint: '#e2574c', maxWidth: w - 130 })
  for (const y of [0.6, 0.67]) p.stroke([[w * 0.25, h * y], [w * 0.5, h * y + 4], [w * 0.75, h * y]], { w: 2, alpha: 0.5 })
  p.ellipse(w * 0.5, h * 0.79, 24, 24, '#f2b632', { w: 3 })
}

export const plant = (p: Pen) => {
  const leaf = (x: number, y: number, a: number, s: number, color: string) => {
    const L = (u: number, v: number): Pt => [x + (Math.cos(a) * u - Math.sin(a) * v) * s, y + (Math.sin(a) * u + Math.cos(a) * v) * s]
    p.shape([L(0, 0), L(0.25, -0.34), L(0.62, -0.38), L(1, 0), L(0.62, 0.38), L(0.25, 0.34)], color, { w: 3 })
    p.stroke([L(0, 0), L(0.5, 0.03), L(0.95, 0)], { w: 2 })
    for (const u of [0.3, 0.5, 0.7]) { p.stroke([L(u, 0), L(u + 0.13, -0.2)], { w: 1.4, passes: 1 }); p.stroke([L(u, 0), L(u + 0.13, 0.2)], { w: 1.4, passes: 1 }) }
  }
  const stem = p.painted ? '#5b7a3a' : INK
  p.stroke([[256, 800], [250, 600], [262, 400], [250, 200]], { w: 8, color: stem }); p.stroke([[256, 640], [330, 520], [372, 420]], { w: 6, color: stem }); p.stroke([[254, 600], [170, 500], [140, 400]], { w: 6, color: stem })
  const tones = ['#6fa04f', '#7fb35d', '#5c8d42']
  const set: [number, number, number, number][] = [[250, 210, -1.6, 170], [252, 260, -0.7, 170], [250, 270, -2.5, 170], [372, 420, -1.1, 150], [372, 430, -0.1, 130], [140, 400, -2, 150], [140, 410, 3.0, 130], [258, 420, -0.5, 130], [256, 440, -2.7, 120], [300, 560, 0.1, 140], [200, 540, 3.0, 140]]
  set.forEach(([x, y, a, s], i) => leaf(x, y, a, s, tones[i % 3]))
  p.shape([[128, 780], [384, 780], [354, 1010], [158, 1010]], '#c9694a', { smooth: false, w: 4.4 }); p.rect(112, 756, 288, 44, '#d97b58', { w: 4 })
  p.hatch([[300, 800], [384, 800], [354, 1010], [280, 1010]], { smooth: false, alpha: 0.3 })
}

export const table = (p: Pen) => {
  const { w, h } = p
  for (const x of [40, w - 74]) p.rect(x, 236, 34, h - 244, '#8a5a35', { w: 3.6 })
  p.rect(84, 300, w - 168, 22, '#a36d40', { w: 3 })
  p.rect(14, 208, w - 28, 36, '#b87f4c', { w: 4.2 })
  const b: [number, number, number, number, string, string][] = [[70, 172, 190, 36, '#e2574c', 'CLEAN CODE'], [84, 136, 170, 36, '#3f8fd6', 'MERN'], [76, 104, 176, 32, '#5fa35b', 'ML NOTES']]
  for (const [x, y, bw, bh, c, t] of b) { p.rect(x, y, bw, bh, c, { w: 3 }); p.text(t, x + bw / 2, y + bh / 2 + 2, { size: 24, paint: '#fff' }) }
  // Mug and laptop
  p.shape([[330, 146], [392, 146], [386, 208], [336, 208]], '#fff3d2', { smooth: false, w: 3.4 }); p.stroke([[390, 158], [416, 162], [412, 192], [386, 192]], { w: 4 })
  for (const x of [346, 366]) p.stroke([[x, 136], [x + 9, 118], [x - 5, 102], [x + 5, 84]], { w: 2.4, alpha: 0.6 })
  p.shape([[470, 60], [690, 60], [676, 196], [484, 196]], '#50545c', { smooth: false, w: 4 }); p.shape([[486, 74], [674, 74], [662, 184], [498, 184]], '#bfe0ee', { smooth: false, w: 2.4 })
  p.text('npm run dream', 580, 130, { size: 28, font: 'hand' }); p.rect(448, 194, 264, 16, '#8b9098', { w: 3.2 })
}

export const codeScrawl = (p: Pen) => {
  const o = { size: 118, align: 'left' as const, font: 'sign' as const }
  p.text('while(true) {', 24, 84, { ...o, paint: '#8a5fc9' }); p.text('explore();', 110, 204, { ...o, paint: '#3f8fd6' }); p.text('}', 24, 318, { ...o, paint: '#8a5fc9' })
}

export const ideaLoop = (p: Pen) => {
  const { w } = p
  const arr = (y: number) => { p.stroke([[w / 2, y], [w / 2 + 16, y + 16], [w / 2 - 12, y + 30], [w / 2 + 4, y + 50]], { w: 4 }); p.stroke([[w / 2 - 14, y + 38], [w / 2 + 4, y + 54], [w / 2 + 18, y + 36]], { w: 4, smooth: false }) }
  p.rect(66, 20, w - 132, 160, '#ffe66d', { w: 5 })
  p.ellipse(150, 88, 34, 36, '#fff6c2', { w: 4 }); p.rect(136, 122, 28, 26, '#b9b2a4', { w: 3 }); p.block('IDEA', 310, 104, 100, '#f2b632', 5)
  arr(196)
  p.rect(66, 262, w - 132, 160, '#bfe0ee', { w: 5 }); p.block('DEV', w / 2, 346, 120, '#3f8fd6', 6)
  arr(438)
  const pts: Pt[] = []
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, k = i % 2 ? 1 : 0.68; pts.push([w / 2 + Math.cos(a) * 222 * k, 640 + Math.sin(a) * 132 * k]) }
  p.shape(pts, '#e2574c', { smooth: false, w: 5 }); p.block('BUG!', w / 2, 646, 112, '#fff3d2', 6)
}

export const coffeeSum = (p: Pen) => {
  p.shape([[30, 70], [130, 70], [120, 170], [40, 170]], '#c98f55', { smooth: false, w: 5 }); p.stroke([[128, 88], [164, 94], [158, 138], [122, 142]], { w: 5 })
  for (const x of [56, 84, 108]) p.stroke([[x, 56], [x + 10, 38], [x - 4, 22]], { w: 3.4 })
  p.stroke([[196, 122], [270, 120]], { w: 5 }); p.stroke([[248, 98], [274, 120], [248, 142]], { w: 5, smooth: false })
  p.text('</>', 366, 124, { size: 110, paint: '#5fa35b' })
}
