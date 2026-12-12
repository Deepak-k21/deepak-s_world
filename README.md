# Deepak's World

A hand-drawn 3D portfolio. Everything starts as a pencil sketch and gets painted when you hover.

Built with React, TypeScript, Three.js, React Three Fiber and GSAP.

## Run it

```bash
npm install
npm run dev
```

`npm run build` type-checks and writes the production site to `dist/`.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import this repository.
2. Press **Deploy**. `vercel.json` already sets the framework, build command and caching, and no environment variables are needed.

## The rooms

| Link | What is there |
| --- | --- |
| `/` | The front door |
| `/#hall` | The hallway. It loops forever |
| `/#projects` | Project posters on a rooftop clothesline |
| `/#achievements` | Floating televisions |
| `/#about` | A flight through highlights, work history and skills |
| `/#contact` | Signposts in the sea |

The menu also has a **Simple view**: the same content on one plain page. It opens on its own if the browser has no WebGL.

## Change the content

- **Text, links, projects, jobs, skills:** `src/data/content.ts`
- **Project screenshots:** `public/projects/<project id>.webp`, 900 × 562
- **Resume:** `public/Deepak_Resume.pdf`
- **Portrait:** `public/avatar/ink.webp` (sketch) and `public/avatar/paint.webp` (colour). Same size, transparent background

## Music

The sound button plays `public/audio/theme.mp3`, an original piece composed for this site. It loops and dips under the sound effects. To use other music, replace that file and update `THEME_SECONDS` in `src/audio.ts` to its length.

## How it works

- `src/art/` draws every prop in code. Each drawing runs twice with the same random seed, once in pencil and once in paint, so the lines match exactly.
- `src/gl/material.ts` is the shader that brushes the painted version over the sketch from wherever the pointer lands.
- `src/scenes/` holds one file per room.
