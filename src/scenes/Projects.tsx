import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Art } from '../gl/Art'
import { roomArt } from '../assets'
import { projects } from '../data/content'
import { coarse, reduced, useStore } from '../store'
import { drain, pointer } from '../input'
import { Cloud, Sky, clamp, damp, focusPose, setFog, setLens, wrap } from './common'

const A = roomArt.projects
const GAP = 2.75, TOTAL = projects.length * GAP
const lineY = (x: number) => 3.72 + x * x * 0.013 + Math.sin(x * 1.142) * 0.03
const lineZ = (x: number) => x * x * 0.022

const inkLine = new THREE.MeshBasicMaterial({ color: '#2d2a27', toneMapped: false })

export function Projects() {
  const card = useStore((s) => s.card)
  const posters = useRef<(THREE.Group | null)[]>([])
  const s = useRef({ at: 0, goal: 0, v: 0, focus: -1 })
  const pose = useRef(new THREE.Vector3()), target = useRef(new THREE.Vector3())
  const sky = useRef<THREE.ShaderMaterial>(null), wallMat = useRef<THREE.ShaderMaterial>(null)
  const cord = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => { const x = -19 + (i / 59) * 38; return new THREE.Vector3(x, lineY(x), lineZ(x)) })), 160, 0.014, 5), [])
  useEffect(() => { setFog(40, 80); return () => cord.dispose() }, [])

  const inspect = (i: number) => {
    const st = s.current
    st.focus = i
    st.goal += wrap(i * GAP - st.goal, TOTAL)
    useStore.getState().set({ card: projects[i] })
    useStore.getState().complete('critic')
  }

  useFrame(({ camera, clock }, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    setLens(cam, 46, 0.5)
    const st = s.current, t = clock.elapsedTime
    if (!useStore.getState().card) st.focus = -1
    const d = drain(dt)
    const swipe = pointer.dragging ? d.x : d.x + d.y
    st.goal += clamp(swipe * 0.0075, -1.8, 1.8)
    const before = st.at
    st.at = reduced ? st.goal : damp(st.at, st.goal, 4.5, dt)
    st.v = damp(st.v, (st.at - before) / Math.max(dt, 0.004), 6, dt)

    posters.current.forEach((g, i) => {
      if (!g) return
      const x = wrap(i * GAP - st.at, TOTAL), focused = st.focus === i
      g.position.set(x, lineY(x), lineZ(x) + 0.03)
      const breeze = reduced || focused ? 0 : Math.sin(t * 1.1 + i * 1.9) * 0.018
      g.rotation.z = damp(g.rotation.z, focused ? 0 : breeze + clamp(st.v * 0.02, -0.2, 0.2), 6, dt)
      g.rotation.y = damp(g.rotation.y, focused ? 0 : -x * 0.035, 6, dt)
    })
    if (sky.current) sky.current.uniforms.uScroll.value.x = st.at * 0.0035
    if (wallMat.current) wallMat.current.uniforms.uScroll.value.x = st.at * 0.052

    const f = st.focus >= 0 ? posters.current[st.focus] : null
    if (f) focusPose(cam, target.current.set(f.position.x, f.position.y - 1.12, f.position.z), 2.15, 2.27, pose.current)
    else { const free = coarse || reduced ? 0 : 1; pose.current.set(pointer.x * 0.35 * free, 2.28 + pointer.y * 0.15 * free, cam.aspect < 1 ? 7.4 : 8.2) }
    const k = reduced ? 100 : 3.2
    cam.position.set(damp(cam.position.x, pose.current.x, k, dt), damp(cam.position.y, pose.current.y, k, dt), damp(cam.position.z, pose.current.z, k, dt))
    cam.rotation.set(0, 0, 0)
  })

  return (
    <group>
      <Sky />
      {[[-9, 6.6, -9, 4], [-3, 7.2, -11, 3.4], [3.4, 6.3, -8, 3], [9.5, 7, -10, 4.6], [-14, 6.2, -12, 4], [15, 6.4, -12, 4.4], [0.4, 5.7, -13, 2.6], [6.4, 5.4, -14, 2.8]].map(([x, y, z, w], i) => <Cloud key={i} i={i} at={[x, y, z]} w={w} drift={0.3} />)}
      <Art {...A.skyline} size={[56, 5.6]} repeat={[2.5, 1]} position={[0, 1.6, -11]} reveal="spot" spot={2.2} fog={false} materialRef={(m) => { sky.current = m }} />
      <Art {...A.parapet} size={[40, 5.2]} repeat={[2.6, 1]} position={[0, -1.55, -1.6]} reveal="spot" spot={1.1} fog={false} materialRef={(m) => { wallMat.current = m }} />
      <mesh geometry={cord} material={inkLine} raycast={() => null} />
      {projects.map((p, i) => (
        <group key={p.id} ref={(g) => { posters.current[i] = g }}>
          <Art {...A.posters[i]} size={[2.15, 2.2675]} position={[0, -1.16, 0]} onTap={() => inspect(i)} lit={card === p} fog={false} />
          {[-0.72, 0.72].map((x) => <Art key={x} {...A.peg} size={[0.1, 0.305]} position={[x, 0.01, 0.03]} fog={false} />)}
        </group>
      ))}
    </group>
  )
}
