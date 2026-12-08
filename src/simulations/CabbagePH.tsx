import { useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note } from './ui'
const stops: [number, string][] = [[1, '#d6264a'], [3, '#e0457b'], [5, '#a35ca5'], [7, '#7a5fb0'], [8, '#5b6fd0'], [9, '#3f86c9'], [10, '#2aa59b'], [12, '#7fc46a'], [13, '#d8cf4a']]
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
function colorAt(pH: number) {
  if (pH <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) if (pH <= stops[i][0]) {
    const [p0, c0] = stops[i - 1], [p1, c1] = stops[i]; const f = (pH - p0) / (p1 - p0); const a = rgb(c0), b = rgb(c1)
    return `rgb(${a.map((x, j) => Math.round(x + (b[j] - x) * f)).join(',')})`
  }
  return stops[stops.length - 1][1]
}
const presets = [['Lemon juice', 2.2], ['Vinegar', 2.9], ['Pure water', 7], ['Baking soda solution', 8.3], ['Soapy water', 10], ['Ammonia cleaner', 11.5]] as const
export default function CabbagePH() {
  const [pH, setPH] = useState(7)
  const kind = pH < 6.5 ? 'Acidic' : pH > 7.5 ? 'Basic' : 'Neutral'
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 260" className="w-full h-[300px] rounded-xl bg-white/5 border border-white/10">
          <path d="M80 70 L220 70 L200 230 L100 230 Z" fill="none" stroke="#cbd5e1" strokeWidth="3" />
          <path d="M86 110 L214 110 L198 226 L102 226 Z" fill={colorAt(pH)} />
        </svg>
        <div className="mt-4 relative h-5 rounded-full" style={{ background: `linear-gradient(to right, ${stops.map(([p, c]) => `${c} ${(p / 14) * 100}%`).join(',')})` }}>
          <div className="absolute -top-1 h-7 w-1 bg-white rounded" style={{ left: `${(pH / 14) * 100}%` }} />
        </div>
        <div className="flex justify-between text-xs text-slate-300 mt-1"><span>pH 0</span><span>7</span><span>14</span></div>
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Test substance</h2>
        <div className="flex flex-wrap gap-1">{presets.map(([n, v]) => <button key={n} onClick={() => setPH(v)} className={`text-xs rounded-full px-3 py-1 border ${pH === v ? 'bg-deep text-white border-deep' : 'border-slate-300 hover:bg-slate-100'}`}>{n}</button>)}</div>
        <ParameterSlider label="pH of the solution" unit="" value={pH} min={0} max={14} step={0.1} onChange={setPH} />
      </>}
      readings={<>
        <Reading label="pH" value={pH.toFixed(1)} />
        <Reading label="Type" value={kind} />
        <Reading label="[H⁺]" value={`${(10 ** -pH).toExponential(1)} mol/L`} />
        <Note>Red cabbage contains anthocyanins that change color with pH: red to pink when acidic, purple near neutral, blue to green when basic. Colors and preset pH values are approximate. Never taste test substances.</Note>
      </>}
    />
  )
}
