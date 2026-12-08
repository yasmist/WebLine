import { useEffect, useRef, useState } from 'react'
import { Send, Loader2, Bot, User } from 'lucide-react'
import { sendMessage, suggestions } from '../services/chatbot'
interface Msg { role: 'user' | 'bot'; text: string; source?: 'ai' | 'rule-based' }
export default function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'bot', text: 'Hi! I’m the Virtual Lab assistant. Ask me about science concepts or the experiments.' }])
  const [input, setInput] = useState(''); const [loading, setLoading] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, loading])
  const send = async (text: string) => {
    if (!text.trim() || loading) return
    setMsgs(m => [...m, { role: 'user', text }]); setInput(''); setLoading(true)
    const history = msgs.map(m => ({ role: m.role === 'bot' ? 'assistant' as const : 'user' as const, content: m.text }))
    const r = await sendMessage(text, history)
    setMsgs(m => [...m, { role: 'bot', text: r.text, source: r.source }]); setLoading(false)
  }
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <div><h1 className="text-2xl font-bold text-deep">Assistant</h1>
        <p className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 mt-1">Answers use a real AI model when it is configured on the server. Otherwise a rule-based engine with built-in science notes answers. AI can make mistakes, so check important facts.</p></div>
      <div className="h-[55vh] overflow-auto rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'bot' && <Bot className="shrink-0 text-teal-600" size={20} />}
            <div className={`whitespace-pre-line rounded-xl px-3 py-2 text-sm max-w-[85%] ${m.role === 'user' ? 'bg-deep text-white' : 'bg-slate-100'}`}>{m.text}{m.source && <div className="mt-1 text-[10px] text-slate-400">{m.source === 'ai' ? 'AI answer, may contain errors' : 'Rule-based answer'}</div>}</div>
            {m.role === 'user' && <User className="shrink-0 text-slate-400" size={20} />}
          </div>))}
        {loading && <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="animate-spin" size={16} />Thinking…</div>}
        <div ref={end} />
      </div>
      <div className="flex flex-wrap gap-2">{suggestions.map(s => <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs hover:bg-slate-100">{s}</button>)}</div>
      <div className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send(input)} placeholder="Ask a science question" className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2" aria-label="Message" />
        <button onClick={() => send(input)} disabled={loading} className="rounded-lg bg-deep px-4 text-white disabled:opacity-50" aria-label="Send"><Send size={18} /></button>
      </div>
    </div>
  )
}
