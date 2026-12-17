import React,{useEffect,useState} from 'react'
import {Download,RefreshCw} from 'lucide-react'
import {PortalShell} from '../shared/components/PortalShell'
import {StudentAcademicWorkspace} from '../shared/components/StudentAcademicWorkspace'
import {Navigate,downloadText} from '../shared/navigation'
import {studentApi,StudentResult,StudentDashboard,dayName} from '../shared/studentApi'
type Props=Partial<typeof args>&{onNavigate?:Navigate}
export default function AcademicRecords({onNavigate}:Props){
 const [tab,setTab]=useState('Timetable'),[records,setRecords]=useState<StudentResult[]>([]),[timetable,setTimetable]=useState<StudentDashboard['timetable']>([]),[loading,setLoading]=useState(true),[error,setError]=useState('')
 const load=async()=>{setLoading(true);setError('');try{const [r,d]=await Promise.all([studentApi<{records:StudentResult[]}>('/records'),studentApi<StudentDashboard>('/dashboard')]);setRecords(r.records);setTimetable(d.timetable)}catch(e){setError(e instanceof Error?e.message:'Academic records could not be loaded.')}finally{setLoading(false)}}
 useEffect(()=>{void load()},[])
 const exportResults=()=>downloadText('GIIT-academic-records.csv','Course code,Course,Credits,Academic year,Semester,Assessment,Mark,Grade\n'+records.map(r=>[r.code,r.title,r.credits,r.academic_year,r.semester,r.assessment_name,r.mark??'',r.grade??''].map(v=>String(v).replaceAll(',',' ')).join(',')).join('\n'),'text/csv')
 return <PortalShell active="academics" title="Academics & timetable" subtitle="Published results and Registry-approved teaching schedules." onNavigate={onNavigate}>
  <div className="mb-6 flex flex-wrap gap-2 border-b border-line pb-3">{['Timetable','Results & progress'].map(t=><button key={t} onClick={()=>setTab(t)} className={'rounded-md px-4 py-2 text-sm '+(tab===t?'bg-brand text-white':'text-muted hover:bg-brand-soft')}>{t}</button>)}<button onClick={()=>void load()} className="ml-auto inline-flex items-center gap-2 px-3 py-2 text-sm text-brand"><RefreshCw size={15}/> Refresh</button></div>
  {error&&<div role="alert" className="mb-5 rounded-lg bg-danger-soft p-4 text-sm text-danger">{error}</div>}
  {loading?<p role="status" className="py-16 text-center text-muted">Loading approved academic records…</p>:tab==='Results & progress'?<section className="overflow-hidden rounded-xl border border-line bg-surface"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5"><div><h2 className="font-semibold">Published academic results</h2><p className="mt-1 text-xs text-muted">Only results formally released by the Registry are shown.</p></div>{records.length>0&&<button className="btn-secondary" onClick={exportResults}><Download size={15}/> Export CSV</button>}</div>{records.length?<div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-paper text-xs text-muted"><tr>{['Course','Credits','Academic period','Assessment','Mark','Grade'].map(h=><th className="p-4" key={h}>{h}</th>)}</tr></thead><tbody>{records.map((r,i)=><tr className="border-t border-line" key={r.code+'-'+r.assessment_name+'-'+i}><td className="p-4"><p className="font-semibold">{r.code}</p><p className="text-muted">{r.title}</p></td><td className="p-4">{r.credits}</td><td className="p-4">{r.academic_year}<p className="text-xs text-muted">{r.semester}</p></td><td className="p-4">{r.assessment_name}</td><td className="p-4">{r.mark??'—'}</td><td className="p-4 font-semibold">{r.grade??'—'}</td></tr>)}</tbody></table></div>:<p className="p-10 text-center text-sm text-muted">No results have been published to your account yet.</p>}</section>:<StudentAcademicWorkspace/>}
 </PortalShell>
}
export const args={}
export const argTypes={}
