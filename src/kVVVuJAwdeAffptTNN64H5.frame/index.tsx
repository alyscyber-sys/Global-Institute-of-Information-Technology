import React, { useState } from 'react'
import { PortalShell } from '../shared/components/PortalShell'
import { Navigate } from '../shared/navigation'
import { LecturerPanel } from '../shared/components/staff/LecturerPanel'
import { AdministrationPanel } from '../shared/components/staff/AdministrationPanel'
import { FinancePanel } from '../shared/components/staff/FinancePanel'
import { AdmissionsPanel } from '../shared/components/staff/AdmissionsPanel'
import { ContentPanel } from '../shared/components/staff/ContentPanel'
import { LibraryPanel } from '../shared/components/staff/LibraryPanel'
import { HRPanel } from '../shared/components/staff/HRPanel'

type Props = Partial<typeof args> & { onNavigate?: Navigate }
export default function StaffWorkspace(props: Props) {
 const { role, state, onNavigate } = { ...args, ...props }; const [audit,setAudit]=useState<string[]>([]); const [showAudit,setShowAudit]=useState(false)
 const record=(text:string)=>setAudit(old=>[`${new Date().toLocaleTimeString()} · ${text}`,...old])
 return <PortalShell active="workbench" title={titles[role]??'Staff workspace'} subtitle={`${role} · Main campus · 2025/2026`} staff onNavigate={onNavigate}>
 <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4"><p className="text-sm text-muted">Role scope is simulated. Real permissions require server authorization.</p><button className="text-sm font-semibold text-brand" onClick={()=>setShowAudit(!showAudit)}>{showAudit?'Hide':'View'} local activity ({audit.length})</button></div>
 {showAudit&&<div className="mb-6 rounded-lg border border-line bg-surface p-5"><h2 className="font-semibold">Session activity — not an immutable audit log</h2>{audit.length===0?<p className="mt-3 text-sm text-muted">No preview actions yet.</p>:<ol className="mt-3 space-y-3 text-sm text-muted">{audit.map((a,i)=><li key={i}>{a}</li>)}</ol>}</div>}
 {state==='denied'?<div role="alert" className="rounded-lg bg-danger-soft p-6 text-danger"><h2 className="text-xl font-semibold">Access restricted</h2><p className="mt-3 text-sm">Your current scope does not permit this operation. Contact the authorized administrator.</p><button className="btn-secondary mt-5" onClick={()=>onNavigate?.('portal')}>Return to portal entry</button></div>:state==='loading'?<p role="status" className="py-16 text-muted">Loading workspace…</p>:role==='Lecturer'?<LecturerPanel record={record}/>:role==='Finance Officer'?<FinancePanel record={record}/>:role==='Admissions Officer'?<AdmissionsPanel record={record}/>:role==='Content Editor'?<ContentPanel record={record}/>:role==='Librarian'?<LibraryPanel record={record}/>:role==='HR Officer'?<HRPanel record={record}/>:<AdministrationPanel record={record}/>}
 </PortalShell>
}
export const args = { role: 'Lecturer', state: 'default' }
export const argTypes = { role: { control: 'select', options: ['Lecturer','Administrator','Finance Officer','Admissions Officer','Content Editor','Librarian','HR Officer'] }, state: { control: 'select', options: ['default','loading','denied'] } }
const titles: Record<string,string> = {Lecturer:'Teaching & assessment',Administrator:'University administration','Finance Officer':'Finance operations','Admissions Officer':'Admissions review','Content Editor':'Content studio',Librarian:'Library operations','HR Officer':'People & leave'}
