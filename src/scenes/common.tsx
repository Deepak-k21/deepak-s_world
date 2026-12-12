import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Art } from '../gl/Art'
import { shared } from '../assets'
import { world } from '../gl/material'
import { coarse, reduced } from '../store'
import { pointer } from '../input'

export const damp = THREE.MathUtils.damp
export const clamp = THREE.MathUtils.clamp
export const mod = (a: number, n: number) => ((a % n) + n) % n
/** Wraps into (-n/2, n/2]. */
export const wrap = (a: number, n: number) => mod(a + n / 2, n) - n / 2

export function setLens(cam: THREE.Camera, fov: number, wide = 1) {
  const c = cam as THREE.PerspectiveCamera
  // Phones are tall and narrow, so open the lens up to keep the scene in frame.
  const f = c.aspect < 1 ? Math.min(78, fov * (1 + (1 - c.aspect) * 0.75 * wide)) : fov
  if (Math.abs(c.fov - f) > 0.01) { c.fov = f; c.updateProjectionMatrix() }
}

/**
 * Where the mouse says to look, from -1 (left) to 1 (right), smoothed.
 * Soft near the middle so the view stays calm, strongest at the screen edges.
 * Phones and reduced motion keep the camera still.
 */
const look = new THREE.Vector2()
export function steer(dt: number, on = true) {
  const live = on && !coarse && !reduced
  const curve = (v: number) => v * (0.35 + 0.65 * Math.abs(v))
  look.x = damp(look.x, live ? curve(pointer.x) : 0, 2.6, dt)
  look.y = damp(look.y, live ? curve(pointer.y) : 0, 2.6, dt)
  return look
}

export const setFog = (near: number, far: number, color = '#fffdf1') => { world.uFogRange.value.set(near, far); world.uFog.value.set(color) }

/** Camera pose that parks an object beside the info card (above it on phones). */
export function focusPose(cam: THREE.PerspectiveCamera, at: THREE.Vector3, w: number, h: number, out: THREE.Vector3) {
  const tall = cam.aspect < 1
  const half = tall ? Math.max(h * 1.2, (w * 0.62) / cam.aspect) : Math.max(h * 0.72, w / 0.84 / cam.aspect)
  const d = half / Math.tan((cam.fov * Math.PI) / 360)
  return tall ? out.set(at.x, at.y - half * 0.46, at.z + d) : out.set(at.x + half * cam.aspect * 0.34, at.y, at.z + d)
}

/** Paper sky that follows the camera and turns blue around the pointer. */
export function Sky({ distance = 36 }: { distance?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    if (!ref.current) return
    ref.current.position.copy(camera.position); ref.current.quaternion.copy(camera.quaternion)
  })
  return <group ref={ref}><Art {...shared.sky} size={[110, 90]} position={[0, 0, -distance]} reveal="spot" spot={5} fog={false} opaque /></group>
}

export function Cloud({ i, at, w, drift = 0.15, repaint = true }: { i: number; at: [number, number, number]; w: number; drift?: number; repaint?: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (reduced || !ref.current) return
    const t = clock.elapsedTime
    ref.current.position.set(at[0] + Math.sin(t * 0.16 + i * 1.7) * drift * 2, at[1] + Math.sin(t * 0.5 + i) * drift * 0.5, at[2])
  })
  return <group ref={ref} position={at}><Art {...shared.clouds[i % 4]} size={[w, w * 0.5625]} reveal={repaint ? 'full' : 'none'} /></group>
}

/** Gentle bob and sway for anything that floats. */
export function Bob({ children, amp = 0.08, speed = 1, phase = 0, sway = 0.02, ...rest }: { children: React.ReactNode; amp?: number; speed?: number; phase?: number; sway?: number; position?: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (reduced || !ref.current) return
    const t = clock.elapsedTime * speed + phase
    ref.current.position.y = Math.sin(t) * amp; ref.current.rotation.z = Math.sin(t * 0.7 + 1) * sway
  })
  return <group {...rest}><group ref={ref}>{children}</group></group>
}

export const useAspect = () => useThree((s) => s.size.width / s.size.height)
