import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { Art, PaintGroup } from '../gl/Art'
import { avatarTextures } from '../gl/textures'
import { hall as H } from '../assets'
import { blocked, coarse, reduced, useStore } from '../store'
import { drain, pointer } from '../input'
import { isRoom, trail, travel } from '../nav'
import { sfx } from '../audio'
import type { RoomId } from '../data/content'
import { Bob, clamp, damp, mod, setFog, setLens, useAspect } from './common'

/** Half width, height, and the length after which the corridor repeats. */
const W = 3.1, HH = 4.3, LEN = 64
const FLOOR_LEN = 104, MID = -(FLOOR_LEN / 2) + 4
const END = LEN - 1.5

const DOORS: { id: RoomId; d: number; side: -1 | 1 }[] = [
  { id: 'projects', d: 19, side: -1 }, { id: 'achievements', d: 29, side: 1 },
  { id: 'about', d: 40, side: -1 }, { id: 'contact', d: 51, side: 1 },
]

/** Remembered between visits. */
const memory = { t: 0 }

export function Hall() {
  const cam = useRef({ t: 0, goal: 0, yaw: 0, x: 0, y: 1.82, z: 0, lead: 0, busy: false })
  const hinges = useRef<Partial<Record<RoomId, THREE.Group>>>({})
  const look = useRef(new THREE.Vector2())
  const stepped = useRef(0)

  useEffect(() => {
    setFog(9, 34)
    const c = cam.current
    const from = isRoom(trail.from) ? DOORS.find((d) => d.id === trail.from) : undefined
    if (!from) {
      c.t = c.goal = trail.from === 'exterior' ? 0 : memory.t
      if (reduced) return
      c.lead = -2.6
      const t = gsap.to(c, { lead: 0, duration: 2.2, ease: 'power3.out' })
      return () => { t.kill() }
    }
    // Step back out of the room you just left.
    c.t = c.goal = from.d - 2.6
    if (reduced) return
    const hinge = hinges.current[from.id]!
    c.busy = true
    Object.assign(c, { x: from.side * (W - 1.5), z: -from.d, yaw: (-from.side * Math.PI) / 2 })
    hinge.rotation.y = -2
    const t = gsap.timeline({ onComplete: () => { c.busy = false } })
      .to(c, { x: 0, duration: 1.1, ease: 'power2.out' }, 0.1)
      .to(hinge.rotation, { y: 0, duration: 0.9, ease: 'power2.inOut' }, 0.5)
      .to(c, { yaw: 0, z: -(from.d - 2.6), duration: 1.3, ease: 'power2.inOut' }, 0.9)
    return () => { t.kill() }
  }, [])

  const enter = (door: (typeof DOORS)[number]) => {
    const c = cam.current
    if (c.busy || blocked()) return
    memory.t = c.t
    useStore.getState().set({ traveling: true })
    if (reduced) { void travel(door.id, 'white'); return }
    c.busy = true
    c.z = -c.t
    const hinge = hinges.current[door.id]!
    gsap.timeline()
      .to(c, { yaw: (-door.side * Math.PI) / 2, z: -door.d, x: -door.side * 0.6, duration: 1.15, ease: 'power2.inOut' }, 0)
      .call(sfx.door, [], 0.45)
      .to(hinge.rotation, { y: -2, duration: 0.95, ease: 'power2.inOut' }, 0.5)
      .to(c, { x: door.side * (W - 0.45), duration: 1, ease: 'power2.in' }, 1.25)
      .call(() => { sfx.whoosh(); void travel(door.id, 'white') }, [], 1.9)
  }

  useFrame(({ camera, clock }, dt) => {
    setLens(camera, 52, 0.55)
    const c = cam.current
    const tall = (camera as THREE.PerspectiveCamera).aspect < 1
    const free = !c.busy && !reduced && !coarse ? 1 : 0
    look.current.x = damp(look.current.x, pointer.x * free, 3, dt); look.current.y = damp(look.current.y, pointer.y * free, 3, dt)

    if (!c.busy) {
      // Wheel down walks forward; dragging up does the same on a phone.
      c.goal += clamp(drain(dt).y * 0.0062, -1.6, 1.6)
      c.t = reduced ? c.goal : damp(c.t, c.goal, 4, dt)
      // The far doorway opens onto the start of the same corridor, so this jump is invisible.
      if (c.t >= LEN) { c.t -= LEN; c.goal -= LEN } else if (c.t < 0) { c.t += LEN; c.goal += LEN }
      memory.t = c.t
      let turn = 0
      for (const d of DOORS) turn -= d.side * Math.exp(-(((d.d - c.t - 4) / 2.2) ** 2)) * (tall ? 0.62 : 0.36)
      c.yaw = damp(c.yaw, turn, 4, dt); c.x = damp(c.x, 0, 4, dt); c.z = -c.t
      const s = Math.floor(c.t / 1.7)
      if (s !== stepped.current) { stepped.current = s; sfx.step() }
    }
    const walk = Math.abs(c.goal - c.t)
    const bob = reduced || c.busy ? 0 : Math.sin(c.t * 3.7) * Math.min(0.045, walk * 0.03) + Math.sin(clock.elapsedTime * 0.9) * 0.008
    camera.position.set(c.x + look.current.x * 0.25, c.y + bob + look.current.y * 0.1, c.z - c.lead)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(look.current.y * 0.03, c.yaw - look.current.x * 0.07, 0)
  })

  return (
    <group>
      <Art {...H.floor} size={[W * 2, FLOOR_LEN]} repeat={[1, FLOOR_LEN / 8]} position={[0, 0, MID]} rotation={[-Math.PI / 2, 0, 0]} reveal="spot" spot={1} opaque />
      <Art {...H.ceiling} size={[W * 2, FLOOR_LEN]} repeat={[1, FLOOR_LEN / 8]} position={[0, HH, MID]} rotation={[Math.PI / 2, 0, 0]} reveal="none" opaque />
      {[-1, 1].map((s) => (
        <Art key={s} {...H.wall} size={[FLOOR_LEN, HH]} repeat={[FLOOR_LEN / 8, 1]} position={[s * W, HH / 2, MID]} rotation={[0, (-s * Math.PI) / 2, 0]} reveal="spot" spot={0.9} opaque />
      ))}
      {[4, 12, 20, 28, 36, 44, 52, 60, 68, 76, 84].map((d) => (
        <Art key={d} {...H.lamp} size={[1.9, 0.6]} position={[0, HH - 0.02, -d]} rotation={[Math.PI / 2, 0, 0]} />
      ))}

      {DOORS.map((d) => <Door key={d.id} {...d} hinge={(g) => { if (g) hinges.current[d.id] = g }} onTap={() => enter(d)} />)}

      {/* The opening is drawn twice: once here, once past the end door, to close the loop. */}
      <Opening z={0} /><Opening z={-LEN} />

      <OnWall side={-1} d={26}><Art {...H.ship} size={[1.6, 1.25]} position={[0, 2.2, 0]} /></OnWall>
      <OnWall side={1} d={21}><Art {...H.certificate} size={[1.5, 1.17]} position={[0, 2.15, 0]} /></OnWall>
      <OnWall side={1} d={37}><Art {...H.eat} size={[1.3, 1.65]} position={[0, 2.2, 0]} /></OnWall>
      <OnWall side={-1} d={47}><Art {...H.coffee} size={[2, 0.87]} position={[0, 2.3, 0]} /></OnWall>
      <Art {...H.table} size={[2.5, 1.68]} position={[-W + 0.75, 0.8, -32]} rotation={[0, Math.PI / 2.6, 0]} double />
      <Art {...H.plant} size={[1.5, 3]} position={[W - 0.95, 1.46, -45.5]} rotation={[0, -0.35, 0]} />
      <Art {...H.plant} size={[1.2, 2.4]} position={[-W + 0.85, 1.16, -56.5]} rotation={[0, 0.35, 0]} />

      <EndWall />
    </group>
  )
}

const OnWall = ({ side, d, children }: { side: -1 | 1; d: number; children: React.ReactNode }) => (
  <group position={[side * (W - 0.03), 0, -d]} rotation={[0, (-side * Math.PI) / 2, 0]}>{children}</group>
)

function Door({ id, d, side, hinge, onTap }: (typeof DOORS)[number] & { hinge: (g: THREE.Group | null) => void; onTap: () => void }) {
  const a = H.doors[id]
  return (
    <OnWall side={side} d={d}>
      <Art {...a.beyond} size={[1.5, 2.9]} position={[0, 1.46, 0]} reveal="none" />
      <PaintGroup onTap={onTap}>
        <Art {...H.doorFrame} size={[1.86, 3.07]} position={[0, 1.54, 0.03]} />
        <group ref={hinge} position={[-0.74, 1.46, 0.06]}><Art {...a.door} size={[1.48, 2.87]} position={[0.74, 0, 0]} double /></group>
        <Art {...a.sign} size={[1.95, 0.758]} position={[0, 3.45, 0.06]} />
      </PaintGroup>
      <Art {...H.arrowL} size={[0.62, 0.38]} position={[-1.45, 2.3, 0.02]} /><Art {...H.arrowR} size={[0.62, 0.38]} position={[1.45, 2.3, 0.02]} />
    </OnWall>
  )
}

function Opening({ z }: { z: number }) {
  // Tight letters, and a gap narrower than a full letter between the words.
  let x = 0
  const at = H.letters.map(({ ch }) => { const here = x; x += ch === ' ' ? 0.3 : 0.6; return here })
  const mid = at[at.length - 1] / 2
  const fit = Math.min(1, 0.42 + useAspect() * 0.6)
  return (
    <group position={[0, 0, z]}>
      <Art {...H.sparkles} size={[5.6, 3.2]} position={[0, 2.25, -7.3]} near />
      <Bob amp={0.012} sway={0.006} speed={0.9} position={[0, 0, -6.95]}>
        <Art id="avatar" textures={avatarTextures} size={[1.62, 2.985]} position={[0.05, 1.72, 0]} near />
      </Bob>
      {H.letters.map(({ asset }, i) => asset && (
        <Bob key={i} amp={0.03} sway={0.03} speed={1.1} phase={i * 0.8} position={[(at[i] - mid) * fit, 0.98, -6.5 + i * 0.006]}>
          <Art {...asset} size={[0.84 * fit, 1.064 * fit]} near />
        </Bob>
      ))}
      <Art {...H.role} size={[3.5, 0.4375]} position={[0, 0.3, -6.3]} near />
      <OnWall side={1} d={11.5}><Art {...H.portrait} size={[1.35, 1.72]} position={[0, 2.15, 0]} /></OnWall>
      <OnWall side={-1} d={12.5}><Art {...H.eat} size={[1.2, 1.53]} position={[0, 2.15, 0]} /></OnWall>
    </group>
  )
}

/** A wall with a doorway cut out of it, leading back to the beginning. */
function EndWall() {
  const gap = 1.35, top = 2.95, side = W - gap
  return (
    <group position={[0, 0, -END]}>
      {[-1, 1].map((s) => <Art key={s} {...H.ceiling} size={[side, HH]} position={[s * (gap + side / 2), HH / 2, 0]} repeat={[0.5, 1]} reveal="none" opaque />)}
      <Art {...H.ceiling} size={[gap * 2, HH - top]} position={[0, (top + HH) / 2, 0]} repeat={[0.8, 0.4]} reveal="none" opaque />
      <Art {...H.doorFrame} size={[gap * 2 + 0.34, top + 0.2]} position={[0, (top + 0.14) / 2, 0.03]} near />
      <Art {...H.code} size={[2.2, 1.1]} position={[0, 3.62, 0.04]} near />
      <Art {...H.idea} size={[1.35, 2.11]} position={[-2.3, 2.1, 0.04]} near />
      <Art {...H.coffee} size={[1.3, 0.565]} position={[2.25, 2.3, 0.04]} near />
    </group>
  )
}

export const hallProgress = () => mod(memory.t, LEN) / LEN
