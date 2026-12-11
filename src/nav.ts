import gsap from 'gsap'
import { prepare } from './assets'
import { sfx } from './audio'
import { resetCursor } from './gl/Art'
import { reduced, useStore, type SceneId } from './store'
import { rooms, type RoomId } from './data/content'

const frames = (n: number) => new Promise<void>((res) => {
  const t = setTimeout(res, n * 60)
  const step = () => (n-- <= 0 ? (clearTimeout(t), res()) : requestAnimationFrame(step))
  step()
})

export const isRoom = (s: string): s is RoomId => rooms.some((r) => r.id === s)

/** Which door the visitor last used, so the hall can put them back in front of it. */
export const trail: { from: SceneId } = { from: 'exterior' }

/**
 * 'white' dissolves through light, for walking through a door.
 * 'tear' closes two halves of paper and rips them apart, for jumps from the menu.
 */
export async function travel(to: SceneId, kind: 'white' | 'tear' = 'tear') {
  const s = useStore.getState()
  if (s.scene === to) { s.set({ traveling: false, menu: false }); return }
  s.set({ traveling: true, card: null, message: false, menu: false })
  const veil = '#veil', L = '#tear-l', R = '#tear-r'
  const tear = kind === 'tear' && !reduced
  if (tear) {
    sfx.whoosh()
    gsap.set('#tear', { visibility: 'visible' })
    await gsap.timeline().fromTo(L, { xPercent: -110, rotate: -4 }, { xPercent: 0, rotate: 0, duration: 0.65, ease: 'power3.inOut' }, 0)
      .fromTo(R, { xPercent: 110, rotate: 4 }, { xPercent: 0, rotate: 0, duration: 0.65, ease: 'power3.inOut' }, 0)
  } else await gsap.to(veil, { autoAlpha: 1, duration: 0.3, ease: 'none' })

  await prepare(to)
  trail.from = useStore.getState().scene
  resetCursor()
  useStore.getState().set({ scene: to })
  const hash = to === 'exterior' ? location.pathname : `#${to}`
  if (location.hash !== (to === 'exterior' ? '' : hash)) history.pushState(null, '', hash)
  await frames(4)

  useStore.getState().set({ traveling: false })
  if (tear) {
    sfx.tear()
    await gsap.timeline().to(L, { xPercent: -112, rotate: -7, duration: 0.95, ease: 'power3.in' }, 0).to(R, { xPercent: 112, rotate: 7, duration: 0.95, ease: 'power3.in' }, 0)
    gsap.set('#tear', { visibility: 'hidden' })
  } else await gsap.to(veil, { autoAlpha: 0, duration: 0.7, ease: 'power1.out' })
}

export function listenHash() {
  const go = () => {
    const h = location.hash.slice(1)
    const to: SceneId = h === 'hall' || isRoom(h) ? h : 'exterior'
    if (useStore.getState().ready && !useStore.getState().traveling) void travel(to)
  }
  addEventListener('popstate', go)
  return () => removeEventListener('popstate', go)
}
