/**
 * A tiny hand-drawing engine on top of canvas 2D.
 *
 * Every drawing is run twice with the same seed, once as pencil on paper and
 * once as paint, so the lines of both versions land on exactly the same pixels
 * and the shader can brush one into the other.
 */
export type Pt = [number, number]
export type Mode = 'sketch' | 'paint'

export const INK = '#2d2a27'
export const PAPER = '#fbf8ee'

export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface StrokeOpts { w?: number; color?: string; closed?: boolean; smooth?: boolean; passes?: number; jitter?: number; alpha?: number }
export interface FillOpts { smooth?: boolean; tone?: number; flat?: boolean }
export interface ShapeOpts extends StrokeOpts, FillOpts { stroke?: boolean }

function bounds(pts: Pt[]) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  return { x0, y0, x1, y1 }
}

export class Pen {
  readonly ctx: CanvasRenderingContext2D
  readonly mode: Mode
  readonly w: number
  readonly h: number
  /** Geometry randomness: must be consumed identically in both modes. */
  r: () => number
  private wash: () => number

  constructor(ctx: CanvasRenderingContext2D, mode: Mode, w: number, h: number, seed: number) {
    this.ctx = ctx; this.mode = mode; this.w = w; this.h = h
    this.r = rng(seed); this.wash = rng(seed + 99)
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  }

  get painted() { return this.mode === 'paint' }
  rand(a: number, b: number) { return a + (b - a) * this.r() }

  /** Catmull-Rom through the points, or straight segments, as a dense polyline. */
  private dense(pts: Pt[], closed: boolean, smooth: boolean): Pt[] {
    const out: Pt[] = []
    const n = pts.length
    const at = (i: number): Pt => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))])
    const last = closed ? n : n - 1
    for (let i = 0; i < last; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2)
      const steps = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 7))
      for (let s = 0; s < steps; s++) {
        const t = s / steps
        if (!smooth) { out.push([p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t]); continue }
        const t2 = t * t, t3 = t2 * t
        const f = (k: 0 | 1) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3)
        out.push([f(0), f(1)])
      }
    }
    out.push(at(last))
    return out
  }

  private trace(pts: Pt[]) {
    const c = this.ctx
    c.beginPath()
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))
  }

  /** A pencil line: a few wobbly ribbons of uneven width laid over each other. */
  stroke(pts: Pt[], o: StrokeOpts = {}) {
    const { w = 2.4, color = INK, closed = false, smooth = true, passes = 2, jitter = 1.3, alpha = 0.82 } = o
    const c = this.ctx
    const base = this.dense(pts, closed, smooth)
    for (let pass = 0; pass < passes; pass++) {
      const ph = [this.r() * 9, this.r() * 9, this.r() * 9]
      const ox = (this.r() - 0.5) * jitter * 1.6 * pass, oy = (this.r() - 0.5) * jitter * 1.6 * pass
      const left: Pt[] = [], right: Pt[] = []
      const n = base.length
      for (let i = 0; i < n; i++) {
        const a = base[Math.max(0, i - 1)], b = base[Math.min(n - 1, i + 1)]
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1
        const nx = -dy / l, ny = dx / l
        const wob = (Math.sin(i * 0.11 + ph[0]) + Math.sin(i * 0.31 + ph[1]) * 0.45) * jitter
        const ends = closed ? 1 : Math.min(1, 0.35 + Math.min(i, n - 1 - i) / 5)
        const half = (w / 2) * ends * (0.78 + 0.3 * Math.sin(i * 0.19 + ph[2])) * (pass ? 0.7 : 1)
        const x = base[i][0] + nx * wob + ox, y = base[i][1] + ny * wob + oy
        left.push([x + nx * half, y + ny * half]); right.push([x - nx * half, y - ny * half])
      }
      c.globalAlpha = pass ? alpha * 0.6 : alpha
      c.fillStyle = color
      this.trace([...left, ...right.reverse()])
      c.fill()
    }
    c.globalAlpha = 1
    return this
  }

  /** Paper in the sketch, watercolour in the painting. */
  fill(pts: Pt[], color: string, o: FillOpts = {}) {
    const c = this.ctx
    this.trace(this.dense(pts, true, o.smooth ?? true))
    c.closePath()
    if (!this.painted) {
      c.fillStyle = PAPER; c.fill()
      if (o.tone) { c.globalAlpha = o.tone; c.fillStyle = '#8d8a72'; c.fill(); c.globalAlpha = 1 }
      return this
    }
    c.fillStyle = color; c.fill()
    if (o.flat) return this
    c.save(); c.clip()
    const { x0, y0, x1, y1 } = bounds(pts)
    const size = Math.max(x1 - x0, y1 - y0)
    const blobs = Math.min(16, 5 + size / 60)
    for (let i = 0; i < blobs; i++) {
      const x = x0 + (x1 - x0) * this.wash(), y = y0 + (y1 - y0) * this.wash(), rad = size * (0.12 + 0.3 * this.wash())
      const light = this.wash() > 0.5
      const tint = light ? '255,255,255' : '40,20,60', a = light ? 0.2 : 0.1
      const g = c.createRadialGradient(x, y, rad * 0.2, x, y, rad)
      g.addColorStop(0, `rgba(${tint},${a})`); g.addColorStop(0.8, `rgba(${tint},${a * 0.7})`); g.addColorStop(1, `rgba(${tint},0)`)
      c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    }
    c.restore()
    return this
  }

  shape(pts: Pt[], color: string, o: ShapeOpts = {}) {
    this.fill(pts, color, o)
    if (o.stroke !== false) this.stroke(pts, { ...o, closed: true })
    return this
  }

  rect(x: number, y: number, w: number, h: number, color: string, o: ShapeOpts = {}) {
    return this.shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color, { smooth: false, ...o })
  }

  line(x0: number, y0: number, x1: number, y1: number, o: StrokeOpts = {}) {
    return this.stroke([[x0, y0], [x1, y1]], { smooth: false, ...o })
  }

  oval(cx: number, cy: number, rx: number, ry = rx): Pt[] {
    return Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2 - 1.2
      return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt
    })
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: string, o: ShapeOpts = {}) {
    return this.shape(this.oval(cx, cy, rx, ry), color, o)
  }

  /** Pencil shading clipped to a shape. */
  hatch(pts: Pt[], { gap = 9, angle = -0.9, alpha = 0.3, w = 1.3, smooth = true } = {}) {
    const c = this.ctx
    const { x0, y0, x1, y1 } = bounds(pts)
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rad = Math.hypot(x1 - x0, y1 - y0) / 2
    c.save(); this.trace(this.dense(pts, true, smooth)); c.clip()
    const ca = Math.cos(angle), sa = Math.sin(angle)
    for (let d = -rad; d < rad; d += gap * (0.75 + this.r() * 0.5)) {
      this.line(cx - sa * d - ca * rad, cy + ca * d - sa * rad, cx - sa * d + ca * rad, cy + ca * d + sa * rad, { w, alpha, passes: 1, jitter: 0.8 })
    }
    c.restore()
    return this
  }

  text(s: string, x: number, y: number, o: { size: number; font?: 'sign' | 'hand'; color?: string; paint?: string; align?: CanvasTextAlign; maxWidth?: number; alpha?: number }) {
    const c = this.ctx
    const set = (px: number) => { c.font = o.font === 'hand' ? `${px}px 'Patrick Hand'` : `900 ${px}px 'Londrina Solid'` }
    set(o.size)
    if (o.maxWidth) { const m = c.measureText(s).width; if (m > o.maxWidth) set((o.size * o.maxWidth) / m) }
    c.textAlign = o.align ?? 'center'; c.textBaseline = 'middle'
    c.globalAlpha = o.alpha ?? 0.9
    c.fillStyle = this.painted && o.paint ? o.paint : o.color ?? INK
    c.fillText(s, x, y)
    c.globalAlpha = 1
    return this
  }

  /** Comic outline lettering with a solid drop side. */
  block(s: string, x: number, y: number, size: number, paint: string, depth = size * 0.06, maxWidth?: number) {
    const c = this.ctx
    const set = () => { c.font = `900 ${size}px 'Londrina Solid'` }
    set()
    if (maxWidth) { const m = c.measureText(s).width; if (m > maxWidth) { depth *= maxWidth / m; size *= maxWidth / m; set() } }
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.strokeStyle = INK; c.fillStyle = INK
    c.lineWidth = size * 0.045
    for (let d = depth; d > 0; d -= 1) c.strokeText(s, x + d, y + d)
    c.strokeText(s, x, y)
    c.fillStyle = this.painted ? paint : PAPER
    c.fillText(s, x, y)
    c.lineWidth = Math.max(1.2, size * 0.012); c.globalAlpha = 0.6
    c.strokeText(s, x + this.rand(-2, 2), y + this.rand(-2, 2))
    c.globalAlpha = 1
    return this
  }

  /** An svg path (24×24) centred at x,y. */
  icon(path: string, x: number, y: number, size: number, color: string, sketchAlpha = 0.6) {
    const c = this.ctx
    c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24)
    const p = new Path2D(path)
    if (this.painted) { c.fillStyle = color; c.fill(p) } else {
      c.globalAlpha = sketchAlpha; c.strokeStyle = INK; c.lineWidth = 0.55; c.stroke(p)
      c.globalAlpha = sketchAlpha * 0.22; c.fillStyle = INK; c.fill(p)
    }
    c.restore()
    return this
  }

  /** Real colours when painted, an edge-traced drawing when not. */
  image(img: CanvasImageSource | undefined, x: number, y: number, w: number, h: number) {
    if (!img) return this
    const c = this.ctx
    if (this.painted) { c.drawImage(img, x, y, w, h); return this }
    const W = Math.round(w), H = Math.round(h)
    const t = document.createElement('canvas'); t.width = W; t.height = H
    const g = t.getContext('2d', { willReadFrequently: true })!
    g.drawImage(img, 0, 0, W, H)
    const d = g.getImageData(0, 0, W, H), src = d.data
    const L = new Float32Array(W * H)
    for (let i = 0; i < W * H; i++) L[i] = (src[i * 4] * 0.3 + src[i * 4 + 1] * 0.59 + src[i * 4 + 2] * 0.11) / 255
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const i = yy * W + xx
      const gx = L[i + (xx < W - 1 ? 1 : 0)] - L[i - (xx > 0 ? 1 : 0)], gy = L[i + (yy < H - 1 ? W : 0)] - L[i - (yy > 0 ? W : 0)]
      const edge = Math.min(1, Math.hypot(gx, gy) * 3)
      const shade = L[i] < 0.45 && (xx + yy) % 5 === 0 ? 0.16 : 0
      const v = Math.max(0.1, 1 - edge * 0.75 - shade - (1 - L[i]) * 0.1)
      src[i * 4] = 45 + v * 203; src[i * 4 + 1] = 42 + v * 203; src[i * 4 + 2] = 39 + v * 194; src[i * 4 + 3] = 255
    }
    g.putImageData(d, 0, 0)
    c.drawImage(t, x, y, w, h)
    return this
  }
}
