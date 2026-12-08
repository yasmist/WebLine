import { useEffect, useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'
// Illustrative model: potato cells are roughly isotonic with 0.9% salt water. Final mass change is
// about +10% in pure water and tends toward -10% in very salty water; it approaches that value with a 30 min time constant.
const dInf = (c: number) => (10 * (0.9 - c)) / (0.9 + c)
export default function PotatoOsmosis() {
  const [c, setC] = useState(0); const [t, setT] = useState(0); const [running, setRunning] = useState(false)
  const dm = (tt: number) => dInf(c) * (1 - Math.exp(-tt / 30))
  const reset = () => { setRunning(false); setT(0) }
  useEffect(reset, [c])
  useLoop(running, dt => { setT(x => Math.min(120, x + dt * 20)); return t + dt * 20 < 120 }, () => setRunning(false))
  const d = dm(t); const mass = 10 * (1 + d / 100); const len = 50 * (1 + d / 200)
  const pts = Array.from({ length: 25 }, (_, i) => `${30 + (i * 5 / 120) * 260},${80 - dm(i * 5) * 4}`).join(' ')
  const state = Math.abs(d) < 0.3 ? 'Balanced' : d > 0 ? 'Water enters the potato' : 'Water leaves the potato'
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 140" className="w-full rounded-xl bg-white/5 border border-white/10">
          <rect x="20" y="30" width="260" height="100" fill="#7dd3fc" opacity="0.3" />
          <rect x="50" y="60" width="200" height="18" fill="none" stroke="#94a3b8" strokeDasharray="4" />
          <g transform={`rotate(${d < 0 ? Math.min(25, -d * 3) : 0} 50 69)`}><rect x="50" y="60" width={len * 4} height="18" fill="#e6cf8f" /></g>
          <text x="20" y="20" fill="#e2e8f0" fontSize="11">Dashed outline = starting size ({state.toLowerCase()})</text>
        </svg>
        <svg viewBox="0 0 300 160" className="w-full mt-3 rounded-xl bg-white/5 border border-white/10">
          <line x1="30" y1="80" x2="290" y2="80" stroke="#94a3b8" /><line x1="30" y1="10" x2="30" y2="150" stroke="#94a3b8" />
          <polyline points={pts} fill="none" stroke="#22d3ee" strokeWidth="2" />
          <circle cx={30 + (t / 120) * 260} cy={80 - d * 4} r="4" fill="#fff" />
          <text x="34" y="20" fill="#cbd5e1" fontSize="10">Mass change (%)</text><text x="230" y="95" fill="#cbd5e1" fontSize="10">time (min)</text>
        </svg>
        <RunButtons running={running} started={t > 0} onStart={() => { if (t >= 120) setT(0); setRunning(true) }} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Solution</h2>
        <ParameterSlider label="Salt concentration" unit="%" value={c} min={0} max={6} step={0.1} onChange={setC} note="0% = pure water, 0.9% ≈ balanced, 5%+ = very salty" />
        <ParameterSlider label="Time in solution" unit="min" value={Math.round(t)} min={0} max={120} step={1} onChange={v => { setRunning(false); setT(v) }} />
      </>}
      readings={<>
        <Reading label="Mass" value={`${mass.toFixed(2)} g`} />
        <Reading label="Change" value={`${d >= 0 ? '+' : ''}${d.toFixed(1)}%`} />
        <Reading label="Length" value={`${len.toFixed(1)} mm`} />
        <Reading label="Strip" value={d < -3 ? 'Limp' : d > 3 ? 'Firm' : 'Normal'} />
        <Note>{state}. Water moves through the cell membranes toward the side with the higher solute concentration (osmosis). The curve is an illustrative model matching typical class results; your measurements will differ.</Note>
      </>}
    />
  )
}
