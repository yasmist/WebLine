import { Link } from 'react-router-dom'
import { Atom, BookOpen, Bot, SlidersHorizontal, ArrowRight } from 'lucide-react'
import StatCard from '../components/StatCard'
import { experiments } from '../data/experiments'
const features = [
  { icon: Atom, title: 'Virtual laboratory', text: 'Run a real-time free-fall simulation.', to: '/laboratory' },
  { icon: SlidersHorizontal, title: 'Physical parameters', text: 'Change gravity and height and see the effect.', to: '/laboratory' },
  { icon: BookOpen, title: 'Experiment directory', text: 'Find school experiments with materials and steps.', to: '/experiments' },
  { icon: Bot, title: 'Study assistant', text: 'Ask questions about concepts and procedures.', to: '/assistant' },
]
export default function Home() {
  const count = (s: string) => experiments.filter(e => e.subject === s).length
  const featured = experiments[0]
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-navy via-deep to-teal-900 p-8 text-white">
        <h1 className="text-3xl md:text-5xl font-bold max-w-2xl">Welcome to Virtual Lab. Run science experiments from your browser.</h1>
        <p className="mt-3 max-w-xl text-slate-300">An interactive space for middle and high school students to simulate physics, browse experiments and get help from an assistant.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/laboratory" className="rounded-lg bg-cyan px-5 py-2.5 font-semibold text-navy">Open the laboratory</Link>
          <Link to="/experiments" className="rounded-lg bg-white/10 px-5 py-2.5 hover:bg-white/20">Browse experiments</Link>
        </div>
      </section>
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Experiments" value={experiments.length} /><StatCard label="Physics" value={count('Physics')} />
        <StatCard label="Chemistry" value={count('Chemistry')} /><StatCard label="Biology" value={count('Biology')} />
      </section>
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map(f => (
          <Link key={f.title} to={f.to} className="rounded-xl bg-white border border-slate-200 p-4 hover:border-teal-500 hover:shadow-md transition">
            <f.icon className="text-teal-600" /><h3 className="mt-2 font-bold text-deep">{f.title}</h3><p className="text-sm text-slate-600">{f.text}</p>
          </Link>))}
      </section>
      <section className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col md:flex-row md:items-center gap-3 justify-between">
        <div><div className="text-sm text-teal-700 font-medium">Featured experiment</div><h2 className="text-xl font-bold text-deep">{featured.name}</h2><p className="text-slate-600 text-sm">{featured.description}</p></div>
        <Link to="/laboratory" className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-deep px-4 py-2 text-white">Try it in the lab <ArrowRight size={16} /></Link>
      </section>
    </div>
  )
}
