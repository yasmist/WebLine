import PhysicsSimulation from '../simulations/PhysicsSimulation'
export default function Laboratory() {
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-deep">Virtual Laboratory: Free Fall</h1>
        <p className="text-slate-600">Set the height and gravity, then press Start. Values are computed from t = √(2h/g), v = g·t and d = ½·g·t².</p></div>
      <PhysicsSimulation />
    </div>
  )
}
