import { useMemo, useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note } from './ui'
const OPT: Record<number, number> = { 40: 35, 100: 55, 400: 70 } // best focus for each magnification
const FOV: Record<number, number> = { 40: 4.5, 100: 1.8, 400: 0.45 } // field of view in mm (field number 18)
export default function OnionCells() {
  const [mag, setMag] = useState(100); const [stain, setStain] = useState(true); const [focus, setFocus] = useState(20)
  const u = (mag / 40) * 5, w = u * 3, h = u // cell ≈ 0.22 mm × 0.07 mm at the field of view scale
  const cells = useMemo(() => {
    const out: { k: string; x: number; y: number; nx: number }[] = []
    for (let r = -1; r * h < 300; r++) for (let c = -1; c * w < 300; c++) {
      const x = c * w + (r & 1 ? w / 2 : 0); out.push({ k: `${r},${c}`, x, y: r * h, nx: x + w * (0.3 + (0.4 * (((r * 7 + c * 13) % 10 + 10) % 10)) / 10) })
    }
    return out
  }, [w, h])
  const blur = Math.abs(focus - OPT[mag]) / 6
  const showNuc = (stain && mag >= 100) || mag === 400
  return (
    <SimLayout
      view={
        <svg viewBox="0 0 300 300" className="w-full max-w-[420px] mx-auto rounded-xl bg-black/40 border border-white/10">
          <defs><clipPath id="fov"><circle cx="150" cy="150" r="146" /></clipPath></defs>
          <circle cx="150" cy="150" r="146" fill="#f8fafc" />
          <g clipPath="url(#fov)"><g style={{ filter: `blur(${blur}px)` }}>
            {cells.map(c => <g key={c.k}>
              <rect x={c.x} y={c.y} width={w} height={h} fill={stain ? '#f7e3b0' : '#eef2f5'} stroke={stain ? '#b8863b' : '#9aa5b1'} strokeWidth={Math.max(0.5, u / 10)} />
              {showNuc && <circle cx={c.nx} cy={c.y + h / 2} r={h * 0.18} fill="#8b4513" opacity={stain ? 0.9 : 0.2} />}
            </g>)}
          </g></g>
          <circle cx="150" cy="150" r="146" fill="none" stroke="#0f2a47" strokeWidth="6" />
        </svg>}
      controls={<>
        <h2 className="font-bold text-lg">Microscope</h2>
        <div><div className="text-sm font-medium mb-1">Magnification</div>
          <div className="flex gap-2">{[40, 100, 400].map(m => <button key={m} onClick={() => setMag(m)} className={`rounded-full px-3 py-1 text-sm border ${mag === m ? 'bg-deep text-white border-deep' : 'border-slate-300 hover:bg-slate-100'}`}>{m}×</button>)}</div></div>
        <ParameterSlider label="Fine focus" unit="" value={focus} min={0} max={100} step={1} onChange={setFocus} note={blur < 0.8 ? 'Image in focus' : 'Turn the knob until the image is sharp'} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={stain} onChange={e => setStain(e.target.checked)} />Add iodine stain</label>
      </>}
      readings={<>
        <Reading label="Magnification" value={`${mag}×`} />
        <Reading label="Field of view" value={`${FOV[mag]} mm`} />
        <Note>Cell walls form a brick pattern; each cell is roughly 0.2 mm long. Iodine stains the nucleus brown. The nucleus is only visible at 100× and above (faintly without stain at 400×). Cells are drawn as a simplified pattern, not a photograph.</Note>
      </>}
    />
  )
}
