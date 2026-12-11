import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { reduced, useStore, type SceneId } from './store'
import { attachInput } from './input'
import { listenHash } from './nav'
import { world } from './gl/material'
import { Exterior } from './scenes/Exterior'
import { Hall } from './scenes/Hall'
import { Projects } from './scenes/Projects'
import { Achievements } from './scenes/Achievements'
import { About } from './scenes/About'
import { Contact } from './scenes/Contact'
import { Tear } from './ui/Tear'
import { Hud, Panels } from './ui/Hud'
import Simple from './ui/Simple'

const SCENES = { exterior: Exterior, hall: Hall, projects: Projects, achievements: Achievements, about: About, contact: Contact }

function Clock() {
  useFrame(({ clock }) => { world.uTime.value = reduced ? 0 : clock.elapsedTime })
  return null
}

/** Puts the camera at each room's starting point before its first frame. */
const START: Record<SceneId, [number, number, number]> = { exterior: [0.2, 2.15, 10.5], hall: [0, 1.72, 0], projects: [0, 2.28, 11], achievements: [0, 0, 11], about: [0, 0, 2], contact: [0, 1.75, 1.6] }

function Stage() {
  const scene = useStore((s) => s.scene)
  const last = useRef('')
  useFrame(({ camera }) => {
    if (last.current === scene) return
    last.current = scene
    if (scene !== 'hall') camera.position.set(...START[scene])
  }, -1)
  const Scene = SCENES[scene]
  return <Scene key={scene} />
}

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

export default function App() {
  const [gl] = useState(hasWebGL)
  const root = useRef<HTMLDivElement>(null)
  const simple = useStore((s) => s.simple)
  const staged = useStore((s) => s.staged)

  useEffect(() => {
    if (!gl || !root.current) return
    const a = attachInput(root.current), b = listenHash()
    return () => { a(); b() }
  }, [gl])

  if (!gl) return <Simple />
  return (
    <>
      <div ref={root} className="world" aria-hidden={simple}>
        {/* Mounted once the first drawings exist, just before the paper rips. */}
        {staged && (
          <Canvas
            flat linear legacy dpr={[1, 1.75]} camera={{ fov: 46, near: 0.1, far: 120, position: [0.2, 2.15, 10.5] }}
            frameloop={simple ? 'never' : 'always'} gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <color attach="background" args={['#fefcf3']} />
            <Clock /><Stage />
          </Canvas>
        )}
      </div>
      <h1 className="sr">Deepak K, Full Stack and AI/ML Developer. An interactive hand-drawn portfolio.</h1>
      <Hud /><Panels />
      {simple && <Simple onBack={() => useStore.getState().set({ simple: false })} />}
      <Tear />
      <button className="sr skip" onClick={() => useStore.getState().set({ simple: true })}>Skip to the simple view</button>
    </>
  )
}
