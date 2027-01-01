import React,{useState} from 'react'
import {Activity,BookOpen,Bot,CalendarDays,FileImage,LayoutDashboard,LogOut,Newspaper,Settings,ShieldCheck,Users,MessageCircle,Inbox} from 'lucide-react'
import {NewsroomCMS} from './staff/NewsroomCMS'
import {giitAuth} from '../auth'
import {Navigate} from '../navigation'
import PortalAIAssistant from './PortalAIAssistant'

type Props={role:string;onNavigate?:Navigate}
export default function NewsAdministratorPortal({role,onNavigate}:Props){
 const [section,setSection]=useState(()=>new URLSearchParams(window.location.search).get('giitNewsSection')==='Comments'?'Comments':'Dashboard')
 const items=[['Dashboard',LayoutDashboard],['Daily publishing',Newspaper],['Articles & drafts',BookOpen],['Media library',FileImage],['Editorial review',ShieldCheck],['Public submissions',Inbox],['Comments',MessageCircle],['Publishing calendar',CalendarDays],['Team & permissions',Users],['Analytics',Activity],['GIIT AI Assistant',Bot],['Settings',Settings]] as const
 const go=(item:string)=>{setSection(item);window.dispatchEvent(new CustomEvent('giit-newsroom-section',{detail:item}))}
 return <div className="min-h-screen bg-[#f6f4f9] text-[#211238]">
  <header className="sticky top-0 z-30 border-b border-[#e5dfed] bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-7"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#32145F] text-white"><Newspaper size={22}/></div><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-[#F28C28]">GIIT Digital Campus</p><h1 className="font-serif text-xl font-bold">News Administration</h1></div></div><div className="flex items-center gap-3"><span className="hidden text-right sm:block"><strong className="block text-sm">{role}</strong><span className="text-xs text-slate-500">Editorial operations</span></span><button className="rounded-lg border border-[#e5dfed] p-2 text-slate-600" title="Return to sign in" onClick={()=>void giitAuth.signOut().then(()=>onNavigate?.('portal'))}><LogOut size={17}/></button></div></div></header>
  <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[245px_minmax(0,1fr)]"><aside className="border-b border-[#e5dfed] bg-white p-3 lg:min-h-[calc(100vh-69px)] lg:border-b-0 lg:border-r lg:p-4"><p className="px-3 py-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Editorial workspace</p><nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">{items.map(([label,Icon])=><button key={label} onClick={()=>go(label)} className={'flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium '+(section===label?'bg-[#32145F] text-white':'text-slate-600 hover:bg-[#f3eff8]')}><Icon size={17}/>{label}</button>)}</nav><div className="mt-8 rounded-xl bg-[#32145F] p-4 text-white"><p className="text-xs font-bold uppercase tracking-wider text-[#F7B36A]">Publishing standard</p><p className="mt-2 text-sm leading-6 text-white/80">Verify facts, credit media and protect personal information. Clicking Publish now makes the story live immediately; no approval queue is required.</p></div></aside>
   <main className="min-w-0 p-4 sm:p-7"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#F28C28]">Independent portal</p><h2 className="mt-1 font-serif text-3xl font-bold">{section}</h2><p className="mt-1 text-sm text-slate-500">Create, upload, review, schedule and publish GIIT news every day.</p></div><span className="rounded-full border border-[#e5dfed] bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">Role-secured newsroom</span></div>
    {section==='GIIT AI Assistant'?<PortalAIAssistant portal="newsroom"/>:<NewsroomCMS role={role}/>}
   </main>
  </div>
 </div>
}

