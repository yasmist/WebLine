import { useState } from 'react'
import { SimLayout, Reading, Note } from './ui'
const liquids = [{ n: 'Honey', d: 1420, c: '#d98e04' }, { n: 'Dish soap', d: 1060, c: '#3fb98a' }, { n: 'Water (colored)', d: 1000, c: '#4aa3df' }, { n: 'Vegetable oil', d: 920, c: '#f2d04b' }]
const objs = [{ n: 'Cork', d: 240 }, { n: 'Candle wax', d: 900 }, { n: 'Plastic bead', d: 1050 }, { n: 'Grape', d: 1090 }, { n: 'Steel bolt', d: 7850 }]
const HL = 70, HC = 280
export default function DensityColumn() {
  const [sel, setSel] = useState<string[]>(liquids.map(l => l.n)); const [o, setO] = useState(0); const [dropped, setDropped] = useState(false)
  const layers = liquids.filter(l => sel.includes(l.n)).sort((a, b) => a.d - b.d) // top to bottom, least dense first
  const off = HC - layers.length * HL
  const idx = layers.findIndex(l => l.d >= objs[o].d)
  const rest = idx >= 0 ? off + idx * HL - 12 : HC - 12
  const result = layers.length === 0 ? 'Add a liquid first.' : idx === 0 ? `Floats on top of the ${layers[0].n.toLowerCase()}.` : idx > 0 ? `Sinks through ${layers[idx - 1].n.toLowerCase()} and floats on ${layers[idx].n.toLowerCase()}.` : 'Sinks to the bottom.'
  const toggle = (n: string) => { setSel(s => s.includes(n) ? s.filter(x => x !== n) : [...s, n]); setDropped(false) }
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 200 300" className="w-full max-w-[260px] mx-auto h-[400px] rounded-xl bg-white/5 border border-white/10">
          {layers.map((l, i) => <rect key={l.n} x="30" y={10 + off + i * HL} width="140" height={HL} fill={l.c} opacity="0.85" />)}
          <path d="M30 10 V290 H170 V10" fill="none" stroke="#e2e8f0" strokeWidth="3" />
          <g style={{ transform: `translateY(${dropped ? rest : -8}px)`, transition: 'transform 1.6s ease-in' }}>
            <circle cx="100" cy="22" r="12" fill="#f8fafc" stroke="#0f2a47" strokeWidth="2" />
          </g>
        </svg>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setDropped(true)} className="rounded-lg bg-cyan px-4 py-2 font-semibold text-navy">Drop object</button>
          <button onClick={() => setDropped(false)} className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20">Reset</button>
        </div>
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Liquids</h2>
        {liquids.map(l => <label key={l.n} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sel.includes(l.n)} onChange={() => toggle(l.n)} /><span className="size-3 rounded-full" style={{ background: l.c }} />{l.n} <span className="text-slate-500">({l.d} kg/m³)</span></label>)}
        <label className="block text-sm font-medium">Object
          <select value={o} onChange={e => { setO(Number(e.target.value)); setDropped(false) }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-normal">
            {objs.map((x, i) => <option key={x.n} value={i}>{x.n} ({x.d} kg/m³)</option>)}</select></label>
      </>}
      readings={<>
        <Reading label="Object density" value={`${objs[o].d} kg/m³`} />
        <Reading label="Liquids" value={`${layers.length}`} />
        <Note>{dropped ? result : 'Choose an object and press Drop.'} An object floats in a liquid denser than itself and sinks in a less dense one. Values are typical; pour slowly in real life so the layers stay separate.</Note>
      </>}
    />
  )
}
