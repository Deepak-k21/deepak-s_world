/**
 * Every word about Deepak lives here. Edit this file to update the site:
 * the 3D world and the simple view both read from it.
 */
export const profile = {
  name: 'DEEPAK K',
  role: 'Full Stack & AI/ML Developer',
  tagline: 'building web, mobile and AI apps people actually use',
  about:
    "I'm Deepak, an AI and full-stack developer who loves the hard, visible parts of software. I lead software at Voltex, build client sites that go live and stay live, and create things like a 3D farm you can walk through.",
  location: 'Coimbatore, India',
  email: 'deepakkannika2@gmail.com',
  phone: '+91 81227 66882',
  resume: '/Deepak_Resume.pdf',
}

export const links = {
  github: 'https://github.com/Deepak-k21',
  linkedin: 'https://www.linkedin.com/in/deepak-k-e/',
  x: 'https://x.com/Deepak132157721',
  instagram: 'https://www.instagram.com/_d_e_e_p_a_k_2005',
}

export interface Card {
  kicker: string
  title: string
  meta?: string
  body: string[]
  tags?: string[]
  link?: string
  linkLabel?: string
}

export interface Project extends Card {
  id: string
  /** Short name drawn on the poster. */
  poster: string
  /** Screenshot. Posters without one get an illustration instead. */
  image?: string
  doodle?: 'bell' | 'dumbbell' | 'chart'
  color: string
}

const project = (
  id: string, poster: string, title: string, kicker: string, body: string[], tags: string[],
  color: string, link?: string, art: Pick<Project, 'image' | 'doodle'> = { image: `/projects/${id}.webp` },
): Project => ({
  id, poster, title, kicker, body, tags, color, link,
  linkLabel: link?.includes('github.com') ? 'VIEW CODE' : 'OPEN SITE', ...art,
})

export const projects: Project[] = [
  project('agriverse', 'AGRIVERSE', 'AgriVerse', '3D farm equipment marketplace',
    ['A farm world you can explore in the browser, with a working cart and checkout.'],
    ['Three.js', 'Procedural 3D world', 'Cart & checkout', 'Vercel'], '#7cb262', 'https://agricultureworldin4d.vercel.app/'),
  project('jai-home-needs', 'JAI HOME', 'Jai Home Needs', 'Quick-commerce storefront',
    ['A home-needs store with Tamil search, live order tracking and an admin panel for the shop.'],
    ['React', 'Motion', 'Tamil search', 'Live order tracking'], '#e8a33d', 'https://github.com/Deepak-k21/Jai_Home_Needs'),
  project('arulassociates', 'ARUL ASSOC.', 'Arul Associates', 'Client project · live',
    ['An industrial and agricultural solutions platform, built and deployed end to end.'],
    ['React', 'Node.js', 'MongoDB', 'WhatsApp API'], '#4c9a6b', 'https://www.arulassociates.com/'),
  project('fastbell', 'FAST BELL', 'Fast Bell', 'Campus e-commerce · sole MERN developer',
    ['An ordering platform that connects college students with nearby campus stores, with delivery inside the campus.',
      'Built the React storefront, the Express API with JWT login, and the MongoDB models. Students were surveyed first and their feedback shaped the flow.'],
    ['MongoDB', 'Express', 'React', 'Node.js', 'Firebase', 'JWT'], '#e2574c', undefined, { doodle: 'bell' }),
  project('gladzmusic', 'GLADZ MUSIC', 'Gladz Music', 'Music app + client website · live',
    ['A music streaming app for Android built in Flutter, with a matching website that is live today.',
      'Build and release are automated with GitHub Actions.'],
    ['Flutter', 'Dart', 'Firebase', 'React', 'GitHub Actions'], '#8a5fc9', 'https://www.gladzmusic.com/'),
  project('semqr', 'SEMQR', 'Smart Emergency Medical QR', 'Healthcare · sole full stack developer',
    ["Scan a QR code and responders get a person's medical identity and can trigger an SOS.",
      'Encrypted QR identity, a secure vault for medical documents, AI-assisted guidance and a 3D health dashboard.'],
    ['React', 'Three.js', 'React Three Fiber', 'QR'], '#1ea7b8', 'https://github.com/Deepak-k21/QR_Medic'),
  project('goeasytrade', 'GOEASYTRADE', 'GoEasyTrade', 'Client project · live',
    ['A commodity trading platform for the cotton and textile trade, connecting ginners, spinning mills, traders and buyers.'],
    ['React', 'Buyer & seller accounts', 'Live spot rates'], '#1aa37a', 'https://goeasytrade.com/'),
  project('competitor-ai', 'COMPETITOR AI', 'Competitor AI', 'AI project',
    ['An AI agent that produces competitor strategy reports as PDFs.'],
    ['Python', 'FastAPI', 'AI agent', 'PDF reports'], '#4b74d6', 'https://github.com/Deepak-k21/competitor_ai'),
  project('fitpro', 'FITPRO', 'FitPro', 'AI fitness & wellness planner',
    ['Creates a personal diet, workout and meditation plan for each user.',
      'Built the interface, the backend services and the Gemini API connection that writes the plans.'],
    ['React', 'FastAPI', 'MongoDB', 'Gemini API'], '#ef7d3c', undefined, { doodle: 'dumbbell' }),
  project('apj-certification', 'APJ CERT.', 'APJ Certification', 'Client project · training platform',
    ['A training and certification platform built for a client.'],
    ['Next.js', 'Cloudflare D1', 'Drizzle', 'shadcn/ui'], '#3f6fb5', 'https://apjcertification.com/'),
  project('svsconstruction', 'SVS BUILD', 'SVS Construction', 'Client project · live',
    ['A portfolio site for a construction company, with WhatsApp built in for enquiries.'],
    ['React', 'Vercel', 'WhatsApp'], '#c9763b', 'https://svs-construction-portfolio.vercel.app/'),
  project('segments', 'SEGMENTS', 'Customer Segmentation', 'Analytics · sole full stack & AI developer',
    ['Groups customers into segments so a business can target them better.',
      'Trained and served the models, and built a dashboard with heatmaps, an A/B testing simulator and Mailchimp and HubSpot integrations.'],
    ['React', 'FastAPI', 'Python', 'Scikit-Learn'], '#d1578b', undefined, { doodle: 'chart' }),
  project('voltexsolution', 'VOLTEX', 'Voltex Innovation Hub', 'Company site · live',
    ['The website of Voltex, where Deepak leads software.'],
    ['React', 'Video crossfade', 'Modern UI'], '#2f7de1', 'https://www.voltexsolution.com/'),
]

export interface Achievement extends Card {
  id: string
  /** Big and small line on the TV screen. */
  screen: [string, string]
  color: string
}

export const achievements: Achievement[] = [
  { id: 'winner', screen: ['WINNER', 'hackathon'], color: '#f2b632', kicker: 'Hackathon', title: 'Hackathon Winner', body: ['Won the hackathon hosted by JIT, Info Institute and Jeppiaar College.'] },
  { id: 'top10', screen: ['TOP 10', 'central india'], color: '#e2574c', kicker: 'Hackathon', title: 'Top 10 Finish', body: ['Finished in the top 10 at the Central India Hackathon.'] },
  { id: 'live', screen: ['4 LIVE', 'client sites'], color: '#3f8fd6', kicker: 'Shipped', title: 'Four Live Client Websites', body: ['Voltex Solution, GoEasyTrade, Gladz Music and Arul Associates: designed, built and deployed end to end.'] },
  { id: 'mentor', screen: ['MENTOR', 'leetcode'], color: '#ef7d3c', kicker: 'Community', title: 'LeetCode Mentor', body: ['Helps peers build their problem-solving and data structure skills.'] },
  { id: 'training', screen: ['14 DAYS', 'full stack'], color: '#5fa35b', kicker: 'Teaching', title: 'Full Stack Training Program', meta: 'Voltex Solutions', body: ['Designed and ran a 14-day program in React, Node.js, Express and MongoDB for new interns.'] },
  { id: 'degree', screen: ['8.79', 'cgpa'], color: '#8a5fc9', kicker: 'Education', title: 'B.Tech, AI & Machine Learning', meta: '2023 – 2027', body: ['SNS College of Technology. CGPA 8.79 / 10.'] },
]

export interface Role extends Card {
  id: string
  sign: [string, string]
  color: string
}

/** Oldest first: the sky is flown in this order. */
export const journey: Role[] = [
  { id: 'encapsulation', sign: ['INTERN', 'Encapsulation IT'], color: '#7cb262', kicker: 'Encapsulation IT · Coimbatore', title: 'Software Developer Intern', meta: '1 month', body: ['Built and debugged features for Java business applications under the guidance of senior engineers.'] },
  { id: 'codtech', sign: ['AI / ML', 'CODTECH'], color: '#8a5fc9', kicker: 'CODTECH · Coimbatore', title: 'AI/ML Developer Intern', meta: '2 months', body: ['Built automation tools in Python and connected machine learning models to product features.', 'Debugged data and integration problems so the automated outputs stayed reliable.'] },
  { id: 'ihub', sign: ['FULL STACK', 'IHUB'], color: '#3f8fd6', kicker: 'IHUB · Coimbatore', title: 'Full Stack Developer Intern', meta: '6 months', body: ['Built responsive React screens connected to Node.js and FastAPI backends with MongoDB.', 'Found and fixed bugs in production code and cleaned it up so it ran faster.'] },
  { id: 'voltex', sign: ['HEAD', 'of Software, Voltex'], color: '#ef7d3c', kicker: 'Voltex Solutions · Coimbatore', title: 'Head of Software', meta: 'Now', body: ['Owns full stack features across React, Node.js and MongoDB, from the screen to the API and database behind it.', "Runs deployment, keeps the company's live site updated, reviews code and sets the team's standards."] },
]

export const highlights = [
  { value: '25+', label: 'projects built', color: '#f2b632' },
  { value: '4', label: 'live client sites', color: '#3f8fd6' },
  { value: '4', label: 'software roles', color: '#e2574c' },
]

/** `logo` keys match art/logos.ts. */
export const skills: { logo: string; name: string }[] = [
  { logo: 'react', name: 'React' }, { logo: 'node', name: 'Node.js' }, { logo: 'python', name: 'Python' },
  { logo: 'mongodb', name: 'MongoDB' }, { logo: 'flutter', name: 'Flutter' }, { logo: 'typescript', name: 'TypeScript' },
  { logo: 'three', name: 'Three.js' }, { logo: 'fastapi', name: 'FastAPI' }, { logo: 'firebase', name: 'Firebase' },
  { logo: 'java', name: 'Java' }, { logo: 'sklearn', name: 'Scikit-Learn' }, { logo: 'docker', name: 'Docker' },
]

export const skillGroups: [string, string][] = [
  ['Frontend', 'React.js, JavaScript (ES6+), TypeScript, HTML5, CSS3, Tailwind CSS, Three.js'],
  ['Backend', 'Node.js, Express.js, FastAPI, REST API design, JWT authentication'],
  ['Database', 'MongoDB, Mongoose, MySQL, Firebase Realtime Database'],
  ['Mobile', 'Flutter, Dart, Android and iOS builds, APK / AAB releases'],
  ['AI', 'Scikit-Learn, NLP, prompt engineering, Gemini API'],
  ['Tools', 'Git, GitHub Actions, Docker, Postman, Vercel, Render, Linux'],
  ['Languages', 'JavaScript, Dart, Python, Java, C++, SQL'],
]

export type RoomId = 'projects' | 'achievements' | 'about' | 'contact'
export const rooms: { id: RoomId; label: string }[] = [
  { id: 'projects', label: 'PROJECTS' }, { id: 'achievements', label: 'ACHIEVEMENTS' },
  { id: 'about', label: 'ABOUT' }, { id: 'contact', label: 'CONTACT' },
]
