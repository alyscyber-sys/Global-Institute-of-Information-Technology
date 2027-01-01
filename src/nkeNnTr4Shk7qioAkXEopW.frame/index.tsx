import React, { useEffect, useState } from 'react'
import { ArrowRight, Search, GraduationCap, BookOpen, FlaskConical, CalendarDays, Newspaper, Users, Laptop, Building2, ChevronRight } from 'lucide-react'
import { SiteHeader } from '../shared/components/SiteHeader'
import { SiteFooter } from '../shared/components/SiteFooter'
import { Navigate } from '../shared/navigation'

type Props = Partial<typeof args> & { onNavigate?: Navigate; onSearchProgrammes?: (query: string) => void }

const schools = [
 {name:'Computing & Information Technology', short:'Computing & IT', icon:Laptop, areas:['Computer Science','Software Engineering','Information Systems','Cybersecurity','Data Science']},
 {name:'Engineering & Technology',short:'Engineering',icon:Building2,areas:['Computer Engineering','Telecommunications','Electrical Engineering','Network Engineering']},
 {name:'Business & Management',short:'Business',icon:Users,areas:['Business Administration','Accounting','Finance','Entrepreneurship','Project Management']},
 {name:'Digital Media & Innovation',short:'Digital Media',icon:BookOpen,areas:['Multimedia','UI/UX Design','Digital Marketing','Creative Technology']},
 {name:'Applied Sciences & Research',short:'Applied Sciences',icon:FlaskConical,areas:['Artificial Intelligence','Applied Mathematics','Scientific Computing','Research']}
]

export default function Home({onNavigate,onSearchProgrammes}:Props) {
 const [query,setQuery]=useState('')
 const [finder,setFinder]=useState('Prospective student')
 const [keyword,setKeyword]=useState('')
 const [latestNews,setLatestNews]=useState<Array<{id:string;slug:string;headline:string;summary:string;published_at:string;category_name?:string;featured_image_id?:string|null}>>([])
 useEffect(()=>{let active=true;const load=async()=>{try{const r=await fetch('/api/public/news?limit=3&offset=0',{cache:'no-store'});if(!r.ok)return;const data=await r.json();if(active)setLatestNews(Array.isArray(data.articles)?data.articles.slice(0,3):[])}catch{}};void load();const timer=window.setInterval(()=>{if(document.visibilityState==='visible')void load()},30000);window.addEventListener('focus',load);return()=>{active=false;window.clearInterval(timer);window.removeEventListener('focus',load)}},[])
 const submitSearch=(e:React.FormEvent)=>{e.preventDefault();onSearchProgrammes?.(query);onNavigate?.('programmes')}
 const findInfo=()=>{ if(finder==='Prospective student') onNavigate?.('admissions'); else if(finder==='Current student'||finder==='Staff member') onNavigate?.('portal'); else if(finder==='Researcher or partner') onNavigate?.('research'); else onNavigate?.('contact',keyword) }
 return <div className="min-h-screen bg-paper text-ink">
  <SiteHeader active="home" onNavigate={onNavigate}/>
  <section className="giit-home-hero relative isolate min-h-[570px] overflow-hidden sm:min-h-[640px]">
   <img src={HERO} alt="University students walking through a green campus" className="absolute inset-0 -z-20 h-full w-full object-cover"/>
   <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#170d2a]/95 via-[#211238]/75 to-[#211238]/20"/>
   <div className="mx-auto flex min-h-[570px] max-w-7xl flex-col justify-center px-4 py-16 sm:min-h-[640px] sm:px-8">
    <p className="text-xs font-bold uppercase tracking-[.24em] text-[#F28C28]">Global Institute of Information Technology · Kampala</p>
    <h1 className="mt-5 max-w-4xl font-serif text-4xl font-semibold leading-[1.08] text-white sm:text-6xl lg:text-7xl">Learn boldly.<br/><span className="text-[#F28C28]">Build what’s next.</span></h1>
    <p className="mt-6 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">A technology-driven university community connecting knowledge, practical skills, research and the opportunities shaping tomorrow.</p>
    <div className="mt-8 flex flex-wrap gap-3">
     <button onClick={()=>onNavigate?.('programmes')} className="inline-flex items-center gap-3 rounded-md bg-[#F28C28] px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#df7616]">Explore study areas <ArrowRight size={17}/></button>
     <button onClick={()=>onNavigate?.('admissions')} className="rounded-md border border-white/60 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20">Admissions information</button>
    </div>
    <form onSubmit={submitSearch} className="mt-10 flex max-w-2xl flex-col gap-2 rounded-xl bg-white p-2 shadow-2xl sm:flex-row">
     <label className="flex min-w-0 flex-1 items-center gap-3 px-3"><Search className="h-5 w-5 shrink-0 text-[#32145F]"/><span className="sr-only">Search study areas and programmes</span><input value={query} onChange={e=>setQuery(e.target.value)} className="w-full border-0 bg-transparent py-3 text-sm text-slate-900 outline-none placeholder:text-slate-500" placeholder="What would you like to study?"/></label>
     <button className="rounded-md bg-[#32145F] px-6 py-3 text-sm font-semibold text-white">Search programmes</button>
    </form>
   </div>
  </section>
  <section className="border-b border-line bg-surface">
   <div className="mx-auto grid max-w-7xl divide-y divide-line px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-8 lg:grid-cols-4 lg:divide-x">
    {[
     {title:'Future students',body:'Explore study areas and admission guidance',icon:GraduationCap,to:'programmes' as const},
     {title:'Current students',body:'Access learning and campus services',icon:BookOpen,to:'portal' as const},
     {title:'Staff & faculty',body:'Open your institutional workspace',icon:Users,to:'portal' as const},
     {title:'Research & partnerships',body:'Connect ideas, expertise and impact',icon:FlaskConical,to:'research' as const}
    ].map(x=><button key={x.title} onClick={()=>onNavigate?.(x.to)} className="group flex items-center gap-4 py-6 text-left sm:px-5 lg:first:pl-0"><span className="rounded-lg bg-brand-soft p-3 text-brand"><x.icon size={22}/></span><span className="min-w-0 flex-1"><span className="block font-semibold">{x.title}</span><span className="mt-1 block text-sm text-muted">{x.body}</span></span><ChevronRight className="h-4 w-4 text-muted group-hover:text-brand"/></button>)}
   </div>
  </section>
<section className="border-y border-line bg-surface">
   <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-8 md:grid-cols-2">
    <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28C28]">Happening at GIIT</p><h2 className="mt-3 font-serif text-2xl font-semibold">Latest campus stories & announcements</h2><p className="mt-3 text-sm leading-6 text-muted">Read the latest official GIIT announcements, campus reports and community stories. Select any headline or image to open the complete report.</p><button onClick={()=>onNavigate?.('news')} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand">Browse all GIIT news <ArrowRight size={15}/></button></div>
    <div className="rounded-xl border border-line bg-paper p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Newspaper className="h-6 w-6 text-brand"/><h3 className="font-semibold">Latest from GIIT News</h3></div><button onClick={()=>onNavigate?.('news')} className="shrink-0 text-xs font-semibold text-brand hover:underline">All news <ArrowRight size={13} className="ml-1 inline"/></button></div>{latestNews.length>0?<div className="divide-y divide-line">{latestNews.map((story,i)=><article key={story.id||story.slug} className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[112px_1fr]"><a href={"/?news="+encodeURIComponent(story.slug)} aria-label={"Read full story: "+story.headline} className="block text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28C28]">{story.featured_image_id?<img src={'/api/public/news/media/'+story.featured_image_id} alt={story.headline} loading="lazy" className="h-24 w-full rounded-lg object-cover"/>:<div className="grid h-24 place-items-center rounded-lg bg-brand/10"><Newspaper className="h-7 w-7 text-brand/50"/></div>}</a><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#B76A19]">{story.category_name||'GIIT News'}{i===0?' · LATEST':''}</p><a href={"/?news="+encodeURIComponent(story.slug)} className="mt-1 block text-left font-serif text-lg font-semibold leading-6 text-ink hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28C28]">{story.headline}</a><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{story.summary}</p><a href={"/?news="+encodeURIComponent(story.slug)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-[#F28C28]">Read full story <ArrowRight size={13}/></a><p className="mt-2 text-[10px] text-muted">{new Intl.DateTimeFormat('en-UG',{day:'numeric',month:'short',year:'numeric'}).format(new Date(story.published_at))}</p></div></article>)}</div>:<><h3 className="mt-2 font-semibold">University news</h3><p className="mt-2 text-sm leading-6 text-muted">New campus announcements and stories will appear here immediately after publication.</p></>}</div>
   </div>
  </section>

  <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-20">
   <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28C28]">Discover GIIT</p><h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">Explore our academic communities</h2><p className="mt-3 max-w-2xl text-muted">Explore the proposed academic schools and subject areas shaping GIIT’s academic vision.</p></div><button onClick={()=>onNavigate?.('programmes')} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">Explore study areas <ArrowRight size={16}/></button></div>
   <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {schools.map((s,i)=><button key={s.name} onClick={()=>onNavigate?.('programmes',s.name)} className="group rounded-xl border border-line bg-surface p-6 text-left transition hover:-translate-y-1 hover:border-brand hover:shadow-lg"><div className="flex items-center justify-between"><span className="rounded-lg bg-brand-soft p-3 text-brand"><s.icon size={24}/></span><span className="text-xs font-semibold text-muted">0{i+1}</span></div><h3 className="mt-5 font-serif text-xl font-semibold group-hover:text-brand">{s.name}</h3><ul className="mt-4 flex flex-wrap gap-2">{s.areas.slice(0,4).map(a=><li key={a} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">{a}</li>)}</ul><span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand">Explore areas <ArrowRight size={15}/></span></button>)}
   </div>
   <p className="mt-5 text-xs leading-5 text-muted">Academic schools and subject areas shown are part of GIIT’s proposed academic framework. They are not represented as accredited or currently open programmes. Official programme availability will be published by the Academic Registry.</p>
  </section>
  <section className="border-y border-line bg-surface">
   <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-8 lg:grid-cols-2">
    <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28C28]">Flexible learning</p><h2 className="mt-3 font-serif text-3xl font-semibold">Study around your goals and schedule.</h2><p className="mt-4 text-sm leading-7 text-muted">GIIT's public information describes day, evening, weekend, face-to-face, blended online and self-study options. Availability depends on the specific programme, campus and intake; confirm the approved delivery mode with Admissions before applying.</p><div className="mt-5 flex flex-wrap gap-2">{['Day','Evening','Weekend','Face-to-face','Blended online','Self-study'].map(x=><span key={x} className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium">{x}</span>)}</div></div>
    <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28C28]">Find GIIT</p><h2 className="mt-3 font-serif text-3xl font-semibold">Campus and study locations.</h2><div className="mt-5 grid gap-3 sm:grid-cols-2"><article className="rounded-xl border border-line bg-paper p-5"><Building2 className="text-brand"/><h3 className="mt-3 font-semibold">Kampala</h3><p className="mt-2 text-sm leading-6 text-muted">Haruna Towers, Wandegeya, Kampala.</p></article><article className="rounded-xl border border-line bg-paper p-5"><Building2 className="text-brand"/><h3 className="mt-3 font-semibold">Jinja</h3><p className="mt-2 text-sm leading-6 text-muted">Light Arcade, Plot 80, Main Street, Jinja City.</p></article></div><button onClick={()=>onNavigate?.('contact')} className="mt-5 text-sm font-semibold text-brand">Campus information & contacts <ArrowRight size={15} className="inline"/></button></div>
   </div>
  </section>
  <section className="bg-brand text-white">
   <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:py-20">
    <div className="order-2 lg:order-1"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28C28]">Research · Innovation · Enterprise</p><h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">Ideas with the power to make a difference.</h2><p className="mt-5 max-w-xl leading-7 text-white/75">GIIT’s vision brings technology, applied science and enterprise together to address real challenges. Discover our research ambitions, innovation culture and opportunities to collaborate.</p><button onClick={()=>onNavigate?.('research')} className="mt-7 inline-flex items-center gap-2 rounded-md border border-white/40 px-5 py-3 text-sm font-semibold hover:bg-white/10">Discover research at GIIT <ArrowRight size={16}/></button></div>
    <img src={RESEARCH} alt="Research and innovation in a modern laboratory" className="order-1 aspect-[5/4] w-full rounded-xl object-cover lg:order-2"/>
   </div>
  </section>
  <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-20">
   <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr]">
    <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28C28]">Your next step</p><h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">Find the information you need.</h2><p className="mt-4 leading-7 text-muted">Tell us what brings you to GIIT and we’ll take you to the most relevant information and services.</p><div className="mt-7 rounded-xl border border-line bg-surface p-5"><label className="text-sm font-semibold" htmlFor="giit-audience">I am a…</label><select id="giit-audience" value={finder} onChange={e=>setFinder(e.target.value)} className="field mt-2"><option>Prospective student</option><option>Current student</option><option>Staff member</option><option>Researcher or partner</option><option>Visitor</option></select><label className="mt-4 block text-sm font-semibold" htmlFor="giit-finder-query">What are you looking for? (optional)</label><input id="giit-finder-query" value={keyword} onChange={e=>setKeyword(e.target.value)} className="field mt-2" placeholder="e.g. entry requirements, research, contact"/><button onClick={findInfo} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white">Find information <ArrowRight size={16}/></button></div></div>
    <div className="grid gap-4 sm:grid-cols-2">
     {[{title:'Admissions & how to apply',body:'Application steps, eligibility guidance and applicant support.',icon:GraduationCap,to:'admissions' as const},{title:'Programmes & study areas',body:'Explore the proposed academic structure and published offerings.',icon:BookOpen,to:'programmes' as const},{title:'University news',body:'Institutional announcements, community stories and updates.',icon:Newspaper,to:'news' as const},{title:'Events & academic calendar',body:'Find upcoming university activities and important dates.',icon:CalendarDays,to:'calendar' as const}].map(x=><button key={x.title} onClick={()=>onNavigate?.(x.to)} className="rounded-xl border border-line bg-surface p-6 text-left transition hover:border-brand hover:shadow-md"><x.icon className="h-7 w-7 text-brand"/><h3 className="mt-4 font-serif text-xl font-semibold">{x.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{x.body}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand">Learn more <ArrowRight size={15}/></span></button>)}
    </div>
   </div>
  </section>

  <SiteFooter onNavigate={onNavigate}/>
 </div>
}
export const args={showNotice:false,notice:'',admissionsOpen:false}
export const argTypes={showNotice:{control:'boolean'},notice:{control:'text'},admissionsOpen:{control:'boolean'}}
const HERO='/images/official-campus/giit-computer-lab.jpg'
const RESEARCH='https://cdn.magicpatterns.com/patterns/generated-images/6ba6c07b-2a92-468c-9c56-a4df758b540e.jpg'
