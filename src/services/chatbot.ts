import { experiments } from '../data/experiments'
export interface BotReply { text: string; source: 'rule-based' | 'ai' }

export interface HistoryItem { role: 'user' | 'assistant'; content: string }
// Real AI: enabled with VITE_USE_AI_API=true. The call goes to our own server endpoint /api/chat,
// which holds the secret key. If it fails, the rule-based assistant answers instead.
async function askAI(message: string, history: HistoryItem[]): Promise<BotReply> {
  const catalogue = experiments.map(e => `- ${e.name} (${e.subject}, ${e.level}): ${e.description} Materials: ${e.materials.join(', ')}.`).join('\n')
  const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, history: history.slice(-6), catalogue }) })
  if (!r.ok) throw new Error('AI endpoint unavailable')
  return { text: (await r.json()).reply, source: 'ai' }
}

const topics: { re: RegExp; answer: string }[] = [
  { re: /gravit/, answer: 'Gravity is the force that pulls objects with mass toward each other. Near Earth’s surface it accelerates falling objects by about 9.81 m/s² (Moon: 1.62, Mars: 3.71). Without air resistance, all objects fall at the same rate. Try different values in the Laboratory.' },
  { re: /pressure/, answer: 'Pressure is force per unit area (P = F/A), measured in pascals (Pa). Atmospheric pressure at sea level is about 101.3 kPa. It drops as altitude increases and affects boiling points and gas volumes.' },
  { re: /temperature|heat/, answer: 'Temperature measures the average kinetic energy of particles in a substance. Higher temperature means faster-moving particles. It is measured in °C, °F or kelvin (K = °C + 273.15).' },
  { re: /free.?fall|fall/, answer: 'In free fall, the fall time is t = √(2h/g), speed is v = g·t and distance fallen is d = ½·g·t². Open the Laboratory to test them.' },
  { re: /velocity|speed/, answer: 'Velocity is how fast an object moves in a given direction. In free fall from rest, v = g·t, so speed grows steadily with time.' },
  { re: /osmosis/, answer: 'Osmosis is the movement of water through a semi-permeable membrane from a region of low solute concentration to one of high solute concentration.' },
  { re: /\bph\b|acid|base/, answer: 'pH measures how acidic or basic a solution is: below 7 is acidic, 7 is neutral, above 7 is basic. Indicators such as red cabbage juice change color with pH.' },
]
const match = (m: string) => experiments.find(e => e.name.toLowerCase().split(/\s+/).filter(w => w.length > 3).some(w => m.includes(w.replace(/[^a-z]/g, ''))))

export function ruleBased(raw: string): string {
  const m = raw.toLowerCase()
  const e = match(m)
  if (e && /(material|need|equipment|require)/.test(m)) return `For “${e.name}” you need: ${e.materials.join(', ')}.`
  if (e && /(how|step|procedure|instruction|do)/.test(m)) return `Steps for “${e.name}”:\n${e.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`
  if (/(recommend|suggest|choose|which experiment|easy|beginner)/.test(m)) {
    const subj = (['physics', 'chemistry', 'biology'] as const).find(s => m.includes(s))
    const pool = experiments.filter(x => (!subj || x.subject.toLowerCase() === subj) && (!/easy|beginner/.test(m) || x.difficulty === 'Easy'))
    return pool.length ? `Try one of these: ${pool.map(x => `${x.name} (${x.subject}, ${x.difficulty}, ${x.duration})`).join('; ')}.` : 'No match. Try asking about physics, chemistry or biology.'
  }
  if (e) return `${e.name} (${e.subject}, ${e.level}, ${e.difficulty}, ${e.duration}): ${e.description} Ask me about its materials or steps.`
  const t = topics.find(x => x.re.test(m))
  if (t) return t.answer
  if (/(hello|hi|hey)\b/.test(m)) return 'Hello! Ask me about gravity, pressure, temperature, or any experiment in the directory.'
  return 'I can explain gravity, pressure, temperature, pH or osmosis, recommend experiments, and list materials or steps. Try one of the suggested questions.'
}

export async function sendMessage(message: string, history: HistoryItem[] = []): Promise<BotReply> {
  if (import.meta.env.VITE_USE_AI_API === 'true') {
    try { return await askAI(message, history) } catch { /* fall back below */ }
  }
  await new Promise(r => setTimeout(r, 400))
  return { text: ruleBased(message), source: 'rule-based' }
}
export const suggestions = ['What is gravity?', 'Recommend an easy chemistry experiment', 'What materials do I need for the pendulum?', 'How do I do the osmosis experiment?', 'Explain pressure']
