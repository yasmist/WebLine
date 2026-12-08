import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { CloudSun } from 'lucide-react'
import ParameterSlider from '../components/ParameterSlider'
import { materials } from '../data/materials'
import { airDensity, fallModel, advance, CD, type BallState } from './freeFall'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'

const PLANETS = [{ name: 'Earth', g: 9.81 }, { name: 'Moon', g: 1.62 }, { name: 'Mars', g: 3.71 }, { name: 'Jupiter', g: 24.79 }]
const fresh = (): BallState => ({ t: 0, d: 0, v: 0, n: 0, rest: false })

export default function PhysicsSimulation() {
  const [h, setH] = useState(20); const [g, setG] = useState(9.81)
  const [temp, setTemp] = useState(20); const [pressure, setPressure] = useState(101.3)
  const [air, setAir] = useState(true); const [mat, setMat] = useState(1)
  const [radiusCm, setRadiusCm] = useState(5); const [e, setE] = useState(materials[1].restitution)
  const [wx, setWx] = useState(''); const [running, setRunning] = useState(false)
  const s = useRef<BallState>(fresh()); const [view, setView] = useState<BallState>(fresh())
  const rhoAir = airDensity(pressure, temp)
  const model = useMemo(() => fallModel({ h, g, radiusM: radiusCm / 100, density: materials[mat].density, rhoAir, air }), [h, g, radiusCm, mat, rhoAir, air])
  const k = air ? (0.5 * rhoAir * CD * Math.PI * (radiusCm / 100) ** 2) / model.mass : 0

  const reset = useCallback(() => { setRunning(false); s.current = fresh(); setView(fresh()) }, [])
  useEffect(() => { reset() }, [h, g, radiusCm, mat, e, rhoAir, air, reset])
  useLoop(running, dt => { advance(s.current, dt, g, k, h, e); setView({ ...s.current }); return !s.current.rest }, () => setRunning(false))
  const start = () => { if (s.current.rest) reset(); setRunning(true) }

  const loadWeather = () => {
    if (!navigator.geolocation) { setWx('Location is not available in this browser.'); return }
    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&current=temperature_2m,surface_pressure`)
        const c = (await r.json()).current
        setTemp(Math.min(50, Math.max(-20, Math.round(c.temperature_2m))))
        setPressure(Math.min(200, Math.max(10, Math.round(c.surface_pressure) / 10)))
        setWx(`Loaded: ${c.temperature_2m} °C, ${(c.surface_pressure / 10).toFixed(1)} kPa (Open-Meteo)`)
      } catch { setWx('Weather service unavailable. Keep the manual values.') }
    }, () => setWx('Location denied. Keep the manual values.'))
  }
  const pct = view.d / h
  return (
    <SimLayout
      view={<>
        <div className="relative h-[420px] rounded-xl bg-white/5 border border-white/10 overflow-hidden">
          {[0, 25, 50, 75, 100].map(p => (
            <div key={p} className="absolute left-0 right-0 flex items-center text-[11px] text-cyan/70" style={{ top: `${p}%` }}>
              <span className="w-14 pl-2">{(h - (h * p) / 100).toFixed(1)} m</span><span className="flex-1 border-t border-dashed border-white/15" />
            </div>))}
          <div className="absolute left-1/2 size-9 -ml-[18px] rounded-full bg-gradient-to-br from-cyan to-teal shadow-[0_0_24px_#22d3ee88]" style={{ top: `calc((100% - 36px) * ${pct})` }} aria-label="falling object" />
          <div className="absolute bottom-0 inset-x-0 h-2 bg-teal-400/60" />
        </div>
        <RunButtons running={running} started={view.t > 0 && !view.rest} onStart={start} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Parameters</h2>
        <ParameterSlider label="Initial height" unit="m" value={h} min={1} max={100} step={1} onChange={setH} />
        <ParameterSlider label="Gravity" unit="m/s²" value={g} min={0.5} max={30} step={0.01} onChange={setG} />
        <div className="flex flex-wrap gap-1">{PLANETS.map(p => <button key={p.name} onClick={() => setG(p.g)} className={`text-xs rounded-full px-3 py-1 border ${g === p.g ? 'bg-deep text-white border-deep' : 'border-slate-300 hover:bg-slate-100'}`}>{p.name}</button>)}</div>
        <div className="border-t pt-3 space-y-3">
          <label className="block text-sm font-medium">Object material
            <select value={mat} onChange={ev => { const i = Number(ev.target.value); setMat(i); setE(materials[i].restitution) }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-normal">
              {materials.map((m, i) => <option key={m.name} value={i}>{m.name} ({m.density} kg/m³)</option>)}</select></label>
          <ParameterSlider label="Sphere radius" unit="cm" value={radiusCm} min={1} max={20} step={0.5} onChange={setRadiusCm} note={`Mass: ${model.mass < 1 ? (model.mass * 1000).toFixed(1) + ' g' : model.mass.toFixed(2) + ' kg'}`} />
          <ParameterSlider label="Bounciness (restitution)" unit="" value={e} min={0} max={0.95} step={0.05} onChange={setE} note="0 = no bounce. Each impact keeps e × the impact speed; without air the rebound height is e² × the drop height. Material values are indicative." />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={air} onChange={ev => setAir(ev.target.checked)} />Include air resistance</label>
        </div>
        <div className="border-t pt-3 space-y-3">
          <div className="text-xs text-slate-500">Temperature and pressure set the air density ({rhoAir.toFixed(3)} kg/m³), which changes the drag. Without air resistance they have no effect.</div>
          <ParameterSlider label="Temperature" unit="°C" value={temp} min={-20} max={50} step={1} onChange={setTemp} />
          <ParameterSlider label="Pressure" unit="kPa" value={pressure} min={10} max={200} step={0.1} onChange={setPressure} />
          <button onClick={loadWeather} className="flex items-center gap-2 text-xs rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"><CloudSun size={14} />Use real local weather</button>
          {wx && <div className="text-xs text-slate-500">{wx}</div>}
        </div>
      </>}
      readings={<>
        <Reading label="Elapsed time" value={`${view.t.toFixed(2)} s`} />
        <Reading label="Speed" value={`${Math.abs(view.v).toFixed(2)} m/s`} />
        <Reading label="Height above ground" value={`${(h - view.d).toFixed(2)} m`} />
        <Reading label="Impacts" value={`${view.n}${view.rest ? ' (at rest)' : ''}`} />
        <Note>First impact without air: <b>t = √(2h/g) = {model.T0.toFixed(2)} s</b>
          {air && <><br />With air resistance: <b>{model.T.toFixed(2)} s</b>, terminal velocity <b>{model.vt.toFixed(1)} m/s</b></>}</Note>
      </>}
    />
  )
}
