import React from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { SiteHeader } from '../shared/components/SiteHeader'
import { SiteFooter } from '../shared/components/SiteFooter'
import { programmes, formatUgx } from '../shared/data/institution'
import { Navigate } from '../shared/navigation'

type Props = Partial<typeof args> & { onNavigate?: Navigate }
export default function ProgrammeDetail(props: Props) {
 const { code, international, onNavigate } = { ...args, ...props }
 const p = programmes.find(p=>p.code===code) ?? programmes[0]
 return <div className="min-h-screen bg-paper text-ink"><SiteHeader active="programmes" onNavigate={onNavigate}/><main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
 <button className="flex items-center gap-2 text-sm text-brand" onClick={()=>onNavigate?.('programmes')}><ArrowLeft size={16}/> All programmes</button>
 <div className="mt-8 max-w-4xl"><p className="text-sm font-semibold text-gold">{p.college}</p><h1 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-5xl">{p.name}</h1><p className="mt-5 text-lg text-muted">Build a rigorous foundation in your field through lectures, practical work and a supervised final-year project.</p></div>
 <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]"><section><dl className="grid grid-cols-2 gap-6 border-y border-line py-6 sm:grid-cols-4">{[['Award',p.code],['Duration',`${p.years} years`],['Mode',p.mode],['Intake',p.intake]].map(([k,v])=><div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>)}</dl>
 <h2 className="mt-8 font-serif text-2xl font-semibold">Entry requirements</h2><p className="mt-3 leading-relaxed text-muted">{p.minPoints}. Equivalent qualifications are subject to evaluation by the admissions office.</p><p className="mt-3 text-sm text-muted">{international ? 'International applicants must provide certified equivalence and proof of English proficiency where applicable.' : 'Applicants should prepare certified UCE and UACE transcripts and identification.'}</p>
 <h2 className="mt-8 font-serif text-2xl font-semibold">What to expect</h2><ul className="mt-3 list-disc space-y-3 pl-5 text-muted"><li>Foundational study followed by progressively specialized modules.</li><li>Practical projects, collaborative learning and supervised research.</li><li>Academic advising and access to university learning resources.</li></ul><div className="mt-8 border-t border-line pt-6 text-xs text-muted">Demonstration catalogue · Updated 12 March 2026. Requirements and fees require institutional approval before publication.</div></section>
 <aside className="h-fit rounded-lg bg-brand p-6 text-white"><h2 className="font-serif text-2xl font-semibold">Plan your application</h2><p className="mt-6 text-sm text-white/75">Indicative tuition / semester</p><p className="mt-1 text-3xl font-semibold">{formatUgx(p.feesUgx)}</p><p className="mt-3 text-sm leading-relaxed text-white/75">Demonstration fee only. Functional fees, accommodation and other charges are not included.</p><button className="mt-7 flex w-full items-center justify-between rounded-md bg-white px-4 py-3 font-semibold text-brand" onClick={()=>onNavigate?.('admissions',p.code)}>Application guide <ArrowRight size={18}/></button><button className="mt-4 w-full py-2 text-sm underline" onClick={()=>onNavigate?.('contact',p.college)}>Contact the college</button></aside></div>
 </main><SiteFooter onNavigate={onNavigate}/></div>
}
export const args = { code: 'BSCS', international: false }
export const argTypes = { code: { control: 'text' }, international: { control: 'boolean' } }
