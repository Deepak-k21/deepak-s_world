import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { prepare } from '../assets'
import { isRoom } from '../nav'
import { reduced, useStore, type SceneId } from '../store'

/** x positions (percent) of the rip, evenly spaced top to bottom. */
const EDGE = [51, 48.6, 52.4, 49.8, 53.6, 50.2, 47.2, 50.8, 48.4, 52.8, 49.4, 51.6]
const pts = EDGE.map((x, i) => [x, (i / (EDGE.length - 1)) * 100] as const)
const css = pts.map(([x, y]) => `${x}% ${y}%`)
const leftClip = `polygon(0 0, ${css.join(',')}, 0 100%)`
const rightClip = `polygon(100% 0, ${css.join(',')}, 100% 100%)`
const line = pts.map((p) => p.join(',')).join(' ')

const Rip = () => (
  <svg className="rip" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
    <polyline points={line} className="rip-white" /><polyline points={line} className="rip-ink" />
  </svg>
)

export function Tear() {
  const [pct, setPct] = useState(0)
  const badge = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let gone = false
    void (async () => {
      const h = location.hash.slice(1)
      const first: SceneId = h === 'hall' || isRoom(h) ? h : 'exterior'
      await prepare(first, (f) => setPct(Math.round(f * 100)))
      if (gone) return
      useStore.getState().set({ scene: first, staged: true })
      await new Promise((r) => setTimeout(r, 700))
      if (gone) return
      useStore.getState().set({ ready: true })
      if (reduced) gsap.to('#tear', { autoAlpha: 0, duration: 0.3 })
      else gsap.timeline({ onComplete: () => { gsap.set('#tear', { visibility: 'hidden' }) } })
        .to(badge.current, { scale: 0.6, autoAlpha: 0, duration: 0.3, ease: 'back.in(2)' }, 0)
        .to('#tear-l', { xPercent: -112, rotate: -7, duration: 1.15, ease: 'power3.in' }, 0.15)
        .to('#tear-r', { xPercent: 112, rotate: 7, duration: 1.15, ease: 'power3.in' }, 0.15)
      // Draw the hallway while the visitor is still outside.
      if (first === 'exterior') setTimeout(() => void prepare('hall'), 1800)
    })()
    return () => { gone = true }
  }, [])

  return (
    <>
      <div id="veil" aria-hidden />
      <div id="tear">
        <div id="tear-l" className="half" style={{ '--clip': leftClip } as React.CSSProperties}><i /><Rip /></div>
        <div id="tear-r" className="half" style={{ '--clip': rightClip } as React.CSSProperties}><i /><Rip /></div>
        <div ref={badge} className="loading" role="status" aria-label={`Loading, ${pct}%`}>
          <svg viewBox="0 0 120 120" aria-hidden><path d="M60 10c30-3 52 20 50 50s-24 52-52 50S9 84 11 56 34 8 66 13" /><path d="M56 15c27-2 49 18 48 46S82 106 57 105 14 82 16 57 38 12 60 14" /></svg>
          <b>{pct}%</b><span>sharpening pencils</span>
        </div>
      </div>
    </>
  )
}
