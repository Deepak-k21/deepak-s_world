import { INK, PAPER, type Pen, type Pt } from './pen'
import { logos } from './logos'

/* ---------- The house front ---------- */

export const bricks = (p: Pen) => {
  const { ctx: c, w, h } = p
  c.fillStyle = p.painted ? '#e9cfae' : PAPER
  c.fillRect(0, 0, w, h)
  const bh = 28, bw = 70
  const tones = ['#c96f4e', '#d98560', '#b85f45', '#d17a52', '#c0694f']
  for (let row = 0; row * bh < h; row++) {
    const y = row * bh, off = row % 2 ? -bw / 2 : 0
    for (let x = off - 10; x < w; x += bw) {
      const skip = p.r(), tone = tones[Math.floor(p.r() * tones.length)], j = p.rand(-4, 4)
      const b: Pt[] = [[x + 4 + j, y + 4], [x + bw - 4 + j, y + 4], [x + bw - 4 + j, y + bh - 4], [x + 4 + j, y + bh - 4]]
      if (p.painted) { c.fillStyle = tone; c.globalAlpha = 0.9; c.fillRect(b[0][0], b[0][1], bw - 8, bh - 8); c.globalAlpha = 1 }
      // A few bricks stay unfinished, as if the artist got bored.
      if (skip < 0.1) continue
      p.stroke(b, { closed: skip > 0.22, smooth: false, w: 1.7, jitter: 0.7, passes: 1, alpha: 0.42 + skip * 0.22 })
      if (skip > 0.93) p.hatch(b, { gap: 6, alpha: 0.18, smooth: false })
    }
  }
}

export const ground = (p: Pen) => {
  const { w, h, ctx: c } = p
  const edge: Pt[] = []
  for (let i = 0; i <= 16; i++) edge.push([(i / 16) * w, 26 + p.rand(-9, 9)])
  p.fill([...edge, [w, h], [0, h]], '#9cc07a', { smooth: false })
  p.stroke(edge, { w: 3 })
  for (let i = 0; i < 120; i++) {
    const x = p.rand(0, w), y = p.rand(40, h), s = p.rand(8, 18)
    p.stroke([[x - s * 0.5, y - s], [x, y], [x + s * 0.5, y - s * 0.9]], { w: 1.6, passes: 1, alpha: 0.45, color: p.painted ? '#4d7a3d' : INK })
  }
  c.globalAlpha = 1
}

export const path = (p: Pen) => {
  const { w, h } = p
  const top = 0.27, half = (y: number) => (w / 2) * (top + (1 - top) * (y / h))
  const tones = ['#cfc6b8', '#bdb3a6', '#d9d0c0', '#c5b9a4']
  const rows = [0, 0.14, 0.31, 0.53, 0.78, 1.06]
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r] * h + 4, y1 = rows[r + 1] * h - 5, n = 3 + (r % 2)
    let a0 = -1
    for (let i = 0; i < n; i++) {
      const a1 = i === n - 1 ? 1 : -1 + ((i + 1) / n) * 2 + p.rand(-0.12, 0.12)
      const X = (a: number, y: number) => w / 2 + a * half(y) * 0.95
      const g = 5
      const stone: Pt[] = [
        [X(a0, y0) + g, y0 + p.rand(0, 8)], [(X(a0, y0) + X(a1, y0)) / 2, y0 - p.rand(0, 5)], [X(a1, y0) - g, y0 + p.rand(0, 8)],
        [X(a1, (y0 + y1) / 2) - g, (y0 + y1) / 2], [X(a1, y1) - g, y1 - p.rand(0, 8)], [(X(a0, y1) + X(a1, y1)) / 2, y1], [X(a0, y1) + g, y1 - p.rand(0, 8)],
        [X(a0, (y0 + y1) / 2) + g, (y0 + y1) / 2],
      ]
      p.shape(stone, tones[Math.floor(p.r() * 4)], { w: 2.4 })
      if (p.r() > 0.55) p.hatch(stone, { alpha: 0.16, gap: 12 })
      a0 = a1
    }
  }
}

export const tree = (p: Pen) => {
  const { w } = p
  const blob = (cx: number, cy: number, rx: number, ry: number, n: number, color: string) => {
    const pts: Pt[] = []
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? 1.07 : 0.9
      pts.push([cx + Math.cos(a) * rx * k * p.rand(0.95, 1.05), cy + Math.sin(a) * ry * k * p.rand(0.95, 1.05)])
    }
    p.shape(pts, color, { w: 3 })
    for (let i = 0; i < 12; i++) {
      const a = p.rand(0, 6.28), d = p.rand(0.2, 0.8), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, s = p.rand(10, 20)
      p.stroke([[x - s, y], [x - s * 0.4, y - s * 0.6], [x, y], [x + s * 0.5, y - s * 0.6], [x + s, y]], { w: 1.7, passes: 1, alpha: 0.45 })
    }
  }
  blob(w * 0.28, 330, 215, 130, 9, '#8fb968'); blob(w * 0.75, 300, 220, 140, 9, '#7fab5b')
  const trunk: Pt[] = [
    [408, 1010], [440, 900], [446, 760], [430, 640], [352, 540], [262, 470], [272, 452], [380, 512], [462, 580],
    [470, 440], [432, 330], [448, 322], [498, 420], [512, 500], [540, 400], [600, 300], [616, 308], [572, 420], [560, 560],
    [650, 480], [752, 420], [760, 436], [664, 528], [592, 640], [580, 780], [590, 900], [632, 1010],
  ]
  p.shape(trunk, '#a9764c', { w: 4.2 })
  for (let i = 0; i < 15; i++) {
    const x = p.rand(462, 566), y = p.rand(620, 900), l = p.rand(40, 120)
    p.stroke([[x, y], [x + p.rand(-7, 7), y + l / 2], [x + p.rand(-5, 5), y + l]], { w: 1.7, passes: 1, alpha: 0.5 })
  }
  p.stroke([[500, 735], [522, 722], [536, 746], [518, 768], [499, 753], [514, 740]], { w: 2.2 })
  blob(w * 0.5, 190, 280, 150, 12, '#9cc773')
  for (const [a, b, d, e] of [[300, 478, 190, 402], [420, 340, 350, 238], [600, 306, 660, 200], [745, 426, 850, 356], [480, 330, 500, 210]])
    p.stroke([[a, b], [(a + d) / 2 + 12, (b + e) / 2], [d, e]], { w: 4.4, color: p.painted ? '#6d482b' : INK })
}

export const swing = (p: Pen) => {
  p.line(128, 0, 126, 250, { w: 4, color: p.painted ? '#8b6b45' : INK })
  for (let y = 10; y < 240; y += 14) p.line(121, y, 134, y + 8, { w: 1.4, passes: 1, alpha: 0.6 })
  const tyre = p.oval(128, 350, 84, 106), hole = p.oval(128, 350, 46, 66)
  p.shape(tyre, '#55585f', { w: 3.6 }); p.hatch(tyre, { gap: 10, alpha: 0.3 })
  const c = p.ctx
  c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(128, 350, 46, 66, 0, 0, 7); c.fill(); c.restore()
  p.stroke(hole, { closed: true, w: 3 })
}

export const cat = (p: Pen) => {
  const body: Pt[] = [[70, 238], [56, 180], [82, 122], [74, 92], [72, 42], [100, 64], [140, 62], [168, 40], [170, 92], [160, 122], [188, 178], [178, 238], [124, 246]]
  p.shape([[178, 232], [226, 222], [238, 176], [222, 158], [214, 178], [206, 206], [176, 212]], '#e39a4c', { w: 3 })
  p.shape(body, '#f0a95b', { w: 3.4 })
  for (const x of [100, 120, 140]) p.line(x, 66, x + 1, 82, { w: 3, passes: 1, color: p.painted ? '#b9692a' : INK })
  for (const x of [102, 140]) { p.ctx.fillStyle = INK; p.ctx.beginPath(); p.ctx.ellipse(x, 96, 4.4, 7, 0, 0, 7); p.ctx.fill() }
  p.stroke([[112, 114], [121, 120], [130, 114]], { w: 2.4 })
  for (const s of [-1, 1]) for (const y of [104, 112]) p.line(121 + s * 26, y, 121 + s * 62, y + (y - 108) * 1.3, { w: 1.3, passes: 1 })
  p.line(108, 190, 108, 238, { w: 2 }); p.line(136, 190, 136, 238, { w: 2 })
  p.stroke([[60, 182], [78, 178], [84, 190]], { w: 2 }); p.stroke([[186, 178], [168, 176], [162, 188]], { w: 2 })
}

/** A wooden board, reused for every sign in the world. */
export const board = (label: string, o: { chains?: boolean; color?: string; tilt?: number } = {}) => (p: Pen) => {
  const { w, h, ctx: c } = p
  const top = o.chains ? h * 0.36 : 18
  if (o.chains) {
    p.rect(w * 0.06, 12, w * 0.88, 22, '#8a5a35', { w: 3 })
    for (const x of [w * 0.2, w * 0.8]) for (let y = 40; y < top; y += 17) p.stroke(p.oval(x, y + 6, 5.5, 9), { closed: true, w: 2.6, passes: 1 })
  }
  c.save(); c.translate(w / 2, (top + h - 18) / 2); c.rotate(o.tilt ?? 0); c.translate(-w / 2, -(top + h - 18) / 2)
  p.rect(16, top, w - 32, h - top - 18, o.color ?? '#cf9456', { w: 4.5 })
  const n = 3
  for (let i = 1; i < n; i++) p.line(22, top + ((h - top - 18) * i) / n, w - 22, top + ((h - top - 18) * i) / n, { w: 1.8, passes: 1, alpha: 0.4 })
  for (let i = 0; i < 9; i++) { const x = p.rand(40, w - 130), y = p.rand(top + 12, h - 36); p.stroke([[x, y], [x + 40, y + p.rand(-4, 4)], [x + 90, y]], { w: 1.2, passes: 1, alpha: 0.35 }) }
  for (const [x, y] of [[38, top + 22], [w - 38, top + 22], [38, h - 40], [w - 38, h - 40]]) {
    p.ellipse(x, y, 8, 8, '#6d6a66', { w: 2.2 }); p.line(x - 5, y - 4, x + 5, y + 4, { w: 1.6, passes: 1 })
  }
  p.block(label, w / 2, (top + h - 18) / 2 + 4, (h - top) * 0.62, '#fff3d2', 6, w - 150)
  c.restore()
}

/** Front doors. `side` mirrors the handle and picks the stickers. */
export const frontDoor = (side: -1 | 1) => (p: Pen) => {
  const { w, h, ctx: c } = p
  p.rect(6, 6, w - 12, h - 12, '#d9923f', { w: 5 })
  for (let i = 0; i < 26; i++) { const x = p.rand(16, w - 16), y = p.rand(16, h - 160); p.stroke([[x, y], [x + p.rand(-4, 4), y + 70], [x, y + p.rand(90, 150)]], { w: 1.1, passes: 1, alpha: 0.28 }) }
  for (const [y, ph] of [[34, h * 0.36], [h * 0.43, h * 0.3], [h * 0.77, h * 0.19]] as Pt[]) {
    p.rect(36, y, w - 72, ph, '#e6a654', { w: 3 }); p.stroke([[46, y + 10], [w - 46, y + 10], [w - 46, y + ph - 10], [46, y + ph - 10]], { closed: true, smooth: false, w: 1.6, alpha: 0.5 })
  }
  const hx = side < 0 ? w - 22 : 22
  p.rect(hx - 9, h * 0.47, 18, 66, '#b9b2a4', { w: 2.4 }); p.ellipse(hx, h * 0.5 + 8, 14, 14, '#f4cf5a', { w: 3 })
  const set = side < 0 ? ['react', 'javascript', 'python', 'node'] : ['mongodb', 'flutter', 'typescript', 'three']
  const spots: [number, number, number, number][] = [[0.36, 0.13, 92, -0.18], [0.64, 0.27, 88, 0.14], [0.4, 0.55, 94, 0.08], [0.6, 0.86, 80, -0.12]]
  set.forEach((k, i) => {
    const [fx, fy, s, rot] = spots[i], l = logos[k]
    c.save(); c.translate(w * (side < 0 ? fx : 1 - fx), h * fy); c.rotate(rot)
    // Stickers keep their colour even on the pencil drawing, like in the film-style intro.
    c.shadowColor = 'rgba(40,30,20,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3
    c.fillStyle = '#fffdf5'; c.beginPath(); c.arc(0, 0, s / 2 + 8, 0, 7); c.fill(); c.shadowColor = 'transparent'
    p.stroke(p.oval(0, 0, s / 2 + 8), { closed: true, w: 2.2 })
    c.translate(-s * 0.35, -s * 0.35); c.scale((s * 0.7) / 24, (s * 0.7) / 24); c.fillStyle = l.color; c.fill(new Path2D(l.path))
    c.restore()
  })
}

export const doorway = (p: Pen) => {
  const { w, h, ctx: c } = p
  p.shape([[40, h], [40, 96], [70, 70], [w - 70, 70], [w - 40, 96], [w - 40, h], [w - 92, h], [w - 92, 122], [92, 122], [92, h]], '#8a5a35', { smooth: false, w: 4 })
  p.shape([[4, 74], [44, 20], [w - 44, 20], [w - 4, 74]], '#a5573f', { smooth: false, w: 4.2 })
  for (let x = 40; x < w - 30; x += 34) p.line(x, 24, x - 10 + (x / w) * 20, 70, { w: 1.8, passes: 1, alpha: 0.5 })
  c.globalAlpha = 1
}

export const win = (p: Pen) => {
  const { w, h, ctx: c } = p
  p.rect(26, 26, w - 52, h - 92, '#b9dcea', { w: 4 })
  for (let i = 0; i < 3; i++) p.line(w * 0.2 + i * 26, h * 0.34, w * 0.2 + i * 26 + 60, h * 0.16, { w: 2, passes: 1, alpha: 0.4 })
  c.globalAlpha = 1
}

export const winFrame = (p: Pen) => {
  const { w, h, ctx: c } = p
  const W = '#f2ead8'
  p.rect(10, 10, w - 20, 24, W, { w: 3.4 }); p.rect(10, h - 92, w - 20, 24, W, { w: 3.4 })
  p.rect(10, 20, 24, h - 100, W, { w: 3.4 }); p.rect(w - 34, 20, 24, h - 100, W, { w: 3.4 })
  p.rect(w / 2 - 8, 34, 16, h - 126, W, { w: 2.6 }); p.rect(34, (h - 60) / 2 - 8, w - 68, 16, W, { w: 2.6 })
  p.rect(0, h - 74, w, 26, '#8a5a35', { w: 3.6 })
  // Flower box
  p.rect(34, h - 50, w - 68, 46, '#a5673f', { w: 3 })
  const petals = ['#e2574c', '#f2b632', '#d1578b', '#fff3d2']
  for (let x = 52; x < w - 40; x += 34) {
    const y = h - 66 + p.rand(-12, 8)
    p.line(x, h - 48, x, y, { w: 2, color: p.painted ? '#4d7a3d' : INK })
    p.ellipse(x, y, 13, 12, petals[Math.floor(p.r() * 4)], { w: 2.2 }); p.ellipse(x, y, 4, 4, '#f7d774', { w: 1.6 })
  }
  c.globalAlpha = 1
}

export const bush = (p: Pen) => {
  const { w, h } = p
  const pts: Pt[] = [[14, h - 6]]
  for (let i = 0; i <= 12; i++) { const a = Math.PI - (i / 12) * Math.PI, k = i % 2 ? 1 : 0.84; pts.push([w / 2 + Math.cos(a) * (w / 2 - 16) * k, h - 10 - Math.sin(a) * (h - 34) * k]) }
  pts.push([w - 14, h - 6])
  p.shape(pts, '#79a657', { w: 3.4 })
  for (let i = 0; i < 26; i++) { const x = p.rand(50, w - 50), y = p.rand(h * 0.4, h - 20); p.stroke([[x - 9, y], [x, y - 10], [x + 9, y]], { w: 1.7, passes: 1, alpha: 0.5 }) }
}

export const mailbox = (p: Pen) => {
  p.rect(112, 190, 28, 310, '#8a5a35', { w: 3.4 })
  p.shape([[38, 194], [38, 110], [62, 66], [108, 60], [196, 60], [226, 94], [230, 194]], '#4c86c6', { w: 4, smooth: false })
  p.line(134, 74, 134, 190, { w: 2.4 }); p.shape([[206, 110], [206, 34], [246, 34], [246, 62], [216, 62], [216, 110]], '#e2574c', { smooth: false, w: 3 })
  p.text('DK', 86, 134, { size: 52, paint: '#fff' })
}

/* ---------- Sky and weather, shared by three rooms ---------- */

export const cloud = (variant: number, tone = 0.2) => (p: Pen) => {
  const { w, h } = p
  const base = h * 0.8, n = 4 + (variant % 3)
  // Overlapping puffs; the outline is the top edge of all of them together.
  const puffs = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), lift = Math.sin(Math.PI * (0.12 + t * 0.76))
    const r = w * (0.085 + 0.085 * lift) * p.rand(0.88, 1.14)
    return { x: w * (0.15 + 0.7 * t), y: base - r * 0.72 - h * 0.17 * lift, r }
  })
  const first = puffs[0], last = puffs[n - 1]
  const a = first.r, b = last.r
  const x0 = first.x - first.r, x1 = last.x + last.r, pts: Pt[] = []
  for (let i = 0; i <= 150; i++) {
    const x = x0 + ((1 - Math.cos((i / 150) * Math.PI)) / 2) * (x1 - x0)
    let y = base - Math.min(a, b) * 0.6
    for (const c of puffs) { const d = c.r * c.r - (x - c.x) ** 2; if (d >= 0) y = Math.min(y, c.y - Math.sqrt(d)) }
    pts.push([x, y])
  }
  const under: Pt[] = [[x1 - b * 0.05, base - b * 0.42], [x1 - b * 0.2, base - b * 0.15], [x1 - b * 0.5, base], [(x0 + x1) / 2, base + 5], [x0 + a * 0.5, base], [x0 + a * 0.2, base - a * 0.15], [x0 + a * 0.05, base - a * 0.42]]
  p.shape([...pts, ...under], ['#cfe6f2', '#f6d9d2', '#dcd6f2', '#fbe7b8'][variant % 4], { w: 4.4, tone, smooth: false, jitter: 0.9 })
  // A few inner curls for volume.
  for (const c of puffs.slice(1, -1)) p.stroke([[c.x - c.r * 0.5, c.y + c.r * 0.2], [c.x - c.r * 0.35, c.y - c.r * 0.25], [c.x + c.r * 0.1, c.y - c.r * 0.38]], { w: 2.2, alpha: 0.42 })
  p.stroke([[x0 + 60, base - 14], [(x0 + x1) / 2, base - 9], [x1 - 70, base - 15]], { w: 2, alpha: 0.35 })
}

export const sun = (p: Pen) => {
  const c = p.w / 2
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, l = i % 2 ? 92 : 112; p.line(c + Math.cos(a) * 74, c + Math.sin(a) * 74, c + Math.cos(a) * l, c + Math.sin(a) * l, { w: 4.4, color: p.painted ? '#ef9d2d' : INK }) }
  p.ellipse(c, c, 60, 60, '#f9c846', { w: 4 })
  p.stroke([[c - 22, c + 10], [c, c + 26], [c + 22, c + 10]], { w: 3 })
  for (const s of [-1, 1]) { p.ctx.fillStyle = INK; p.ctx.beginPath(); p.ctx.arc(c + s * 18, c - 10, 4.5, 0, 7); p.ctx.fill() }
}

export const bird = (p: Pen) => { p.stroke([[12, 44], [38, 22], [64, 46], [90, 20], [118, 40]], { w: 4 }) }
