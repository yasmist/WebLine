// Pure physics for a sphere falling from rest, with optional quadratic air drag.
export const CD = 0.47 // drag coefficient of a sphere
export const airDensity = (pKpa: number, tC: number) => (pKpa * 1000) / (287.05 * (tC + 273.15)) // ideal gas, dry air
export interface FallParams { h: number; g: number; radiusM: number; density: number; rhoAir: number; air: boolean }
export function fallModel(p: FallParams) {
  const mass = p.density * (4 / 3) * Math.PI * p.radiusM ** 3
  const area = Math.PI * p.radiusM ** 2
  const vt = p.air ? Math.sqrt((2 * mass * p.g) / (p.rhoAir * CD * area)) : Infinity // terminal velocity
  const T0 = Math.sqrt((2 * p.h) / p.g) // no air: t = sqrt(2h/g)
  // With drag: d(t) = (vt²/g)·ln cosh(g t/vt)  =>  t = (vt/g)·acosh(exp(g h/vt²)), written to avoid overflow
  const x = p.g * p.h / (vt * vt)
  const T = p.air ? (vt / p.g) * (x + Math.log(1 + Math.sqrt(1 - Math.exp(-2 * x)))) : T0
  const at = (t: number) => {
    if (!p.air) return { d: 0.5 * p.g * t * t, v: p.g * t }
    const a = (p.g * t) / vt
    return { d: ((vt * vt) / p.g) * (a + Math.log((1 + Math.exp(-2 * a)) / 2)), v: vt * Math.tanh(a) }
  }
  return { mass, vt, T, T0, at }
}
