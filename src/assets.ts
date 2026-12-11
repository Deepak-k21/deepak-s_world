import * as out from './art/outside'
import * as ins from './art/inside'
import * as room from './art/rooms'
import { achievements, highlights, journey, profile, projects, rooms, skills } from './data/content'
import { art, avatarTextures, loadImage, type Draw } from './gl/textures'
import type { SceneId } from './store'

export interface Asset { id: string; draw: Draw; px: [number, number]; res?: number; tile?: boolean }
const a = (id: string, draw: Draw, w: number, h: number, o: Partial<Asset> = {}): Asset => ({ id, draw, px: [w, h], ...o })

const LETTER_COLORS = ['#e2574c', '#f2b632', '#3f8fd6', '#5fa35b', '#ef7d3c', '#8a5fc9', '#1ea7b8', '#d1578b']

export const shared = {
  clouds: [0, 1, 2, 3].map((i) => a(`cloud${i}`, out.cloud(i, i % 2 ? 0.22 : 0.12), 512, 288)),
  sky: a('sky', (p) => { p.ctx.fillStyle = p.painted ? '#b5def0' : '#fefcf3'; p.ctx.fillRect(0, 0, p.w, p.h) }, 16, 16),
  bird: a('bird', out.bird, 128, 64),
}

export const exterior = {
  bricks: a('bricks', out.bricks, 2048, 1024), ground: a('ground', out.ground, 2048, 384), path: a('path', out.path, 1024, 512),
  tree: a('tree', out.tree, 1024, 1024), swing: a('swing', out.swing, 256, 480), cat: a('cat', out.cat, 256, 256),
  sign: a('sign', out.board('PORTFOLIO', { chains: true }), 900, 400), doorway: a('doorway', out.doorway, 800, 800),
  doorL: a('doorL', out.frontDoor(-1), 320, 680, { res: 1.4 }), doorR: a('doorR', out.frontDoor(1), 320, 680, { res: 1.4 }), beyond: a('beyond-hall', ins.beyond('hall'), 640, 680),
  win: a('win', out.win, 512, 560), winFrame: a('winFrame', out.winFrame, 512, 560), bush: a('bush', out.bush, 512, 256), mailbox: a('mailbox', out.mailbox, 270, 512),
}

export const hall = {
  floor: a('floor', ins.planks(), 1024, 1024, { tile: true }), wall: a('wall', ins.wall, 1024, 512, { tile: true }), ceiling: a('ceiling', ins.ceiling, 512, 512, { tile: true }),
  lamp: a('lamp', ins.lamp, 512, 160),
  letters: [...profile.name].map((ch, i) => ({ ch, asset: ch === ' ' ? null : a(`letter${i}${ch}`, ins.letter(ch, LETTER_COLORS[i % 8]), 300, 380) })),
  role: a('role', ins.handText(profile.role), 1024, 128), sparkles: a('sparkles', ins.sparkles, 1400, 800),
  doorFrame: a('doorFrame', ins.doorFrame, 400, 660),
  doors: Object.fromEntries(rooms.map((r) => [r.id, {
    door: a(`door-${r.id}`, ins.roomDoor(r.id), 320, 620, { res: 1.4 }), beyond: a(`beyond-${r.id}`, ins.beyond(r.id), 320, 620),
    sign: a(`sign-${r.id}`, out.board(r.label, { tilt: r.id === 'about' ? -0.025 : 0.015 }), 720, 280),
  }])),
  arrowL: a('arrowL', ins.arrow(false), 180, 110), arrowR: a('arrowR', ins.arrow(true), 180, 110),
  portrait: a('portrait', ins.portrait, 440, 560), certificate: a('certificate', ins.certificate, 512, 400),
  eat: a('poster-eat', ins.poster(['EAT', 'SLEEP', 'CODE', 'REPEAT'], '#3f8fd6', '#e2574c'), 440, 560),
  ship: a('poster-ship', ins.poster(['IT WORKS', 'ON MY', 'MACHINE'], '#5fa35b', '#3f6fb5'), 512, 400),
  plant: a('plant', ins.plant, 512, 1024), table: a('table', ins.table, 760, 512),
  code: a('code', ins.codeScrawl, 760, 380), idea: a('idea', ins.ideaLoop, 512, 800), coffee: a('coffee', ins.coffeeSum, 460, 200),
}

export const roomArt = {
  projects: {
    posters: projects.map((d) => a(`poster-${d.id}`, room.projectPoster(d), 512, 540, { res: 1.6 })), peg: a('peg', room.peg, 42, 128),
    skyline: a('skyline', room.skyline, 2048, 512, { tile: true }), parapet: a('parapet', room.parapet, 1536, 512, { tile: true }),
  },
  achievements: {
    tvs: achievements.map((d) => a(`tv-${d.id}`, room.tvFront(d), 720, 540, { res: 1.3 })), side: a('tvSide', room.tvSide, 384, 400), antenna: a('antenna', room.antenna, 256, 270),
    crate: a('crate', room.crate, 320, 320), sheets: ['to do: win', 'ship it', 'retry()', 'v2.0', 'TODO'].map((t, i) => a(`sheet${i}`, room.paperSheet(t), 256, 320)),
  },
  about: {
    name: a('title-name', room.title(profile.name, '#ffd97a'), 1024, 240), highlightsT: a('title-hi', room.title('HIGHLIGHTS', '#f7b3a6'), 1024, 220),
    journeyT: a('title-jo', room.title('JOURNEY', '#b7dd9a'), 900, 220), skillsT: a('title-sk', room.title('SKILLS', '#8fd0e6'), 800, 220),
    role: a('about-role', ins.handText(`(${profile.role})`, 72), 900, 110), tag: a('about-tag', ins.handText(profile.tagline, 64, '#3f8fd6'), 1200, 100),
    plane: a('plane', room.paperPlane, 512, 320),
    stats: highlights.map((s, i) => a(`stat${i}`, room.statCard(s.value, s.label, s.color), 420, 420)),
    signs: journey.map((r) => a(`role-${r.id}`, room.roleSign(r), 820, 560)),
    balloons: skills.map((s, i) => a(`balloon-${s.logo}`, room.balloon(s.logo, s.name, i), 320, 512, { res: 1.3 })),
    resume: a('post-resume-sky', room.signpost('RESUME', '#e2574c'), 520, 420), bye: a('about-bye', ins.handText('that’s the story so far. want the paper version?', 64, '#5b3df5'), 1200, 100),
  },
  contact: {
    sea: a('sea', room.sea, 1024, 1024, { tile: true }), pier: a('floor', ins.planks(), 1024, 1024, { tile: true }), lighthouse: a('lighthouse', room.lighthouse, 520, 780), boat: a('boat', room.boat, 512, 270), sun: a('sun', out.sun, 256, 256),
    posts: {
      github: a('post-github', room.signpost('GITHUB', '#6f7681'), 520, 420), linkedin: a('post-linkedin', room.signpost('LINKEDIN', '#3b86c8'), 520, 420),
      message: a('post-message', room.signpost('MESSAGE', '#e2903f'), 520, 420), resume: a('post-resume', room.signpost('RESUME', '#c9763b'), 520, 420),
      instagram: a('post-instagram', room.signpost('INSTAGRAM', '#d1578b'), 520, 420), x: a('post-x', room.signpost('X', '#4a4a50'), 520, 420),
    },
  },
}

const flatten = (v: unknown): Asset[] => {
  if (!v || typeof v !== 'object') return []
  if ('draw' in v) return [v as Asset]
  return Object.values(v).flatMap(flatten)
}

const nextFrame = () => new Promise<void>((r) => { const t = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(t); r() }) })

/** Draws everything a scene needs, a little per frame so the page never freezes. */
export async function prepare(scene: SceneId, progress?: (f: number) => void) {
  const sets: Asset[] = scene === 'exterior' ? flatten(exterior) : scene === 'hall' ? flatten(hall) : [...flatten(roomArt[scene]), ...flatten(shared)]
  await Promise.all([
    document.fonts.load("900 40px 'Londrina Solid'"), document.fonts.load("40px 'Patrick Hand'"),
    loadImage('/avatar/ink.webp'), loadImage('/avatar/paint.webp'),
    ...(scene === 'projects' ? projects.flatMap((d) => (d.image ? [loadImage(d.image)] : [])) : []),
  ])
  avatarTextures()
  let t = performance.now()
  for (let i = 0; i < sets.length; i++) {
    const s = sets[i]
    art(s.id, s.draw, s.px[0], s.px[1], s.tile, s.res)
    progress?.((i + 1) / sets.length)
    if (performance.now() - t > 24) { await nextFrame(); t = performance.now() }
  }
}
