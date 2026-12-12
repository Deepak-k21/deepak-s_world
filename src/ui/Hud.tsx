import { useEffect, useRef, useState } from 'react'
import { links, profile, rooms } from '../data/content'
import { coarse, quests, useStore, type QuestId, type SceneId } from '../store'
import { travel } from '../nav'
import { sfx } from '../audio'

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
const I = {
  back: 'M20 12.3C15 12 9 12 4.5 12M10.5 5.5 4.2 12l6.6 6.4',
  menu: 'M4 6.5c5-.6 11-.4 16 0M4 12.2c6 .3 11 .2 16-.2M4 17.6c5-.4 10-.3 15 .2',
  sound: 'M4 9.6v5h3.6l5 4V5.6l-5 4zM16 9c1.6 1.8 1.6 4.4 0 6.2M18.6 6.6c3 3.2 3 7.8 0 11',
  mute: 'M4 9.6v5h3.6l5 4V5.6l-5 4zM16.2 9.6l4.8 5M21 9.6l-4.8 5',
  brush: 'M20.5 3.5C15 6 10.600 10 8.800 13.200l2.200 2.200C14.500 13.400 18.500 9 20.500 3.500zM8.200 14c-2.600.2-3.200 2-3.400 3.600-.1 1.200-.8 2-1.800 2.400 3 1.200 7 .4 7.600-3.200',
  close: 'M5.500 5.500 18.600 18.500M18.500 5.600 5.600 18.400',
  arrow: 'M6 18 18 6M8.500 6H18v9.500',
}

const QUEST: Partial<Record<SceneId, QuestId>> = { exterior: 'explorer', hall: 'explorer', projects: 'critic', achievements: 'channels', about: 'sky', contact: 'sailor' }

export function Hud() {
  const s = useStore()
  const inRoom = s.scene !== 'exterior' && s.scene !== 'hall'
  const id = QUEST[s.scene]!
  const q = s.scene === 'hall' ? { title: 'HALLWAY', hint: 'Scroll to walk. Click a door to go in', touch: 'Swipe up to walk. Tap a door to go in' } : quests[id]
  const done = s.scene !== 'hall' && !!s.done[id]
  if (!s.ready || s.simple) return null
  return (
    <>
      {inRoom && <button className="chip back" onClick={() => void travel('hall', 'white')} aria-label="Back to the hallway"><Icon d={I.back} /></button>}
      <div className="chips">
        <button className="chip" onClick={() => s.set({ menu: true, card: null })} aria-label="Menu"><Icon d={I.menu} /></button>
        <button className="chip" aria-pressed={s.sound} onClick={() => { s.set({ sound: !s.sound }); sfx.pop() }} aria-label="Sound and music" title="Sound and music"><Icon d={s.sound ? I.sound : I.mute} /></button>
        <button className="chip" aria-pressed={s.paintAll} onClick={() => { s.set({ paintAll: !s.paintAll }); sfx.scratch() }} aria-label="Paint everything" title="Paint everything"><Icon d={I.brush} /></button>
      </div>
      {!s.card && !s.message && !s.traveling && (
        <div className="quest" key={s.scene}>
          {s.scene !== 'hall' && <i className={done ? 'box done' : 'box'} aria-hidden>{done && <Icon d="M4 12.500 10 18.500 21 4" />}</i>}
          <div><b>{q.title}</b><span>{coarse ? q.touch : q.hint}</span></div>
        </div>
      )}
    </>
  )
}

/** Escape closes, focus moves in and comes back out. */
function useDialog(close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    (ref.current?.querySelector<HTMLElement>('input') ?? ref.current)?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key !== 'Tab' || !ref.current) return
      const f = [...ref.current.querySelectorAll<HTMLElement>('a, button, input, textarea')]
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === ref.current)) { e.preventDefault(); f.at(-1)?.focus() }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus() }
    }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); before?.focus?.({ preventScroll: true }) }
  }, [])
  return ref
}

export function Panels() {
  const { card, message, menu, traveling } = useStore()
  return (
    <>
      {card && !traveling && <CardPanel />}
      {message && <Message />}
      {menu && <Menu />}
    </>
  )
}

function CardPanel() {
  const card = useStore((s) => s.card)!
  const close = () => useStore.getState().set({ card: null })
  const ref = useDialog(close)
  useEffect(() => { sfx.pop() }, [])
  return (
    <div className="spot" onClick={close}>
      <div ref={ref} tabIndex={-1} className="note" role="dialog" aria-modal aria-label={card.title} onClick={(e) => e.stopPropagation()}>
        <div className="note-in">
          <button className="x" onClick={close} aria-label="Close"><Icon d={I.close} /></button>
          <p className="kicker">{card.kicker}</p>
          <h2>{card.title}</h2>
          {card.meta && <p className="meta">{card.meta}</p>}
          {card.body.map((b) => <p key={b}>{b}</p>)}
          {card.tags && <ul className="tags">{card.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
          {card.link && <a className="dash" href={card.link} target="_blank" rel="noreferrer">{card.linkLabel} <Icon d={I.arrow} /></a>}
        </div>
      </div>
    </div>
  )
}

function Message() {
  const close = () => useStore.getState().set({ message: false })
  const ref = useDialog(close)
  const [copied, setCopied] = useState(false)
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${f.get('name')}`)}&body=${encodeURIComponent(String(f.get('text')))}`
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* the address is visible anyway */ }
  }
  return (
    <div className="spot centre" onClick={close}>
      <div ref={ref} tabIndex={-1} className="note" role="dialog" aria-modal aria-label="Send Deepak a message" onClick={(e) => e.stopPropagation()}>
        <form className="note-in" onSubmit={send}>
          <button type="button" className="x" onClick={close} aria-label="Close"><Icon d={I.close} /></button>
          <p className="kicker">Message in a bottle</p>
          <h2>Say hello</h2>
          <label>Your name<input name="name" required autoComplete="name" /></label>
          <label>Message<textarea name="text" rows={4} required /></label>
          <button className="dash" type="submit">WRITE THE EMAIL <Icon d={I.arrow} /></button>
          <p className="small">Opens your mail app with the message filled in.</p>
          <p className="direct"><button type="button" onClick={copy}>{copied ? 'Copied!' : profile.email}</button><a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a></p>
        </form>
      </div>
    </div>
  )
}

function Menu() {
  const { scene, set } = useStore()
  const close = () => set({ menu: false })
  const ref = useDialog(close)
  const go = (to: SceneId) => void travel(to, 'tear')
  const places: [SceneId, string][] = [['exterior', 'FRONT DOOR'], ['hall', 'HALLWAY'], ...rooms.map((r) => [r.id, r.label] as [SceneId, string])]
  return (
    <div className="spot menu" onClick={close}>
      <div ref={ref} tabIndex={-1} className="note" role="dialog" aria-modal aria-label="Menu" onClick={(e) => e.stopPropagation()}>
        <div className="note-in">
          <button className="x" onClick={close} aria-label="Close"><Icon d={I.close} /></button>
          <nav>{places.map(([id, label]) => <button key={id} aria-current={scene === id || undefined} onClick={() => go(id)}>{label}</button>)}</nav>
          <p className="menu-links"><a href={profile.resume} target="_blank" rel="noreferrer">Resume</a><a href={links.github} target="_blank" rel="noreferrer">GitHub</a><a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></p>
          <button className="dash" onClick={() => set({ simple: true, menu: false })}>SIMPLE VIEW</button>
        </div>
      </div>
    </div>
  )
}
