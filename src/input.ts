import { blocked } from './store'

/**
 * Wheel, drag and arrow keys all add to the same two numbers.
 * The active scene drains them every frame with `drain()`.
 */
const acc = { x: 0, y: 0 }
const held = new Set<string>()
export const pointer = { x: 0, y: 0, dragging: false, moved: 0 }

const FORWARD = ['ArrowUp', 'w', 'W', 'PageUp']
const BACK = ['ArrowDown', 's', 'S', 'PageDown']
const LEFT = ['ArrowLeft', 'a', 'A']
const RIGHT = ['ArrowRight', 'd', 'D']

export function attachInput(el: HTMLElement) {
  let last = { x: 0, y: 0 }
  const wheel = (e: WheelEvent) => {
    e.preventDefault()
    if (blocked()) return
    const unit = e.deltaMode === 1 ? 30 : 1
    acc.y += Math.max(-160, Math.min(160, e.deltaY * unit))
    acc.x += Math.max(-160, Math.min(160, e.deltaX * unit))
  }
  const down = (e: PointerEvent) => { pointer.dragging = true; pointer.moved = 0; last = { x: e.clientX, y: e.clientY } }
  const move = (e: PointerEvent) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1
    pointer.y = 1 - (e.clientY / innerHeight) * 2
    if (!pointer.dragging) return
    const dx = e.clientX - last.x, dy = e.clientY - last.y
    last = { x: e.clientX, y: e.clientY }
    pointer.moved += Math.abs(dx) + Math.abs(dy)
    if (blocked()) return
    acc.x -= dx * 2.4; acc.y -= dy * 2.4
  }
  const up = () => { pointer.dragging = false }
  const key = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement
    if (t.closest?.('input, textarea, [role=dialog]')) return
    held.add(e.key)
  }
  const keyup = (e: KeyboardEvent) => held.delete(e.key)
  const blur = () => { held.clear(); pointer.dragging = false }

  el.addEventListener('wheel', wheel, { passive: false })
  el.addEventListener('pointerdown', down)
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  addEventListener('keydown', key); addEventListener('keyup', keyup); addEventListener('blur', blur)
  return () => {
    el.removeEventListener('wheel', wheel); el.removeEventListener('pointerdown', down)
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
    removeEventListener('keydown', key); removeEventListener('keyup', keyup); removeEventListener('blur', blur)
  }
}

export function drain(dt: number) {
  if (blocked()) { acc.x = acc.y = 0; return { x: 0, y: 0 } }
  const any = (k: string[]) => (k.some((i) => held.has(i)) ? 1 : 0)
  const out = {
    x: acc.x + (any(RIGHT) - any(LEFT)) * 900 * dt,
    y: acc.y + (any(FORWARD) - any(BACK)) * 900 * dt,
  }
  acc.x = acc.y = 0
  return out
}
