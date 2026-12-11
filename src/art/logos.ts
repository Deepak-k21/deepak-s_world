import {
  siReact, siNodedotjs, siPython, siMongodb, siFlutter, siTypescript, siThreedotjs, siFastapi, siFirebase,
  siOpenjdk, siScikitlearn, siDocker, siJavascript, siGithub, siTailwindcss, siGit, siMysql,
} from 'simple-icons'

const pick = (i: { path: string; hex: string }) => ({ path: i.path, color: `#${i.hex}` })

export const logos: Record<string, { path: string; color: string }> = {
  react: { ...pick(siReact), color: '#1297b8' }, node: pick(siNodedotjs), python: pick(siPython),
  mongodb: pick(siMongodb), flutter: pick(siFlutter), typescript: pick(siTypescript), three: pick(siThreedotjs),
  fastapi: pick(siFastapi), firebase: pick(siFirebase), java: { ...pick(siOpenjdk), color: '#d8582a' },
  sklearn: pick(siScikitlearn), docker: pick(siDocker), javascript: { ...pick(siJavascript), color: '#c9a800' },
  github: pick(siGithub), tailwind: pick(siTailwindcss), git: pick(siGit), mysql: pick(siMysql),
}
