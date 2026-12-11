import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Art } from '../gl/Art'
import { avatarTextures } from '../gl/textures'
import { roomArt, shared } from '../assets'
import { highlights, journey, profile, skills } from '../data/content'
import { coarse, reduced, useStore } from '../store'
import { drain, pointer } from '../input'
import { Bob, Cloud, Sky, clamp, damp, focusPose, setFog, setLens, useAspect } from './common'

const A = roomArt.about
/** Distances along the flight. */
const HI = -22, JO = -35, STEP = 7.5, SK = JO - STEP * journey.length - 8, BYE = SK - 19
const END = -BYE - 7.5

const SKY_CLOUDS = Array.from({ length: 46 }, (_, i) => {
  const r = (k: number) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v) }
  const side = i % 2 ? 1 : -1
  return { at: [side * (3.6 + r(1) * 8), (r(2) - 0.52) * 8, -2 - (i / 46) * (END + 14)] as [number, number, number], w: 1.8 + r(3) * 2.6 }
})

export function About() {
  const card = useStore((s) => s.card)
  const s = useRef({ at: 0, goal: 0, focus: -1 })
  const signs = useRef<(THREE.Group | null)[]>([])
  const plane = useRef<THREE.Group>(null)
  const pose = useRef(new THREE.Vector3()), v = useRef(new THREE.Vector3())
  const aspect = useAspect()
  const narrow = aspect < 1
  const n = narrow ? 0.78 : 1, cards = narrow ? 0.56 : 1
  useEffect(() => setFog(8.5, 20), [])

  const open = (i: number) => { s.current.focus = i; useStore.getState().set({ card: journey[i] }) }

  useFrame(({ camera, clock }, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    setLens(cam, 50, 0.6)
    const st = s.current, t = clock.elapsedTime
    if (!useStore.getState().card) st.focus = -1
    st.goal = clamp(st.goal + clamp(drain(dt).y * 0.0062, -1.6, 1.6), 0, END)
    st.at = reduced ? st.goal : damp(st.at, st.goal, 3.4, dt)
    if (st.at > END * 0.6) useStore.getState().complete('sky')

    const f = st.focus >= 0 ? signs.current[st.focus] : null
    const free = coarse || reduced ? 0 : 1
    if (f) { f.getWorldPosition(v.current); focusPose(cam, v.current, 3.1, 2.12, pose.current) }
    else pose.current.set(pointer.x * 0.7 * free, pointer.y * 0.4 * free, -st.at)
    const k = reduced ? 100 : f ? 3 : 6
    cam.position.set(damp(cam.position.x, pose.current.x, k, dt), damp(cam.position.y, pose.current.y, k, dt), damp(cam.position.z, pose.current.z, k, dt))
    cam.rotation.set(0, 0, reduced ? 0 : clamp(-pointer.x * 0.015 * free, -0.03, 0.03))

    if (plane.current) {
      // The paper plane leads the way and banks with the pointer.
      const speed = st.goal - st.at
      const px = (narrow ? 0.5 : 2.1) + pointer.x * 0.8 * free, py = -1.45 + pointer.y * 0.3 * free + (reduced ? 0 : Math.sin(t * 1.2) * 0.09)
      plane.current.visible = !f
      plane.current.position.set(damp(plane.current.position.x, cam.position.x + px, 3, dt), damp(plane.current.position.y, cam.position.y + py, 3, dt), cam.position.z - 4.6 - clamp(speed * 0.25, -0.6, 1))
      plane.current.rotation.z = damp(plane.current.rotation.z, (reduced ? 0 : Math.sin(t * 0.9) * 0.07) + clamp(speed * 0.06, -0.25, 0.25), 4, dt)
    }
  })

  return (
    <group>
      <Sky />
      {SKY_CLOUDS.map((c, i) => <Cloud key={i} i={i} at={c.at} w={c.w} />)}
      <group ref={plane} position={[1.5, -1.35, -4.6]}><Art {...A.plane} size={[1.35, 0.84]} fog={false} /></group>

      {/* Who */}
      <group position={[0, 0.2, -7]} scale={n}>
        <Art {...A.name} size={[4.4, 1.03]} position={[0, 2.35, -0.3]} near />
        <Art {...A.role} size={[3.2, 0.39]} position={[0, 1.72, -0.25]} near />
        <Bob amp={0.07} sway={0.012}>
          <Art id="avatar" textures={avatarTextures} size={[1.2, 2.21]} position={[0, 0.2, 0]} near />
          <Art {...shared.clouds[2]} size={[3.8, 2.14]} position={[0, -0.86, 0.15]} near />
        </Bob>
        <Art {...A.tag} size={[4.4, 0.367]} position={[0, -1.86, 0.2]} near />
      </group>

      {/* Highlights */}
      <group position={[0, 0.1, HI]} scale={cards}>
        <Art {...A.highlightsT} size={[4.2, 0.9]} position={[0, 2.15, -0.2]} near />
        {highlights.map((h, i) => (
          <Bob key={h.label} amp={0.1} phase={i * 1.6} sway={0.03} position={[(i - 1) * 2.35, 0.25 - Math.abs(i - 1) * 0.25, 0.1 * i]}>
            <Art {...A.stats[i]} size={[2, 2]} near /><Art {...shared.clouds[i]} size={[2.7, 1.52]} position={[0, -1.52, 0.1]} near />
          </Bob>
        ))}
      </group>

      {/* Journey */}
      <Art {...A.journeyT} size={[4 * n, 0.98 * n]} position={[0, 1.9 * n, JO + 2]} near />
      {journey.map((r, i) => (
        <group key={r.id} ref={(g) => { signs.current[i] = g }} position={[(i % 2 ? 1.75 : -1.75) * (narrow ? 0.42 : 1), 0.15 + (i % 3) * 0.12, JO - 2 - i * STEP]} scale={narrow ? 0.8 : 1}>
          <Bob amp={0.07} phase={i * 2} sway={0.015}>
            <Art {...A.signs[i]} size={[3.1, 2.117]} onTap={() => open(i)} lit={card === r} near /><Art {...shared.clouds[i]} size={[4, 2.25]} position={[0, -1.35, 0.12]} near />
          </Bob>
        </group>
      ))}

      {/* Skills */}
      <Art {...A.skillsT} size={[3.6 * n, 0.99 * n]} position={[0, 2.35 * n, SK - 4]} near />
      {skills.map((k, i) => {
        const col = (i % 4) - 1.5, row = Math.floor(i / 4)
        const x = narrow ? ((i % 3) - 1) * 1.25 : col * 2.35 + (row % 2 ? 0.8 : -0.5), z = SK - 1 - (narrow ? Math.floor(i / 3) * 3 : row * 4) - (i % 2) * 0.9
        return <Bob key={k.logo} amp={0.16} phase={i * 1.3} speed={0.8} sway={0.06} position={[x, -0.35 + ((i * 7) % 5) * 0.28, z]}><Art {...A.balloons[i]} size={[1.35, 2.16]} near /></Bob>
      })}

      {/* Sign off */}
      <group position={[0, 0, BYE]} scale={n}>
        <Art {...A.bye} size={[5, 0.417]} position={[0, 1.75, 0]} />
        <Art {...A.resume} size={[2.6, 2.1]} position={[0, 0.2, 0]} onTap={() => window.open(profile.resume, '_blank', 'noopener')} />
        <Art {...shared.clouds[1]} size={[4.4, 2.475]} position={[0, -1.35, 0.15]} />
      </group>
    </group>
  )
}
