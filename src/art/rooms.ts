import { INK, PAPER, type Pen, type Pt } from './pen'
import { logos } from './logos'
import { getImage } from '../gl/textures'
import type { Achievement, Project, Role } from '../data/content'

/* ---------- Projects: the rooftop ---------- */

const bell = (p: Pen, x: number, y: number, s: number) => {
  const q = (a: number, b: number): Pt => [x + a * s, y + b * s]
  p.shape([q(-0.5, 0.36), q(-0.36, 0.1), q(-0.32, -0.26), q(0, -0.52), q(0.32, -0.26), q(0.36, 0.1), q(0.5, 0.36)], '#f2b632', { w: 4 })
  p.ellipse(x, y + s * 0.46, s * 0.1, s * 0.1, '#e2574c', { w: 3.4 })
  for (const k of [-1, 1]) p.stroke([q(0.5 * k, -0.42), q(0.66 * k, -0.2), q(0.64 * k, 0.04)], { w: 4 })
}
const dumbbell = (p: Pen, x: number, y: number, s: number) => {
  p.rect(x - s * 0.34, y - s * 0.06, s * 0.68, s * 0.12, '#9aa0a8', { w: 3.4 })
  for (const k of [-1, 1]) { p.rect(x + k * s * 0.4 - s * 0.08, y - s * 0.34, s * 0.16, s * 0.68, '#3f6fb5', { w: 4 }); p.rect(x + k * s * 0.56 - s * 0.06, y - s * 0.22, s * 0.12, s * 0.44, '#ef7d3c', { w: 4 }) }
  p.stroke([[x - s * 0.5, y + s * 0.5], [x - s * 0.2, y + s * 0.5], [x - s * 0.1, y + s * 0.38], [x + s * 0.04, y + s * 0.62], [x + s * 0.14, y + s * 0.5], [x + s * 0.5, y + s * 0.5]], { smooth: false, w: 4, color: p.painted ? '#e2574c' : INK })
}
const chart = (p: Pen, x: number, y: number, s: number) => {
  const set: [number, number, string][] = [[-0.26, -0.16, '#e2574c'], [0.26, -0.22, '#3f8fd6'], [0.04, 0.24, '#f2b632']]
  for (const [a, b, c] of set) {
    const cx = x + a * s, cy = y + b * s
    p.stroke(p.oval(cx, cy, s * 0.25), { closed: true, w: 2.6, alpha: 0.6 })
    for (let i = 0; i < 9; i++) { const t = p.rand(0, 6.28), r = p.rand(0.02, 0.19) * s; p.ellipse(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 8, 8, c, { w: 2.2 }) }
  }
  p.line(x - s * 0.62, y + s * 0.56, x + s * 0.62, y + s * 0.56, { w: 3.6 }); p.line(x - s * 0.62, y + s * 0.56, x - s * 0.62, y - s * 0.56, { w: 3.6 })
}

export const projectPoster = (d: Project) => (p: Pen) => {
  const { w, h } = p
  p.rect(10, 22, w - 20, h - 32, '#fff8e3', { w: 4.6 })
  p.text(d.poster, w / 2, 76, { size: 76, paint: d.color, maxWidth: w - 64 })
  p.line(34, 118, w - 34, 118, { w: 2.4 })
  const ih = ((w - 68) * 562) / 900
  if (d.image) p.image(getImage(d.image), 34, 134, w - 68, ih)
  else {
    p.rect(34, 134, w - 68, ih, '#dff0f7', { w: 2 })
    const at: [number, number, number] = [w / 2, 134 + ih / 2, ih * 0.66]
    if (d.doodle === 'bell') bell(p, ...at); else if (d.doodle === 'dumbbell') dumbbell(p, ...at); else chart(p, ...at)
  }
  p.stroke([[34, 134], [w - 34, 134], [w - 34, 134 + ih], [34, 134 + ih]], { closed: true, smooth: false, w: 3.4 })
  const y = 134 + ih + 40
  p.text(d.kicker, w / 2, y, { size: 32, font: 'hand', maxWidth: w - 70 })
  const tags = (d.tags ?? []).slice(0, 3)
  p.text(tags.join('  ·  '), w / 2, y + 44, { size: 28, font: 'hand', paint: d.color, maxWidth: w - 70, alpha: 0.7 })
}

export const peg = (p: Pen) => {
  p.shape([[10, 6], [30, 6], [33, 60], [38, 122], [4, 122], [8, 60]], '#e0b06e', { smooth: false, w: 3 }); p.line(6, 46, 36, 46, { w: 3 })
}

export const skyline = (p: Pen) => {
  const { w, h } = p
  const tones = ['#e7b98f', '#d8a0a0', '#b9c8dc', '#e8d29a', '#c7b6da', '#a9cbb8']
  let x = -20, i = 0
  while (x < w) {
    const bw = p.rand(80, 170), bh = p.rand(0.28, 0.72) * h, top = h - bh, tone = tones[i++ % tones.length], kind = p.r()
    if (kind < 0.4) p.shape([[x, h + 10], [x, top], [x + bw / 2, top - 46], [x + bw, top], [x + bw, h + 10]], tone, { smooth: false, w: 3, tone: 0.1 })
    else p.rect(x, top, bw, bh + 10, tone, { w: 3, tone: 0.14 })
    if (kind > 0.7) { p.line(x + bw / 2, top, x + bw / 2, top - 60, { w: 2.6 }); p.ellipse(x + bw / 2, top - 62, 5, 5, '#e2574c', { w: 2 }) }
    else if (kind > 0.5) p.rect(x + bw * 0.6, top - 34, 24, 34, '#a5573f', { w: 2.6 })
    for (let yy = top + 26; yy < h - 20; yy += 42) for (let xx = x + 16; xx < x + bw - 26; xx += 36) if (p.r() > 0.25) p.rect(xx, yy, 18, 22, p.r() > 0.5 ? '#ffe9a0' : '#8fb3cc', { w: 1.7, passes: 1, flat: true })
    x += bw + p.rand(-8, 10)
  }
}

/** Rooftop edge: a low wall of slats. Tiles sideways. */
export const parapet = (p: Pen) => {
  const { w, h, ctx: c } = p
  c.fillStyle = p.painted ? '#c98a68' : PAPER; c.fillRect(0, 40, w, h)
  const n = 34, s = w / n
  for (let i = 0; i < n; i++) {
    const tone = ['#c57b57', '#d08c66', '#b96f50'][Math.floor(p.r() * 3)]
    let y = 48 + p.rand(-4, 26)
    while (y < h) {
      const bh = p.rand(46, 92)
      const b: Pt[] = [[i * s + 3, y + 3], [i * s + s - 3, y + p.rand(1, 8)], [i * s + s - 3, y + bh - 4], [i * s + 3, y + bh - p.rand(2, 9)]]
      if (p.painted) p.fill(b, tone, { smooth: false, flat: true })
      p.stroke(b, { closed: true, smooth: false, w: 2.3, jitter: 1 })
      if (p.r() > 0.6) p.hatch(b, { alpha: 0.2, gap: 9, smooth: false })
      y += bh
    }
  }
  c.fillStyle = p.painted ? '#e9dcc5' : '#f4f0e2'; c.fillRect(0, 6, w, 42)
  c.fillStyle = INK; c.globalAlpha = 0.8; c.fillRect(0, 5, w, 4); c.fillRect(0, 46, w, 4); c.globalAlpha = 1
  for (let i = 0; i < 6; i++) p.line(((i + 0.5) / 6) * w, 8, ((i + 0.5) / 6) * w + 3, 46, { w: 2 })
}

/* ---------- Achievements: floating televisions ---------- */

export const tvFront = (a: Achievement) => (p: Pen) => {
  const { w, h } = p
  p.rect(8, 8, w - 16, h - 16, '#b9763f', { w: 5, tone: 0.16 })
  for (let i = 0; i < 12; i++) { const x = p.rand(16, w - 130), y = p.rand(14, h - 14); p.stroke([[x, y], [x + 50, y + p.rand(-3, 3)], [x + 100, y]], { w: 1.1, passes: 1, alpha: 0.25 }) }
  const sw = w * 0.7, sh = h - 88
  p.shape([[40, 60], [60, 44], [40 + sw / 2, 38], [20 + sw, 44], [40 + sw, 60], [44 + sw, 44 + sh / 2], [40 + sw, 28 + sh], [20 + sw, 44 + sh], [40 + sw / 2, 50 + sh], [60, 44 + sh], [40, 28 + sh], [36, 44 + sh / 2]], '#3c3a40', { w: 4 })
  const scr: Pt[] = [[66, 78], [40 + sw / 2, 66], [14 + sw, 78], [20 + sw, 44 + sh / 2], [14 + sw, 12 + sh], [40 + sw / 2, 22 + sh], [66, 12 + sh], [60, 44 + sh / 2]]
  p.shape(scr, a.color, { w: 3 })
  const cx = 40 + sw / 2, cy = 44 + sh / 2
  p.block(a.screen[0], cx, cy - 22, 128, '#fffdf5', 6, sw - 90)
  p.text(a.screen[1], cx, cy + 72, { size: 48, font: 'hand', maxWidth: sw - 100 })
  p.stroke([[90, 120], [104, 98], [140, 90]], { w: 5, alpha: 0.4, color: p.painted ? '#fff' : INK })
  const kx = 40 + sw + (w - 40 - sw) / 2 - 2
  for (const y of [92, 176]) { p.ellipse(kx, y, 30, 30, '#f0e3c4', { w: 3.6 }); p.line(kx, y, kx + 14, y - 18, { w: 4 }) }
  for (let i = 0; i < 6; i++) p.line(kx - 28, 238 + i * 15, kx + 28, 238 + i * 15, { w: 3.2 })
  p.ellipse(kx, h - 50, 8, 8, '#e2574c', { w: 2.4 })
}

export const tvSide = (p: Pen) => {
  const { w, h } = p
  p.rect(6, 6, w - 12, h - 12, '#9c6234', { w: 4.6, tone: 0.3 })
  for (let y = 60; y < h - 50; y += 26) p.line(w * 0.25, y, w * 0.75, y, { w: 3 })
  p.hatch([[6, 6], [w - 6, 6], [w - 6, h - 6], [6, h - 6]], { smooth: false, alpha: 0.22 })
}

export const antenna = (p: Pen) => {
  p.stroke([[128, 246], [84, 130], [26, 20]], { w: 5 }); p.stroke([[128, 246], [172, 130], [226, 34]], { w: 5 })
  p.ellipse(26, 18, 9, 9, '#e2574c', { w: 3 }); p.ellipse(226, 32, 9, 9, '#e2574c', { w: 3 }); p.ellipse(128, 248, 34, 16, '#55585f', { w: 3 })
}

export const crate = (p: Pen) => {
  const { w, h } = p
  p.rect(6, 6, w - 12, h - 12, '#dcb27a', { w: 4.6, tone: 0.2 })
  p.rect(6, h * 0.42, w - 12, h * 0.16, '#f0dcb2', { w: 2.6, tone: 0.08 })
  p.text('FRAGILE', w / 2, h * 0.75, { size: 44, alpha: 0.7 }); p.stroke([[w * 0.44, h * 0.3], [w * 0.5, h * 0.16], [w * 0.56, h * 0.3]], { w: 4, smooth: false })
}

export const paperSheet = (text: string) => (p: Pen) => {
  const { w, h } = p
  p.rect(10, 10, w - 20, h - 20, '#fff8e3', { w: 3.6, tone: 0.1 })
  p.text(text, w / 2, h * 0.3, { size: 46, font: 'hand', maxWidth: w - 50 })
  for (let y = h * 0.5; y < h - 30; y += 24) p.stroke([[34, y], [w / 2, y + 2], [w - p.rand(34, 90), y]], { w: 2, passes: 1, alpha: 0.45 })
}

/* ---------- About: the sky ---------- */

export const title = (s: string, color: string) => (p: Pen) => p.block(s, p.w / 2, p.h / 2, p.h * 0.8, color, 14, p.w - 50)

export const paperPlane = (p: Pen) => {
  p.shape([[14, 168], [498, 22], [214, 236]], '#fffdf5', { smooth: false, w: 4.4, tone: 0.08 })
  p.shape([[214, 236], [498, 22], [262, 300]], '#cfe0ee', { smooth: false, w: 4.4, tone: 0.28 }); p.shape([[214, 236], [262, 300], [236, 196]], '#9fb9cf', { smooth: false, w: 3.6, tone: 0.36 })
}

export const statCard = (value: string, label: string, color: string) => (p: Pen) => {
  const { w, h } = p
  p.rect(12, 12, w - 24, h - 24, color, { w: 5, tone: 0.12 }); p.stroke([[28, 28], [w - 28, 28], [w - 28, h - 28], [28, h - 28]], { closed: true, smooth: false, w: 2, alpha: 0.5 })
  p.block(value, w / 2, h * 0.43, h * 0.46, '#fffdf5', 10, w - 90); p.text(label, w / 2, h * 0.79, { size: 54, font: 'hand', maxWidth: w - 80 })
}

/** Big wooden letters standing on a cloud, one per job. */
export const roleSign = (r: Role) => (p: Pen) => {
  const { w, h } = p
  for (const x of [w * 0.28, w * 0.72]) p.rect(x - 12, h * 0.55, 24, h * 0.45, '#8a5a35', { w: 3.6 })
  p.rect(14, 14, w - 28, h * 0.66, '#e6b878', { w: 5 })
  p.block(r.sign[0], w / 2, h * 0.27, 150, r.color, 9, w - 90)
  p.text(r.sign[1], w / 2, h * 0.53, { size: 62, font: 'hand', maxWidth: w - 80 })
  p.rect(w - 168, h * 0.6, 150, 62, '#fff3d2', { w: 3 }); p.text(r.meta ?? '', w - 93, h * 0.6 + 33, { size: 40, font: 'hand' })
}

const balloonTones = ['#8fd0e6', '#b7dd9a', '#ffd97a', '#f7b3a6', '#c9b8ee', '#a7c8f5']
export const balloon = (logo: string, name: string, i: number) => (p: Pen) => {
  const { w } = p, cx = w / 2, l = logos[logo]
  const body: Pt[] = [[cx, 12], [cx + 92, 34], [cx + 140, 120], [cx + 118, 220], [cx + 56, 296], [cx, 326], [cx - 56, 296], [cx - 118, 220], [cx - 140, 120], [cx - 92, 34]]
  p.stroke([[cx, 346], [cx + 18, 400], [cx - 16, 450], [cx + 10, 506]], { w: 3 })
  p.shape(body, balloonTones[i % balloonTones.length], { w: 4.4, tone: 0.16 })
  p.shape([[cx, 324], [cx + 16, 348], [cx - 16, 348]], balloonTones[i % balloonTones.length], { smooth: false, w: 3 })
  p.stroke([[cx - 104, 130], [cx - 92, 78], [cx - 58, 50]], { w: 6, alpha: 0.45, color: p.painted ? '#fff' : INK })
  p.icon(l.path, cx, 138, 116, l.color, 0.85); p.text(name, cx, 238, { size: 42, font: 'hand', maxWidth: 190 })
}

/* ---------- Contact: the sea ---------- */

export const sea = (p: Pen) => {
  const { w, h, ctx: c } = p
  c.fillStyle = p.painted ? '#7fc0d6' : '#fcf9ef'; c.fillRect(0, 0, w, h)
  // Wave lines use whole periods, so the tile repeats without a seam both ways.
  for (let i = 0; i < 26; i++) {
    const y0 = ((i + 0.5) / 26) * h, k = 2 + (i % 3), ph = p.rand(0, 6), a = p.rand(6, 13)
    const pts: Pt[] = Array.from({ length: 41 }, (_, j) => { const t = j / 40; return [t * w, y0 + Math.sin(t * 6.2832 * k + ph) * a + Math.sin(t * 6.2832 * (k + 3) + ph * 2) * a * 0.5] })
    p.stroke(pts, { w: 2.6, passes: 1, jitter: 0, alpha: 0.42, color: p.painted ? (i % 3 ? '#2f7f9c' : '#ffffff') : INK })
  }
}

export const lighthouse = (p: Pen) => {
  p.shape([[36, 760], [70, 690], [150, 660], [220, 676], [330, 650], [430, 690], [480, 760]], '#8f9299', { w: 4 })
  for (let i = 0; i < 6; i++) { const x = p.rand(80, 400), y = p.rand(690, 740); p.stroke([[x, y], [x + 24, y - 12], [x + 50, y]], { w: 2.2 }) }
  const L = (y: number) => 176 + ((660 - y) / 440) * 30, R = (y: number) => 340 - ((660 - y) / 440) * 30
  for (let i = 0; i < 5; i++) { const y0 = 664 - i * 89, y1 = y0 - 89; p.shape([[L(y0), y0], [L(y1), y1], [R(y1), y1], [R(y0), y0]], i % 2 ? '#fff6e6' : '#e2574c', { smooth: false, w: 3.4 }) }
  p.hatch([[290, 664], [R(664), 664], [R(220), 220], [280, 220]], { smooth: false, alpha: 0.28 })
  p.rect(186, 196, 144, 24, '#55585f', { w: 3.4 }); p.rect(214, 120, 88, 76, '#ffe680', { w: 3.6 }); p.line(258, 122, 258, 194, { w: 2.6 })
  p.shape([[200, 122], [258, 56], [316, 122]], '#c24a41', { smooth: false, w: 4 }); p.line(258, 56, 258, 24, { w: 3.4 })
  p.shape([[236, 664], [236, 606], [258, 590], [280, 606], [280, 664]], '#8a5a35', { w: 3 }); p.rect(246, 400, 24, 36, '#bfe0ee', { w: 2.8 })
}

export const boat = (p: Pen) => {
  p.shape([[30, 170], [482, 170], [400, 246], [116, 246]], '#fffdf5', { smooth: false, w: 4.4 }); p.shape([[116, 172], [256, 30], [396, 172]], '#f3e3c2', { smooth: false, w: 4.4, tone: 0.08 })
  p.line(256, 32, 256, 244, { w: 2.6 }); p.hatch([[256, 172], [482, 170], [400, 246], [256, 246]], { smooth: false, alpha: 0.28 })
}

export const signpost = (label: string, color: string) => (p: Pen) => {
  const { w, h, ctx: c } = p
  p.shape([[w / 2 - 22, 150], [w / 2 + 22, 150], [w / 2 + 26, h - 60], [w / 2 - 26, h - 60]], '#8a5a35', { smooth: false, w: 4 })
  p.shape([[w / 2 - 112, h - 16], [w / 2 - 86, h - 84], [w / 2 - 10, h - 108], [w / 2 + 74, h - 92], [w / 2 + 116, h - 16]], '#a0754c', { w: 4 })
  for (let i = 0; i < 3; i++) p.stroke([[w / 2 - 70 + i * 46, h - 30], [w / 2 - 50 + i * 46, h - 54], [w / 2 - 24 + i * 46, h - 34]], { w: 2.2 })
  c.save(); c.translate(w / 2, 106); c.rotate(p.rand(-0.05, 0.05))
  p.shape([[-w / 2 + 14, -76], [w / 2 - 14, -76], [w / 2 - 14, 76], [-w / 2 + 14, 76]], color, { smooth: false, w: 5 })
  for (const y of [-26, 26]) p.line(-w / 2 + 20, y, w / 2 - 20, y, { w: 1.6, passes: 1, alpha: 0.35 })
  p.block(label, 0, 4, 100, '#fff8e3', 6, w - 80); c.restore()
}
