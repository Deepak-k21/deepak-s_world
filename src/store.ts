import { create } from 'zustand'
import type { Card, RoomId } from './data/content'

export type SceneId = 'exterior' | 'hall' | RoomId
export type QuestId = 'explorer' | 'critic' | 'channels' | 'sky' | 'sailor'

export const quests: Record<QuestId, { title: string; hint: string; touch: string }> = {
  explorer: { title: 'EXPLORER', hint: 'Hover to paint. Click the doors to go in', touch: 'Tap the doors to go in' },
  critic: { title: 'ART CRITIC', hint: 'Drag the line. Click a project to inspect', touch: 'Swipe the line. Tap a project to inspect' },
  channels: { title: 'CHANNEL SURFER', hint: 'Scroll to float. Click a TV to tune in', touch: 'Swipe to float. Tap a TV to tune in' },
  sky: { title: 'SKY HIGH', hint: 'Scroll to fly through my story', touch: 'Swipe up to fly through my story' },
  sailor: { title: 'SAY HELLO', hint: 'Click a signpost to reach me', touch: 'Tap a signpost to reach me' },
}

interface State {
  scene: SceneId
  /** The first drawings exist, so the canvas can mount behind the loader. */
  staged: boolean
  ready: boolean
  traveling: boolean
  card: Card | null
  message: boolean
  menu: boolean
  simple: boolean
  sound: boolean
  paintAll: boolean
  done: Partial<Record<QuestId, boolean>>
  set: (p: Partial<State>) => void
  complete: (q: QuestId) => void
}

export const useStore = create<State>((set) => ({
  scene: 'exterior', staged: false, ready: false, traveling: false, card: null, message: false, menu: false,
  simple: false, sound: false, paintAll: false, done: {},
  set: (p) => set(p),
  complete: (q) => set((s) => (s.done[q] ? s : { done: { ...s.done, [q]: true } })),
}))

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
export const coarse = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1

/** True when a dialog is open and the world behind it should ignore input. */
export const blocked = () => {
  const s = useStore.getState()
  return s.traveling || !!s.card || s.message || s.menu || s.simple || !s.ready
}
