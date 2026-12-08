// Vercel serverless function. The secret key is read from the server environment, never from VITE_ variables.
// Works with OpenAI or any OpenAI-compatible provider (set AI_BASE_URL).
declare const process: { env: Record<string, string | undefined> }

export async function POST(req: Request): Promise<Response> {
  const key = process.env.AI_API_KEY
  const model = process.env.AI_MODEL
  if (!key || !model) return new Response('AI not configured', { status: 503 })
  let body: { message?: unknown; history?: unknown; catalogue?: unknown }
  try { body = await req.json() } catch { return new Response('Bad request', { status: 400 }) }
  const message = typeof body.message === 'string' ? body.message : ''
  if (!message || message.length > 500) return new Response('Bad request', { status: 400 })
  const catalogue = typeof body.catalogue === 'string' ? body.catalogue.slice(0, 3000) : ''
  const history = (Array.isArray(body.history) ? body.history : [])
    .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-6).map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 1000) }))

  const system = `You are the assistant of Virtual Lab, a science platform for middle-school and high-school students. Explain clearly and accurately, answer in the language the student writes in, keep answers short, and say so when you are not sure. Stay on science and school experiments. Experiments in the catalogue:\n${catalogue}`
  const r = await fetch(`${process.env.AI_BASE_URL || 'https://api.openai.com/v1'}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: message }] }),
  })
  if (!r.ok) return new Response('Upstream error', { status: 502 })
  const data = await r.json()
  return Response.json({ reply: data.choices?.[0]?.message?.content ?? '' })
}
