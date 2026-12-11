import * as THREE from 'three'
import { Pen, type Mode } from '../art/pen'

export type Draw = (p: Pen) => void
export interface ArtTextures {
  sketch: THREE.Texture
  paint: THREE.Texture
  /** 64×64 coverage map, so transparent corners do not catch the pointer. */
  solid: Uint8Array
}

const cache = new Map<string, ArtTextures>()

const hash = (s: string) => {
  let h = 7
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function setup<T extends THREE.Texture>(t: T, repeat = false) {
  t.colorSpace = THREE.NoColorSpace
  t.premultiplyAlpha = true
  t.anisotropy = 8
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.needsUpdate = true
  return t
}

function render(draw: Draw, mode: Mode, w: number, h: number, seed: number, repeat: boolean, res: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * res); canvas.height = Math.round(h * res)
  const ctx = canvas.getContext('2d')!
  ctx.scale(res, res)
  draw(new Pen(ctx, mode, w, h, seed))
  return setup(new THREE.CanvasTexture(canvas), repeat)
}

const GRID = 64
function coverage(src: CanvasImageSource) {
  const c = document.createElement('canvas')
  c.width = c.height = GRID
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(src, 0, 0, GRID, GRID)
  const d = g.getImageData(0, 0, GRID, GRID).data
  return Uint8Array.from({ length: GRID * GRID }, (_, i) => d[i * 4 + 3])
}
export const isSolid = (t: ArtTextures, u: number, v: number) => {
  const x = Math.min(GRID - 1, Math.floor(u * GRID)), y = Math.min(GRID - 1, Math.floor((1 - v) * GRID))
  return t.solid[y * GRID + x] > 50
}

export function art(key: string, draw: Draw, w: number, h: number, repeat = false, res = 1): ArtTextures {
  let a = cache.get(key)
  if (!a) {
    const seed = hash(key)
    const sketch = render(draw, 'sketch', w, h, seed, repeat, res)
    a = { sketch, paint: render(draw, 'paint', w, h, seed, repeat, res), solid: coverage(sketch.image as HTMLCanvasElement) }
    cache.set(key, a)
  }
  return a
}

/* Images that drawings depend on are loaded up front so drawing stays synchronous. */
const images = new Map<string, HTMLImageElement>()
export const getImage = (src: string) => images.get(src)
export const loadImage = (src: string) => images.has(src) ? Promise.resolve() : new Promise<void>((res) => {
  const i = new Image()
  i.onload = () => { images.set(src, i); res() }
  i.onerror = () => res()
  i.src = src
})

export function avatarTextures(): ArtTextures {
  let a = cache.get('avatar')
  if (!a) {
    const make = (src: string) => setup(new THREE.Texture(getImage(src)))
    a = { sketch: make('/avatar/ink.webp'), paint: make('/avatar/paint.webp'), solid: coverage(getImage('/avatar/ink.webp')!) }
    cache.set('avatar', a)
  }
  return a
}
