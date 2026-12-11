import { createContext, use, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, type ThreeElements, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { art, isSolid, type ArtTextures, type Draw } from './textures'
import { makePaintMaterial } from './material'
import { blocked, coarse, useStore } from '../store'
import { pointer } from '../input'
import { sfx } from '../audio'

const plane = new THREE.PlaneGeometry(1, 1)
const tmp = new THREE.Vector3()

interface GroupState { hover: boolean; lit: boolean }
const GroupCtx = createContext<GroupState | null>(null)

let cursorCount = 0
const setCursor = (on: boolean) => {
  cursorCount = Math.max(0, cursorCount + (on ? 1 : -1))
  document.body.classList.toggle('is-link', cursorCount > 0)
}
export const resetCursor = () => { cursorCount = 0; document.body.classList.remove('is-link') }

/** Clicks that end a drag do not count. */
export const tapped = (e: ThreeEvent<MouseEvent>) => e.delta < 10 && pointer.moved < 14 && !blocked()

type GroupProps = Omit<ThreeElements['group'], 'onClick'> & { onTap?: () => void; lit?: boolean; children: ReactNode }

/** Hovering any child paints all of them, e.g. every side of a TV. */
export function PaintGroup({ onTap, lit = false, children, ...rest }: GroupProps) {
  const state = useMemo<GroupState>(() => ({ hover: false, lit: false }), [])
  state.lit = lit
  const linked = useRef(false)
  const link = (on: boolean) => { if (onTap && linked.current !== on) { linked.current = on; setCursor(on) } }
  useEffect(() => () => link(false), [])
  return (
    <GroupCtx value={state}>
      <group
        {...rest}
        onPointerOver={(e) => { e.stopPropagation(); if (blocked()) return; if (!state.hover) sfx.scratch(); state.hover = true; link(true) }}
        onPointerOut={() => { state.hover = false; link(false) }}
        onClick={onTap ? (e) => { e.stopPropagation(); if (tapped(e)) onTap() } : undefined}
      >
        {children}
      </group>
    </GroupCtx>
  )
}

export interface ArtProps extends Omit<ThreeElements['mesh'], 'id' | 'args' | 'onClick' | 'material'> {
  /** Cache key: same key, same drawing. */
  id: string
  draw?: Draw
  textures?: () => ArtTextures
  size: [number, number]
  px?: [number, number]
  /** Texture pixels per drawing unit. */
  res?: number
  tile?: boolean
  repeat?: [number, number]
  /** Fade out as the camera walks through it. */
  near?: boolean
  /** 'full' paints the whole thing on hover, 'spot' leaves colour only around the pointer, 'none' stays pencil. */
  reveal?: 'full' | 'spot' | 'none'
  spot?: number
  opaque?: boolean
  fog?: boolean
  double?: boolean
  onTap?: () => void
  /** Keep it painted, e.g. while its card is open. */
  lit?: boolean
  materialRef?: (m: THREE.ShaderMaterial) => void
}

export function Art({
  id, draw, textures, size, px = [512, 512], res = 1, tile, repeat, near, reveal = 'full', spot = 0.9, opaque, fog, double, onTap, lit, materialRef, ...rest
}: ArtProps) {
  const mesh = useRef<THREE.Mesh>(null)
  const group = use(GroupCtx)
  const own = useRef(false)
  const linked = useRef(false)
  const [w, h] = size

  const [material, raycast] = useMemo(() => {
    const t = textures ? textures() : art(id, draw!, px[0], px[1], tile, res)
    const m = makePaintMaterial({ ...t, size: [w, h], repeat, opaque, fog, side: double ? THREE.DoubleSide : THREE.FrontSide })
    const cast = function (this: THREE.Mesh, ray: THREE.Raycaster, hits: THREE.Intersection[]) {
      const n = hits.length
      THREE.Mesh.prototype.raycast.call(this, ray, hits)
      if (!opaque && hits.length > n && hits[n].uv && !isSolid(t, hits[n].uv!.x, hits[n].uv!.y)) hits.length = n
    }
    return [m, cast] as const
  }, [id])
  useEffect(() => { materialRef?.(material); return () => material.dispose() }, [material])

  const link = (on: boolean) => { if (onTap && linked.current !== on) { linked.current = on; setCursor(on) } }
  useEffect(() => () => link(false), [])

  const full = Math.hypot(w, h) + 0.6
  useFrame(({ camera }, dt) => {
    if (near && mesh.current) {
      const d = mesh.current.getWorldPosition(tmp).applyMatrix4(camera.matrixWorldInverse).z * -1
      material.uniforms.uOpacity.value = THREE.MathUtils.smoothstep(d, 0.7, 2.6)
      mesh.current.visible = d > 0.7
    }
    if (reveal === 'none') return
    const r = material.uniforms.uRadius
    let on = own.current || lit || !!group?.hover || !!group?.lit || useStore.getState().paintAll
    // Touch screens have no hover, so whatever is near the middle of the view paints itself.
    if (!on && coarse && reveal === 'full' && mesh.current) {
      mesh.current.getWorldPosition(tmp)
      const dist = tmp.distanceTo(camera.position)
      tmp.project(camera)
      on = tmp.z < 1 && dist < 9 && Math.abs(tmp.x) < 0.62 && Math.abs(tmp.y) < 0.45
    }
    const wide = reveal === 'full' || useStore.getState().paintAll
    const target = on ? (wide ? full : spot) : 0
    const rate = on ? (wide ? 2.6 : 5) : 3.4
    r.value += (target - r.value) * (1 - Math.exp(-dt * rate))
    if (!on && r.value < 0.02) r.value = 0
  })

  const aim = (e: ThreeEvent<PointerEvent>, snap: boolean) => {
    if (!e.uv) return
    const hit = material.uniforms.uHit.value as THREE.Vector2
    if (snap) hit.copy(e.uv)
    else hit.lerp(e.uv, 0.35)
  }

  const live = reveal !== 'none' || !!onTap
  const events = live ? {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (blocked()) return
      if (!group) e.stopPropagation()
      if (!own.current && reveal === 'full' && !group) sfx.scratch()
      own.current = true; link(true)
      if (material.uniforms.uRadius.value < 0.3) aim(e, true)
    },
    onPointerMove: reveal === 'spot' ? (e: ThreeEvent<PointerEvent>) => aim(e, false) : undefined,
    onPointerOut: () => { own.current = false; link(false) },
    onClick: onTap ? (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (tapped(e)) onTap() } : undefined,
  } : {}

  return <group {...(rest as ThreeElements['group'])}><mesh ref={mesh} geometry={plane} material={material} scale={[w, h, 1]} {...events} raycast={live || group ? raycast : () => null} /></group>
}
