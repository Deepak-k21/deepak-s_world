import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Art, PaintGroup } from '../gl/Art'
import { roomArt } from '../assets'
import { achievements } from '../data/content'
import { coarse, reduced, useStore } from '../store'
import { drain, pointer } from '../input'
import { Sky, clamp, damp, focusPose, setFog, setLens, useAspect, wrap } from './common'

const A = roomArt.achievements
const W = 2.3, H = 1.725, D = 1.5
const GAP = 2.35, TOTAL = achievements.length * GAP
const LANES = [-1.9, 1.75, -0.35, 2.5, -2.5, 0.6]

/** Boxes and loose paper drifting behind the TVs. */
const JUNK = Array.from({ length: 22 }, (_, i) => {
  const r = (k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v) }
  return { x: (r(1) - 0.5) * 17, y: (i / 22) * 20, z: -2.5 - r(2) * 8, s: 0.6 + r(3) * 0.75, box: i % 3 === 0, rot: [r(4) * 1.6 - 0.8, r(5) * 2 - 1, r(6) * 1.2 - 0.6] as const, speed: 0.45 + r(7) * 0.4, sheet: i % 5 }
})

export function Achievements() {
  const card = useStore((s) => s.card)
  const tvs = useRef<(THREE.Group | null)[]>([]), junk = useRef<(THREE.Group | null)[]>([])
  const s = useRef({ at: 0, goal: 0, focus: -1 })
  const pose = useRef(new THREE.Vector3())
  const aspect = useAspect()
  const spread = Math.min(1, 0.25 + aspect * 0.5)
  useEffect(() => setFog(8, 21, '#fffdf1'), [])

  const tune = (i: number) => {
    s.current.focus = i
    useStore.getState().set({ card: achievements[i] })
    useStore.getState().complete('channels')
  }

  useFrame(({ camera, clock }, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    setLens(cam, 46, 0.5)
    const st = s.current, t = clock.elapsedTime
    if (!useStore.getState().card) st.focus = -1
    const d = drain(dt)
    st.goal += clamp(d.y * 0.0055, -1.4, 1.4) + (st.focus < 0 && !reduced ? dt * 0.12 : 0)
    st.at = reduced ? st.goal : damp(st.at, st.goal, 4, dt)

    tvs.current.forEach((g, i) => {
      if (!g) return
      const on = st.focus === i
      g.position.set(LANES[i % 6] * spread, wrap(-i * GAP + st.at, TOTAL), ((i * 37) % 10) * 0.12)
      const a = reduced || on ? 0 : 1
      g.rotation.x = damp(g.rotation.x, a * (0.12 + Math.sin(t * 0.4 + i * 2) * 0.12), 4, dt)
      g.rotation.y = damp(g.rotation.y, a * ((i % 2 ? -0.42 : 0.42) + Math.sin(t * 0.33 + i) * 0.22), 4, dt)
      g.rotation.z = damp(g.rotation.z, a * Math.sin(t * 0.28 + i * 3) * 0.09, 4, dt)
    })
    junk.current.forEach((g, i) => {
      if (!g) return
      const j = JUNK[i]
      g.position.y = wrap(j.y + st.at * j.speed, 20)
      if (!reduced) g.rotation.set(j.rot[0] + t * 0.05 * (i % 2 ? 1 : -1), j.rot[1] + t * 0.07, j.rot[2])
    })

    const f = st.focus >= 0 ? tvs.current[st.focus] : null
    if (f) { pose.current.copy(f.position); pose.current.z += D / 2; focusPose(cam, pose.current.clone(), W, H, pose.current) }
    else { const free = coarse || reduced ? 0 : 1; pose.current.set(pointer.x * 0.5 * free, pointer.y * 0.3 * free, 8.4) }
    const k = reduced ? 100 : 3.2
    cam.position.set(damp(cam.position.x, pose.current.x, k, dt), damp(cam.position.y, pose.current.y, k, dt), damp(cam.position.z, pose.current.z, k, dt))
    cam.rotation.set(0, 0, 0)
  })

  return (
    <group>
      <Sky />
      {JUNK.map((j, i) => (
        <group key={i} ref={(g) => { junk.current[i] = g }} position={[j.x, j.y, j.z]} scale={j.s}>
          {j.box ? <Crate /> : <Art {...A.sheets[j.sheet]} size={[1, 1.25]} double />}
        </group>
      ))}
      {achievements.map((a, i) => (
        <group key={a.id} ref={(g) => { tvs.current[i] = g }}>
          <PaintGroup onTap={() => tune(i)} lit={card === a}>
            <Box front={<Art {...A.tvs[i]} size={[W, H]} opaque />} side={A.side} />
            <Art {...A.antenna} size={[1.1, 1.16]} position={[-0.2, H / 2 + 0.5, 0]} double />
            {[-0.8, 0.8].map((x) => <mesh key={x} position={[x, -H / 2 - 0.07, 0.3]} raycast={() => null}><boxGeometry args={[0.16, 0.16, 0.16]} /><meshBasicMaterial color="#3a3632" toneMapped={false} /></mesh>)}
          </PaintGroup>
        </group>
      ))}
    </group>
  )
}

function Box({ front, side }: { front: React.ReactNode; side: typeof A.side }) {
  return (
    <>
      <group position={[0, 0, D / 2]}>{front}</group>
      <Art {...side} size={[D, H]} position={[W / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} opaque />
      <Art {...side} size={[D, H]} position={[-W / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} opaque />
      <Art {...side} size={[W, D]} position={[0, H / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} opaque />
      <Art {...side} size={[W, D]} position={[0, -H / 2, 0]} rotation={[Math.PI / 2, 0, 0]} opaque />
    </>
  )
}

const FACES: [number, number, number, number, number][] = [[0, 0, 0.5, 0, 0], [0, 0, -0.5, 0, Math.PI], [0.5, 0, 0, 0, Math.PI / 2], [-0.5, 0, 0, 0, -Math.PI / 2], [0, 0.5, 0, -Math.PI / 2, 0], [0, -0.5, 0, Math.PI / 2, 0]]
const Crate = () => (
  <PaintGroup>
    {FACES.map(([x, y, z, rx, ry], i) => <Art key={i} {...A.crate} size={[1, 1]} position={[x, y, z]} rotation={[rx, ry, 0]} opaque />)}
  </PaintGroup>
)
