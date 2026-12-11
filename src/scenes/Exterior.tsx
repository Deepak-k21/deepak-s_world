import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { Art, PaintGroup } from '../gl/Art'
import { avatarTextures } from '../gl/textures'
import { exterior as E } from '../assets'
import { blocked, coarse, reduced, useStore } from '../store'
import { drain, pointer } from '../input'
import { travel } from '../nav'
import { sfx } from '../audio'
import { damp, setFog, setLens } from './common'

const DOOR_X = 0.9, DW = 1.06, DH = 2.26

export const front = { enter: () => {} }

export function Exterior() {
  const left = useRef<THREE.Group>(null), right = useRef<THREE.Group>(null), swing = useRef<THREE.Group>(null), peek = useRef<THREE.Group>(null)
  const rig = useRef({ z: reduced ? 8.4 : 10.5, x: 0.2, y: 2.15, busy: false })
  const look = useRef(new THREE.Vector2())

  const enter = () => {
    const r = rig.current
    if (r.busy || blocked()) return
    r.busy = true
    useStore.getState().set({ traveling: true })
    useStore.getState().complete('explorer')
    if (reduced) { void travel('hall', 'white'); return }
    sfx.door()
    gsap.timeline()
      .to(left.current!.rotation, { y: -2.0, duration: 1.15, ease: 'power2.inOut' }, 0)
      .to(right.current!.rotation, { y: 2.0, duration: 1.15, ease: 'power2.inOut' }, 0.06)
      .to(r, { x: DOOR_X, y: 1.6, duration: 1.3, ease: 'power2.inOut' }, 0.15)
      .to(r, { z: 0.75, duration: 1.75, ease: 'power2.in' }, 0.35)
      .call(() => { sfx.whoosh(); void travel('hall', 'white') }, [], 1.75)
  }

  useEffect(() => {
    front.enter = enter
    setFog(60, 90)
    const t = gsap.timeline()
    if (!reduced) t.to(rig.current, { z: 8.4, duration: 2.4, ease: 'power3.out', delay: 0.2 })
    // He checks who is at the door, then keeps popping back up.
    const p = gsap.timeline({ repeat: -1, repeatDelay: 3.4, delay: 1.6 })
    if (peek.current) p.to(peek.current.position, { y: 0.02, duration: 0.7, ease: 'back.out(1.5)' }).to(peek.current.rotation, { z: -0.05, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }).to(peek.current.position, { y: -1.35, duration: 0.5, ease: 'power2.in' }, '+=1.6')
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' && !(e.target as HTMLElement).closest?.('button, a, input, textarea')) enter() }
    addEventListener('keydown', key)
    return () => { t.kill(); p.kill(); removeEventListener('keydown', key) }
  }, [])

  useFrame(({ camera, clock }, dt) => {
    setLens(camera, 46, 0.7)
    const r = rig.current
    // Scrolling forward walks you in as well.
    if (!r.busy && drain(dt).y > 90) enter()
    const tall = (camera as THREE.PerspectiveCamera).aspect < 1
    const k = r.busy || reduced || coarse ? 0 : 1
    look.current.x = damp(look.current.x, pointer.x * k, 3, dt); look.current.y = damp(look.current.y, pointer.y * k, 3, dt)
    camera.position.set((r.busy ? r.x : tall ? DOOR_X : r.x) + look.current.x * 0.45, r.y + look.current.y * 0.18, r.z)
    camera.rotation.set(look.current.y * 0.015, -look.current.x * 0.03, 0)
    if (swing.current && !reduced) swing.current.rotation.z = Math.sin(clock.elapsedTime * 1.3) * 0.09
  })

  return (
    <group>
      <Art {...E.bricks} size={[26, 13]} position={[0, 5.1, 0]} reveal="spot" spot={1.5} opaque />
      <Art {...E.ground} size={[26, 4.875]} position={[0, -2.2, 0.5]} reveal="spot" spot={1.2} />
      <Art {...E.path} size={[4.6, 2.3]} position={[DOOR_X, -0.98, 0.7]} />

      <Art {...E.beyond} size={[DW * 2, DH]} position={[DOOR_X, DH / 2 + 0.08, 0.03]} reveal="none" />
      <Art {...E.doorway} size={[2.86, 2.86]} position={[DOOR_X, 1.46, 0.06]} />
      <PaintGroup onTap={enter} position={[DOOR_X, DH / 2 + 0.08, 0.09]}>
        <group ref={left} position={[-DW, 0, 0]}><Art {...E.doorL} size={[DW, DH]} position={[DW / 2, 0, 0]} double /></group>
        <group ref={right} position={[DW, 0, 0]}><Art {...E.doorR} size={[DW, DH]} position={[-DW / 2, 0, 0]} double /></group>
      </PaintGroup>
      <Art {...E.sign} size={[2.9, 1.29]} position={[DOOR_X, 3.52, 0.14]} onTap={enter} />

      <group position={[4.15, 2.02, 0.05]}>
        <Art {...E.win} size={[1.9, 2.08]} />
        <group ref={peek} position={[0.1, -1.35, 0.03]}>
          {/* uFloor is the window sill: he disappears below it when he ducks. */}
          <Art id="avatar" textures={avatarTextures} size={[0.92, 1.695]} position={[0, -0.16, 0]} materialRef={(m) => { m.uniforms.uFloor.value = 1.32 }} />
        </group>
        <Art {...E.winFrame} size={[1.9, 2.08]} position={[0, 0, 0.08]} />
      </group>

      <group position={[-3.35, 2.35, 0.9]}>
        <Art {...E.tree} size={[5.5, 5.5]} />
        <group ref={swing} position={[1.5, 0.35, 0.1]}><Art {...E.swing} size={[0.95, 1.78]} position={[0, -0.89, 0]} /></group>
      </group>
      <Art {...E.cat} size={[0.85, 0.85]} position={[-0.95, 0.12, 1.2]} />
      <Art {...E.bush} size={[2, 1]} position={[4.2, 0.3, 0.7]} />
      <Art {...E.bush} size={[2.5, 1.2]} position={[-6.3, 0.35, 0.7]} />
      <Art {...E.mailbox} size={[0.75, 1.42]} position={[2.65, 0.42, 1.1]} />
    </group>
  )
}
