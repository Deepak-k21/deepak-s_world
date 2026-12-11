import { achievements, journey, links, profile, projects, skillGroups } from '../data/content'

/** Everything on one plain page: for a quick read, screen readers, and browsers without WebGL. */
export default function Simple({ onBack }: { onBack?: () => void }) {
  return (
    <div className="simple">
      <main>
        <header>
          <img src="/avatar/paint.webp" alt="Painted portrait of Deepak K" width={570} height={1050} />
          <div>
            <h1>{profile.name}</h1>
            <p className="lead">{profile.role}. {profile.location}.</p>
            <p>{profile.about}</p>
            <p className="row">
              <a className="dash" href={profile.resume} target="_blank" rel="noreferrer">RESUME</a>
              {onBack && <button className="dash" onClick={onBack}>BACK TO THE 3D WORLD</button>}
            </p>
          </div>
        </header>

        <h2>Projects</h2>
        <ul className="cards">
          {projects.map((p) => (
            <li key={p.id}>
              {p.image && <img src={p.image} alt={`Screenshot of ${p.title}`} loading="lazy" width={900} height={562} />}
              <h3>{p.title}</h3><p className="kicker">{p.kicker}</p>
              {p.body.map((b) => <p key={b}>{b}</p>)}
              <p className="small">{p.tags?.join(' · ')}</p>
              {p.link && <a href={p.link} target="_blank" rel="noreferrer">{p.linkLabel === 'VIEW CODE' ? 'View code' : 'Open site'}</a>}
            </li>
          ))}
        </ul>

        <h2>Experience</h2>
        <ol className="list">{[...journey].reverse().map((r) => <li key={r.id}><h3>{r.title} <small>{r.meta}</small></h3><p className="kicker">{r.kicker}</p>{r.body.map((b) => <p key={b}>{b}</p>)}</li>)}</ol>

        <h2>Achievements and education</h2>
        <ul className="list">{achievements.map((a) => <li key={a.id}><h3>{a.title} <small>{a.meta}</small></h3>{a.body.map((b) => <p key={b}>{b}</p>)}</li>)}</ul>

        <h2>Skills</h2>
        <dl>{skillGroups.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

        <h2>Contact</h2>
        <p className="row">
          <a href={`mailto:${profile.email}`}>{profile.email}</a><a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
          <a href={links.github}>GitHub</a><a href={links.linkedin}>LinkedIn</a><a href={links.x}>X</a><a href={links.instagram}>Instagram</a>
        </p>
      </main>
    </div>
  )
}
