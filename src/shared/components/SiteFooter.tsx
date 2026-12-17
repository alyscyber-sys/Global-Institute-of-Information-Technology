import React from 'react'
import { Crest } from './Crest'
import { Navigate } from '../navigation'

export function SiteFooter({onNavigate}:{onNavigate?:Navigate}){
 return <footer className="giit-site-footer text-white/75">
  <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
   <div><div className="giit-footer-logo inline-flex max-w-full items-center rounded-md bg-white p-2"><Crest size={48}/></div><p className="mt-4 max-w-xs text-sm leading-6">Connecting knowledge, empowering futures. Practical learning across information technology, business, media and vocational skills.</p><p className="mt-3 text-xs leading-5 text-white/65">Kampala: Haruna Towers, Wandegeya · Jinja: Light Arcade, Plot 80, Main Street.</p><a href="mailto:info@giit.ac.ug" className="mt-3 inline-block text-sm text-white underline">info@giit.ac.ug</a><p className="mt-2 text-xs text-white/55">Telephone details are being confirmed because the public website lists different numbers.</p></div>
   {[
    {title:'Study at GIIT',links:[['Study areas','programmes'],['Admissions','admissions'],['Academic Registry','programmes'],['Applicant guidance','admissions']]},
    {title:'The University',links:[['Information Centre','about']]},
    {title:'Campus services',links:[['Student portal','portal'],['Staff portal','portal'],['Information Centre','about']]}
   ].map(group=><div key={group.title}><p className="text-sm font-semibold text-white">{group.title}</p><ul className="mt-4 space-y-3 text-sm">{group.links.map(([label,to])=><li key={label}><button onClick={()=>onNavigate?.(to as any)} className="text-left transition hover:text-white">{label}</button></li>)}</ul></div>)}
  </div>
  <div className="giit-site-footer-bottom border-t border-white/15"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 py-5 text-xs sm:px-6"><span>© 2026 Global Institute of Information Technology. All rights reserved.</span><span className="text-white/55">Kampala, Uganda</span></div></div>
 </footer>
}
