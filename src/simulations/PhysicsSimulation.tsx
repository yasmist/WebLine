import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { Play, Pause, RotateCcw, CloudSun } from 'lucide-react'
import ParameterSlider from '../components/ParameterSlider'
import { materials } from '../data/materials'
import { airDensity, fallModel } from './freeFall'

const PLANETS = [
  { name: 'Earth', g: 9.81 }, { name: 'Moon', g: 1.62 }, { name: 'Mars', g: 3.71 }, { name: 'Jupiter', g: 24.79 },
]

export default function PhysicsSimulation() {
  const [h, setH] = useState(20)
  const [g, setG] = useState(9.81)
  const [temp, setTemp] = useState(20)
  const [pressure, setPressure] = useState(101.3)
  const [t, setT] = useState(0)
  const [air, setAir] = useState(true)
  const [mat, setMat] = useState(1)
  const [radiusCm, setRadiusCm] = useState(5)
  const [wx, setWx] = useState('')
  const [running, setRunning] = useState(false)
  const raf = useRef(0)
  const last = useRef(0)
  const rhoAir = airDensity(pressure, temp)
  const model = useMemo(() => fallModel({ h, g, radiusM: radiusCm / 100, density: materials[mat].density, rhoAir, air }), [h, g, radiusCm, mat, rhoAir, air])
  const T = model.T

  const reset = useCallback(() => { setRunning(false); setT(0) }, [])
  // Changing height or gravity invalidates the current run.
  useEffect(() => { reset() }, [h, g, radiusCm, mat, rhoAir, air, reset])

  useEffect(() => {
    if (!running) return
    last.current = performance.now()
    const tick = (now: number) => {
      const dt = (now - last.current) / 1000
      last.current = now
      let done = false
      setT(prev => {
        const next = prev + dt
        if (next >= T) { done = true; return T }
        return next
      })
      if (done) setRunning(false)
      else raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [running, T])

  const state = model.at(t)
  const d = Math.min(state.d, h)
  const v = state.v
  const remaining = Math.max(h - d, 0)
  const finished = t >= T
  const pct = (d / h) * 100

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
  const start = () => { if (finished) setT(0); setRunning(true) }

  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-4">
      <div className="rounded-2xl bg-gradient-to-b from-navy to-deep p-4 text-white">
        <div className="relative h-[420px] rounded-xl bg-white/5 border border-white/10 overflow-hidden">
          {[0, 25, 50, 75, 100].map(p => (
            <div key={p} className="absolute left-0 right-0 flex items-center text-[11px] text-cyan/70" style={{ top: `calc(${p}% - ${p === 100 ? 1 : 0}px)` }}>
              <span className="w-14 pl-2">{(h - (h * p) / 100).toFixed(1)} m</span><span className="flex-1 border-t border-dashed border-white/15" />
            </div>
          ))}
          <div className="absolute left-1/2 -translate-x-1/2 size-9 rounded-full bg-gradient-to-br from-cyan to-teal shadow-[0_0_24px_#22d3ee88]"
               style={{ top: `calc((100% - 36px) * ${pct / 100})` }} aria-label="falling object" />
          <div className="absolute bottom-0 inset-x-0 h-2 bg-teal-400/60" />
        </div>
        <div className="mt-4 flex gap-2">
          {running
            ? <button onClick={() => setRunning(false)} className="flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 font-medium hover:bg-white/25"><Pause size={16} />Pause</button>
            : <button onClick={start} className="flex items-center gap-2 rounded-lg bg-cyan px-4 py-2 font-semibold text-navy hover:bg-cyan/90"><Play size={16} />{finished ? 'Run again' : t > 0 ? 'Resume' : 'Start'}</button>}
          <button onClick={reset} className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20"><RotateCcw size={16} />Reset</button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
          <h2 className="font-bold text-lg">Parameters</h2>
          <ParameterSlider label="Initial height" unit="m" value={h} min={1} max={100} step={1} onChange={setH} />
          <ParameterSlider label="Gravity" unit="m/s²" value={g} min={0.5} max={30} step={0.01} onChange={setG} />
          <div className="flex flex-wrap gap-1">
            {PLANETS.map(p => <button key={p.name} onClick={() => setG(p.g)} className={`text-xs rounded-full px-3 py-1 border ${g === p.g ? 'bg-deep text-white border-deep' : 'border-slate-300 hover:bg-slate-100'}`}>{p.name}</button>)}
          </div>
          <div className="border-t pt-3 space-y-3">
            <label className="block text-sm font-medium">Object material
              <select value={mat} onChange={e => setMat(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-normal">
                {materials.map((m, i) => <option key={m.name} value={i}>{m.name} ({m.density} kg/m³)</option>)}
              </select></label>
            <ParameterSlider label="Sphere radius" unit="cm" value={radiusCm} min={1} max={20} step={0.5} onChange={setRadiusCm} note={`Mass: ${model.mass < 1 ? (model.mass * 1000).toFixed(1) + ' g' : model.mass.toFixed(2) + ' kg'}`} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={air} onChange={e => setAir(e.target.checked)} />Include air resistance</label>
          </div>
          <div className="border-t pt-3 space-y-3">
            <div className="text-xs text-slate-500">Temperature and pressure set the air density ({rhoAir.toFixed(3)} kg/m³), which changes the drag on the object. Without air resistance they have no effect.</div>
            <ParameterSlider label="Temperature" unit="°C" value={temp} min={-20} max={50} step={1} onChange={setTemp} />
            <ParameterSlider label="Pressure" unit="kPa" value={pressure} min={10} max={200} step={0.1} onChange={setPressure} />
            <button onClick={loadWeather} className="flex items-center gap-2 text-xs rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"><CloudSun size={14} />Use real local weather</button>
            {wx && <div className="text-xs text-slate-500">{wx}</div>}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 grid grid-cols-2 gap-3 text-sm">
          <Reading label="Elapsed time" value={`${t.toFixed(2)} s`} />
          <Reading label="Velocity" value={`${v.toFixed(2)} m/s`} />
          <Reading label="Distance fallen" value={`${d.toFixed(2)} m`} />
          <Reading label="Remaining height" value={`${remaining.toFixed(2)} m`} />
          <div className="col-span-2 rounded-lg bg-teal-50 p-3 text-teal-900">
            Theoretical fall time without air: <b>t = √(2h/g) = {model.T0.toFixed(2)} s</b>
            {air && <><br />With air resistance: <b>{T.toFixed(2)} s</b>, terminal velocity <b>{model.vt.toFixed(1)} m/s</b></>}
          </div>
        </div>
      </div>
    </div>
  )
}
function Reading({ label, value }: { label: string; value: string }) {
  return <div><div className="text-slate-500">{label}</div><div className="font-display text-xl font-bold text-deep">{value}</div></div>
}
