import React, { useEffect, useState } from 'react'
import Home from '../nkeNnTr4Shk7qioAkXEopW.frame'
import Programmes from '../fjmFuXbGKxtMUcbF9STy9b.frame'
import ProgrammeDetail from '../smtCE3asKoTexikgQVttUk.frame'
import Admissions from '../a5MGCQ5mvMncaL8zdkzJYc.frame'
import UniversityDirectory from '../jysL9vVfCsxnAkKfVqSg1b.frame'
import PortalEntry from '../meU27aPwo5cwxb3KAudXoS.frame'
import StudentOverview from '../hFVBFKz5p94s2FkevA2BnC.frame'
import CourseRegistration from '../i35gZFTZ6TsRWs79uK66My.frame'
import AcademicRecords from '../n8ryobgr658oEMTCeYgb36.frame'
import StudentFinance from '../ak3MBFKXojSbCdfQNMTcmY.frame'
import StudentServices from '../f15JF4ZtrriyTb7AfMh9aG.frame'
import StaffWorkspace from '../kVVVuJAwdeAffptTNN64H5.frame'
import { Route } from '../shared/navigation'
import { GiitSession, giitAuth } from '../shared/auth'
import { ThemeControl } from '../shared/components/ThemeControl'
import { WorkspaceErrorBoundary } from '../shared/components/WorkspaceErrorBoundary'
import AlumniPortal from '../shared/components/AlumniPortal'
import PublicCampusAttendance from '../shared/components/PublicCampusAttendance'
import SuperAdministratorControlCentre from '../shared/components/SuperAdministratorControlCentre'
import NewsAdministratorPortal from '../shared/components/NewsAdministratorPortal'

export const viewport = 'web'
export const args = { registrationHold: false, recordsState: 'default' }
export const argTypes = { registrationHold: { control: 'boolean' }, recordsState: { control: 'select', options: ['default','loading','empty'] } }
export const folders = [
 { id:'public', name:'Public website', frames:['nkeNnTr4Shk7qioAkXEopW','fjmFuXbGKxtMUcbF9STy9b','smtCE3asKoTexikgQVttUk','a5MGCQ5mvMncaL8zdkzJYc','jysL9vVfCsxnAkKfVqSg1b'] },
 { id:'student', name:'Student portal', frames:['meU27aPwo5cwxb3KAudXoS','hFVBFKz5p94s2FkevA2BnC','i35gZFTZ6TsRWs79uK66My','n8ryobgr658oEMTCeYgb36','ak3MBFKXojSbCdfQNMTcmY','f15JF4ZtrriyTb7AfMh9aG'] },
 { id:'staff', name:'Staff portals', frames:['kVVVuJAwdeAffptTNN64H5'] },
 { id:'super-admin', name:'Super Administrator', frames:['super-administrator-control-centre'] },
]
const protectedScreens = new Set(['news-administrator-portal','super-administrator-control-centre','hFVBFKz5p94s2FkevA2BnC','i35gZFTZ6TsRWs79uK66My','n8ryobgr658oEMTCeYgb36','ak3MBFKXojSbCdfQNMTcmY','f15JF4ZtrriyTb7AfMh9aG','kVVVuJAwdeAffptTNN64H5'])
export default function Prototype(props: Partial<typeof args> & { start?: string }) {
 const { start, registrationHold, recordsState } = { ...args, ...props }
 const [screen,setScreen] = useState(start ?? 'nkeNnTr4Shk7qioAkXEopW')
 const [session,setSession] = useState<GiitSession|null>(null)
 const [sessionChecked,setSessionChecked] = useState(false)
 React.useEffect(()=>{let live=true;void giitAuth.getSession().then(s=>{if(live)setSession(s)}).catch(()=>{if(live)setSession(null)}).finally(()=>{if(live)setSessionChecked(true)});return()=>{live=false}},[])
 React.useEffect(()=>{const params=new URLSearchParams(window.location.search);const story=params.get('news');if(params.get('campus')==='kampala'){setScreen('campus-attendance')}else if(story){setScreen('jysL9vVfCsxnAkKfVqSg1b');setSection('news');setContext(story)}},[])
 const [query,setQuery] = useState(''); const [code,setCode] = useState('BSCS')
 const [section,setSection] = useState('about'); const [context,setContext] = useState('')
 const [registered,setRegistered] = useState(false); const [selected,setSelected] = useState<string[] | undefined>()
 const routeMap: Partial<Record<Route,string>> = {home:'nkeNnTr4Shk7qioAkXEopW',programmes:'fjmFuXbGKxtMUcbF9STy9b',detail:'smtCE3asKoTexikgQVttUk',admissions:'a5MGCQ5mvMncaL8zdkzJYc',portal:'meU27aPwo5cwxb3KAudXoS',overview:'hFVBFKz5p94s2FkevA2BnC',registration:'i35gZFTZ6TsRWs79uK66My',academics:'n8ryobgr658oEMTCeYgb36',finance:'ak3MBFKXojSbCdfQNMTcmY',services:'f15JF4ZtrriyTb7AfMh9aG',workbench:'kVVVuJAwdeAffptTNN64H5',alumni:'alumni',superadmin:'super-administrator-control-centre',newsadmin:'news-administrator-portal'}
 type GiitRouteHistory = {screen:string;query:string;code:string;section:string;context:string;scrollY?:number}
 const readRoute = (value: unknown): GiitRouteHistory | null => {
  if(!value || typeof value!=='object') return null
  const route=(value as {giitRoute?:unknown}).giitRoute
  if(!route || typeof route!=='object') return null
  const r=route as Partial<GiitRouteHistory>
  if(typeof r.screen!=='string') return null
  return {screen:r.screen,query:typeof r.query==='string'?r.query:'',code:typeof r.code==='string'?r.code:'BSCS',section:typeof r.section==='string'?r.section:'about',context:typeof r.context==='string'?r.context:'',scrollY:typeof r.scrollY==='number'?r.scrollY:0}
 }
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search)
  const routeFromUrl:GiitRouteHistory | null = params.get('giit') ? {
   screen:params.get('giit')!,
   query:params.get('giitQuery')??'',
   code:params.get('giitCode')??'BSCS',
   section:params.get('giitSection')??'about',
   context:params.get('giitContext')??'',
   scrollY:0
  } : null
  const existing=readRoute(window.history.state) ?? routeFromUrl
  if(existing){
   setScreen(existing.screen);setQuery(existing.query);setCode(existing.code);setSection(existing.section);setContext(existing.context)
   window.history.replaceState({...window.history.state,giitRoute:existing},'',window.location.href)
  }else{
   const initialScreen=params.get('campus')==='kampala'?'campus-attendance':params.get('news')?'jysL9vVfCsxnAkKfVqSg1b':(start??'nkeNnTr4Shk7qioAkXEopW')
   const initialRoute={screen:initialScreen,query:'',code:'BSCS',section:params.get('news')?'news':'about',context:params.get('news')??'',scrollY:window.scrollY}
   window.history.replaceState({...window.history.state,giitRoute:initialRoute},'',window.location.href)
  }
  const onPopState=(event:PopStateEvent)=>{
   const urlParams=new URLSearchParams(window.location.search)
   const route=readRoute(event.state) ?? (urlParams.get('giit') ? {
    screen:urlParams.get('giit')!,query:urlParams.get('giitQuery')??'',code:urlParams.get('giitCode')??'BSCS',
    section:urlParams.get('giitSection')??'about',context:urlParams.get('giitContext')??'',scrollY:0
   } : null)
   if(!route) return
   setScreen(route.screen);setQuery(route.query);setCode(route.code);setSection(route.section);setContext(route.context)
   setRegistered(false);setSelected(undefined)
   window.requestAnimationFrame(()=>window.scrollTo({top:route.scrollY??0,behavior:'auto'}))
  }
  window.addEventListener('popstate',onPopState)
  return()=>window.removeEventListener('popstate',onPopState)
 },[start])
 const navigate = (to: Route, detail?: string) => {
   const nextCode=(detail&&(to==='admissions'||to==='detail'))?detail:code
   const nextQuery=to==='programmes'?(detail??''):query
   const nextContext=detail??''
   let nextSection=section
   const informationRoutes:Partial<Record<Route,string>>={about:'overview',research:'research',news:'news',calendar:'events',contact:'contact',policies:'policies',programmes:'programmes',admissions:'admissions'}
   if(informationRoutes[to]){
    const requested=detail?.trim().toLowerCase()
    const known=['overview','about','leadership','history','vision','structure','accreditation','rankings','research','schools','programmes','admissions','scholarships','student-life','facilities','library','ict','international','partnerships','careers','alumni','news','events','downloads','policies','accessibility','contact','faq']
    const aliases:Record<string,string>={'about giit':'about','leadership & governance':'leadership','history & heritage':'history','vision, mission & values':'vision','institutional structure':'structure','accreditation & recognition':'accreditation','rankings & achievements':'rankings','academic schools & departments':'schools','programmes & study areas':'programmes','scholarships & financial aid':'scholarships','student life':'student-life','campus facilities':'facilities','library services':'library','ict & digital services':'ict','international students':'international','events calendar':'events','news & announcements':'news','contact & campuses':'contact','frequently asked questions':'faq'}
    nextSection=known.includes(requested||'')?requested!:aliases[requested||'']||informationRoutes[to]!
   }
   const nextScreen=routeMap[to]??'jysL9vVfCsxnAkKfVqSg1b'
   const currentRoute={screen,query,code,section,context,scrollY:window.scrollY}
   window.history.replaceState({...window.history.state,giitRoute:currentRoute},'',window.location.href)
   const nextRoute={screen:nextScreen,query:nextQuery,code:nextCode,section:nextSection,context:nextContext,scrollY:0}
   const nextUrl=new URL(window.location.href)
   nextUrl.searchParams.set('giit',nextScreen)
   nextUrl.searchParams.set('giitQuery',nextQuery)
   nextUrl.searchParams.set('giitCode',nextCode)
   nextUrl.searchParams.set('giitSection',nextSection)
   nextUrl.searchParams.set('giitContext',nextContext)
   window.history.pushState({giitRoute:nextRoute},'',nextUrl.toString())
   if(to==='portal'){setRegistered(false);setSelected(undefined)}
   setCode(nextCode);setQuery(nextQuery);setContext(nextContext);setSection(nextSection);setScreen(nextScreen)
   window.scrollTo({top:0,behavior:'auto'})
 }
 const roles=(session?.user?.roles??[]).map(role=>String(role).trim().toLowerCase())
 // A returning authenticated newsroom administrator must land in the newsroom, not remain on the gateway.
 useEffect(()=>{if(screen==='meU27aPwo5cwxb3KAudXoS'&&session?.authenticated&&roles.includes('news_administrator'))navigate('newsadmin')},[screen,session])
 const staffPortalRole=roles.some(r=>['super_administrator','super_admin'].includes(r))?'Administrator':roles.includes('news_administrator')?'News Administrator':roles.includes('news_editor')?'News Editor':roles.includes('news_author')?'News Author':roles.includes('lecturer')?'Lecturer':roles.includes('academic_officer')?'Academic Affairs Officer':roles.includes('admissions')?'Admissions Officer':roles.includes('finance')?'Finance Officer':roles.includes('librarian')?'Librarian':roles.includes('hr')?'HR Officer':roles.includes('content_editor')?'Content Editor':'Administrator'
 // Enforce workspace entry against the authenticated server session and assigned roles.
 if(screen==='campus-attendance') return <PublicCampusAttendance/>
 if(screen==='alumni') return <AlumniPortal onNavigate={navigate}/>
 if(screen==='meU27aPwo5cwxb3KAudXoS') return <PortalEntry onNavigate={navigate} onAuthenticated={(next)=>{setSession(next);const assigned=(next.user?.roles??[]).map(role=>String(role).trim().toLowerCase());if(assigned.some(role=>['super_administrator','super_admin'].includes(role)))navigate('superadmin');else if(assigned.some(role=>['news_administrator','news_editor','news_author','content_editor'].includes(role)))navigate('newsadmin');else if(assigned.includes('student'))navigate('overview');else if(assigned.some(role=>['lecturer','admissions','finance','librarian','hr','academic_officer','system_administrator','administrator'].includes(role)))navigate('workbench')}}/>
 if(protectedScreens.has(screen)){
  if(screen==='super-administrator-control-centre'&&!roles.some(r=>['super_administrator','super_admin'].includes(r))) return <PortalEntry onNavigate={navigate} onAuthenticated={setSession}/>
  if(screen==='news-administrator-portal'&&!roles.some(r=>['news_administrator','news_editor','news_author','content_editor','super_administrator','system_administrator','administrator'].includes(r))) return <PortalEntry onNavigate={navigate} onAuthenticated={setSession}/>
  if(!sessionChecked||!session?.authenticated) return <PortalEntry onNavigate={navigate} onAuthenticated={setSession}/>
  const studentScreen=['hFVBFKz5p94s2FkevA2BnC','i35gZFTZ6TsRWs79uK66My','n8ryobgr658oEMTCeYgb36','ak3MBFKXojSbCdfQNMTcmY','f15JF4ZtrriyTb7AfMh9aG'].includes(screen)
  const staffRoles=['lecturer','admissions','finance','librarian','hr','content_editor','news_author','news_editor','news_administrator','super_administrator','academic_officer','system_administrator','administrator']
  if(studentScreen&&!roles.includes('student')) return <PortalEntry onNavigate={navigate} onAuthenticated={setSession}/>
  if(screen==='kVVVuJAwdeAffptTNN64H5'&&!roles.some(r=>staffRoles.includes(r))) return <PortalEntry onNavigate={navigate} onAuthenticated={setSession}/>
 }
 if(screen==='news-administrator-portal') return <WorkspaceErrorBoundary><NewsAdministratorPortal role={roles.includes('news_administrator')?'News Administrator':roles.includes('news_editor')?'News Editor':roles.includes('news_author')?'News Author':roles.includes('content_editor')?'Communications / News Editor':'System Administrator'} onNavigate={navigate}/></WorkspaceErrorBoundary>
 if(screen==='super-administrator-control-centre') return <WorkspaceErrorBoundary><SuperAdministratorControlCentre onNavigate={navigate} initialArea={context}/></WorkspaceErrorBoundary>
 if(screen==='jysL9vVfCsxnAkKfVqSg1b') return <UniversityDirectory key={section} section={section} article={context} onNavigate={navigate}/>
 if(screen==='hFVBFKz5p94s2FkevA2BnC') return <StudentOverview onNavigate={navigate}/>
 if(screen==='i35gZFTZ6TsRWs79uK66My') return <CourseRegistration onNavigate={navigate}/>
 if(screen==='n8ryobgr658oEMTCeYgb36') return <AcademicRecords onNavigate={navigate}/>
 if(screen==='ak3MBFKXojSbCdfQNMTcmY') return <StudentFinance onNavigate={navigate}/>
 if(screen==='f15JF4ZtrriyTb7AfMh9aG') return <StudentServices onNavigate={navigate} initialMessageId={new URLSearchParams(window.location.search).get('giitMessage')||undefined}/>
 if(screen==='kVVVuJAwdeAffptTNN64H5') return <WorkspaceErrorBoundary><StaffWorkspace role={staffPortalRole} onNavigate={navigate}/></WorkspaceErrorBoundary>
 if(screen==='fjmFuXbGKxtMUcbF9STy9b') return <Programmes query={query} onNavigate={navigate} onSelect={c=>navigate('detail',c)}/>
 if(screen==='smtCE3asKoTexikgQVttUk') return <ProgrammeDetail code={code} onNavigate={navigate}/>
 if(screen==='a5MGCQ5mvMncaL8zdkzJYc') return <Admissions programme={code} onNavigate={navigate}/>
 return <Home onNavigate={navigate} onSearchProgrammes={setQuery}/>
}


