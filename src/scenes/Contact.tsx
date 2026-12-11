import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Art } from '../gl/Art'
import { roomArt, shared } from '../assets'
import { links, profile } from '../data/content'
import { coarse, reduced, useStore } from '../store'
import { drain, pointer } from '../input'
import { Bob, Cloud, Sky, clamp, damp, setFog, setLens, useAspect } from './common'

const A = roomArt.contact
type Post = keyof typeof A.posts

const open = (url: string) => window.open(url, '_blank', 'noopener')
const hello = () => useStore.getState().complete('sailor')

/** Wide layout, then the one for phones. */
const POSTS: { id: Post; at: [number, number]; tall: [number, number]; go: () => void }[] = [
  { id: 'github', at: [-3.2, -5.6], tall: [0.8, -4.4], go: () => open(links.github) },
  { id: 'linkedin', at: [-1.7, -8.2], tall: [-1.2, -8], go: () => open(links.linkedin) },
  { id: 'message', at: [0.55, -5.2], tall: [-0.8, -4.2], go: () => useStore.getState().set({ message: true }) },
  { id: 'resume', at: [3.3, -8.6], tall: [1.2, -7.8], go: () => open(profile.resume) },
  { id: 'instagram', at: [4.5, -6.3], tall: [-1.6, -13], go: () => open(links.instagram) },
  { id: 'x', at: [-6.8, -8.8], tall: [1.7, -13.2], go: () => open(links.x) },
]

export function Contact() {
  const sea = useRef<THREE.ShaderMaterial>(null), boat = useRef<THREE.Group>(null), sun = useRef<THREE.Group>(null)
  const st = useRef({ at: 0, goal: 0 })
  const aspect = useAspect(), tall = aspect < 1
  const squeeze = tall ? 1 : Math.min(1, aspect / 1.7)
  useEffect(() => setFog(16, 60), [])

  useFrame(({ camera, clock }, dt) => {
    setLens(camera, 50, 0.45)
    const t = clock.elapsedTime, free = coarse || reduced ? 0 : 1, s = st.current
    s.goal = clamp(s.goal + drain(dt).y * 0.003, 0, 2.2); s.at = damp(s.at, s.goal, 4, dt)
    camera.position.set(damp(camera.position.x, pointer.x * 0.4 * free, 3, dt), tall ? 3.9 : 1.75, (tall ? 1.6 : 2.4) - s.at)
    camera.rotation.set((tall ? -0.22 : -0.03) + pointer.y * 0.02 * free, -pointer.x * 0.04 * free, 0)
    if (reduced) return
    if (sea.current) sea.current.uniforms.uScroll.value.set(Math.sin(t * 0.12) * 0.06, t * 0.012)
    if (boat.current) { boat.current.position.x = 6.5 + Math.sin(t * 0.07) * 3.4; boat.current.rotation.z = Math.sin(t * 0.8) * 0.05 }
    if (sun.current) sun.current.rotation.z = Math.sin(t * 0.3) * 0.15
  })

  return (
    <group>
      <Sky distance={58} />
      <group ref={sun} position={[9, 8.4, -30]}><Art {...A.sun} size={[4.6, 4.6]} fog={false} /></group>
      {[[-13, 6.4, -24, 6], [-5, 8, -26, 5], [1.5, 6.6, -22, 5.4], [5, 8.6, -28, 4], [14, 6, -25, 6], [-18, 9, -30, 6], [20, 9.2, -30, 6], [-1.5, 5, -32, 4]].map(([x, y, z, w], i) => <Cloud key={i} i={i} at={[x, y, z]} w={w} drift={0.5} />)}
      {[[-6, 5.2, -18], [-5.2, 5.6, -19], [3.5, 5, -17]].map(([x, y, z], i) => <Bob key={i} amp={0.3} phase={i} position={[x, y, z]}><Art {...shared.bird} size={[0.8, 0.4]} /></Bob>)}

      <Art {...A.sea} size={[120, 56]} repeat={[17, 8]} position={[0, -0.55, -24]} rotation={[-Math.PI / 2, 0, 0]} reveal="spot" spot={2.6} opaque materialRef={(m) => { sea.current = m }} />
      <Art {...A.pier} size={[tall ? 1.7 : 2.6, 5]} repeat={[1, 0.75]} position={[0, 0.12, 0.1]} rotation={[-Math.PI / 2, 0, 0]} opaque />
      {[-1, 1].map((s) => <mesh key={s} position={[s * (tall ? 0.72 : 1.15), -0.2, -2.2]}><cylinderGeometry args={[0.09, 0.09, 1.1, 10]} /><meshBasicMaterial color="#4a443c" toneMapped={false} /></mesh>)}

      <Art {...A.lighthouse} size={[4.2, 6.3]} position={[tall ? -4.6 : -5.5, 2.2, -19]} />
      <group ref={boat} position={[6.5, 0.2, -17]}><Art {...A.boat} size={[3, 1.58]} /></group>

      {POSTS.map((p, i) => {
        const [x, z] = tall ? p.tall : p.at
        return <Bob key={p.id} amp={0.06} phase={i * 1.4} sway={0.03} position={[x * squeeze, 0.42, z]}><Art {...A.posts[p.id]} size={tall ? [-z * 0.07 + 1.1, (-z * 0.07 + 1.1) * 0.808] : [2.05, 1.656]} onTap={() => { hello(); p.go() }} /></Bob>
      })}
    </group>
  )
}
