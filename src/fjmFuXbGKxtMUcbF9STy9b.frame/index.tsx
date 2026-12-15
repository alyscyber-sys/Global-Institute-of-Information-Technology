import React, { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { SiteHeader } from '../shared/components/SiteHeader'
import { SiteFooter } from '../shared/components/SiteFooter'
import { programmes, colleges, formatUgx } from '../shared/data/institution'
import { Navigate } from '../shared/navigation'

type Props = Partial<typeof args> & { onNavigate?: Navigate; onSelect?: (code: string) => void }
export default function Programmes(props: Props) {
  const { query, state, onNavigate, onSelect } = { ...args, ...props }
  const [search, setSearch] = useState(query)
  const [level, setLevel] = useState('All levels')
  const [college, setCollege] = useState('All colleges')
  const [page, setPage] = useState(1)
  const filtered = programmes.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) && (level === 'All levels' || p.level === level) && (college === 'All colleges' || p.college === college))
  return <div className="min-h-screen bg-paper text-ink">
    <SiteHeader active="programmes" onNavigate={onNavigate} />
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <p className="text-sm text-muted">Study at VHU / Programmes</p>
      <div className="mt-6 max-w-3xl"><h1 className="font-serif text-4xl font-semibold sm:text-5xl">Find your field.</h1><p className="mt-4 text-muted">Explore courses of study, compare requirements and plan your next step. All programme information below is demonstration content.</p></div>
      <div className="mt-9 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-6">
          <label className="block text-sm font-semibold">Programme name<div className="relative mt-2"><Search className="absolute left-3 top-3 h-4 w-4 text-muted"/><input className="field pl-9" value={search} onChange={e => {setSearch(e.target.value); setPage(1)}} placeholder="e.g. Computer science" /></div></label>
          <label className="block text-sm font-semibold">Study level<select className="field mt-2" value={level} onChange={e => {setLevel(e.target.value); setPage(1)}}>{['All levels','Undergraduate','Postgraduate','Diploma','Certificate'].map(l => <option key={l}>{l}</option>)}</select></label>
          <label className="block text-sm font-semibold">College<select className="field mt-2" value={college} onChange={e => {setCollege(e.target.value); setPage(1)}}>{['All colleges', ...colleges].map(l => <option key={l}>{l}</option>)}</select></label>
          <button className="text-sm font-medium text-brand underline" onClick={() => {setSearch('');setLevel('All levels');setCollege('All colleges');setPage(1)}}>Reset filters</button>
          <div className="border-t border-line pt-5 text-sm text-muted">Need guidance?<p className="mt-2">Compare entry requirements before you apply.</p><button onClick={() => onNavigate?.('admissions')} className="mt-3 font-semibold text-brand">Admissions guide →</button></div>
        </aside>
        <section>
          <div className="flex items-center justify-between border-b border-ink pb-4"><p className="font-semibold">{state === 'empty' ? 0 : filtered.length} programmes</p><span className="text-sm text-muted">2026 entry · Sample catalogue</span></div>
          {state === 'loading' ? <p role="status" className="py-16 text-muted">Loading catalogue…</p> : state === 'error' ? <div role="alert" className="py-12">Catalogue unavailable. <button className="text-brand underline" onClick={() => onNavigate?.('programmes')}>Try again</button></div> : filtered.length === 0 || state === 'empty' ? <div className="py-16"><h2 className="text-xl font-semibold">No matching programmes</h2><p className="mt-2 text-muted">Try a broader search or reset the filters.</p></div> : filtered.slice((page-1)*6,page*6).map(p => <button key={p.code} onClick={() => onSelect?.(p.code)} className="group flex w-full items-center justify-between gap-4 border-b border-line py-6 text-left"><div><p className="text-xs font-semibold text-gold">{p.level} · {p.code}</p><h2 className="mt-1 font-serif text-xl font-semibold group-hover:text-brand sm:text-2xl">{p.name}</h2><p className="mt-2 text-sm text-muted">{p.college}</p><p className="mt-3 text-sm">{p.years} years <span className="mx-2 text-line">|</span> {p.mode} <span className="mx-2 text-line">|</span> {formatUgx(p.feesUgx)} / semester</p></div><ArrowRight className="h-5 w-5 shrink-0 text-brand"/></button>)}
          {filtered.length > 6 && <div className="mt-6 flex items-center justify-between text-sm"><button className="btn-secondary disabled:opacity-40" disabled={page===1} onClick={() => setPage(page-1)}>Previous</button><span>Page {page} of {Math.ceil(filtered.length/6)}</span><button className="btn-secondary disabled:opacity-40" disabled={page>=Math.ceil(filtered.length/6)} onClick={() => setPage(page+1)}>Next</button></div>}
        </section>
      </div>
    </main><SiteFooter onNavigate={onNavigate}/>
  </div>
}
export const args = { query: '', state: 'default' }
export const argTypes = { query: { control: 'text' }, state: { control: 'select', options: ['default','loading','empty','error'] } }
