import { useEffect, useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'
const M_SODA = 84.007 // g/mol NaHCO3
const ACID = 0.836e-3 // mol acetic acid per mL of 5% vinegar
export default function BakingSoda() {
  const [soda, setSoda] = useState(10); const [vin, setVin] = useState(100); const [t, setT] = useState(0); const [running, setRunning] = useState(false)
  const nS = soda / M_SODA, nA = vin * ACID, n = Math.min(nS, nA)
  const vMax = n * 24.5 // litres of CO2 at 25 °C, 1 atm
  const p = 1 - Math.exp(-t / 3)
  const reset = () => { setRunning(false); setT(0) }
  useEffect(reset, [soda, vin])
  useLoop(running, dt => { setT(x => x + dt); return t + dt < 15 }, () => setRunning(false))
  const gas = vMax * p, foam = Math.min(80, vMax * 25) * Math.sqrt(p * (1 - p)) * 2
  const bubbles = t > 0 && p < 0.99 ? Math.ceil(14 * (1 - p)) : 0
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 300" className="w-full h-[380px] rounded-xl bg-white/5 border border-white/10">
          <rect x="90" y="110" width="120" height="170" rx="8" fill="none" stroke="#cbd5e1" strokeWidth="3" />
          <rect x="93" y="200" width="114" height="78" fill="#7dd3fc" opacity="0.45" />
          <rect x="93" y={200 - foam} width="114" height={foam} fill="#fff" opacity="0.85" />
          {Array.from({ length: bubbles }, (_, i) => {
            const y = 275 - ((t * 0.6 + (i * 0.37) % 1) % 1) * (150 + foam)
            return <circle key={i} cx={102 + ((i * 37) % 96)} cy={y} r={3 + (i % 3) * 2} fill="#fff" opacity="0.8" />
          })}
        </svg>
        <RunButtons running={running} started={t > 0} onStart={() => setRunning(true)} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Reactants</h2>
        <ParameterSlider label="Baking soda (NaHCO₃)" unit="g" value={soda} min={1} max={50} step={1} onChange={setSoda} />
        <ParameterSlider label="Vinegar (5% acetic acid)" unit="mL" value={vin} min={20} max={500} step={10} onChange={setVin} />
        <div className="text-xs text-slate-500">NaHCO₃ + CH₃COOH → CO₂ + H₂O + CH₃COONa (1 : 1). Wear goggles.</div>
      </>}
      readings={<>
        <Reading label="Limiting reagent" value={nS < nA ? 'Baking soda' : nA < nS ? 'Vinegar' : 'Both'} />
        <Reading label="Time" value={`${t.toFixed(1)} s`} />
        <Reading label="CO₂ released" value={`${gas.toFixed(2)} L`} />
        <Reading label="CO₂ possible" value={`${vMax.toFixed(2)} L (${n.toFixed(3)} mol)`} />
        <Note>Left over: {nS > nA ? `${((nS - nA) * M_SODA).toFixed(1)} g baking soda` : `${((nA - nS) * 1000).toFixed(0)} mmol acetic acid`}. The release speed follows a simple exponential model (illustrative); the amounts come from stoichiometry.</Note>
      </>}
    />
  )
}
