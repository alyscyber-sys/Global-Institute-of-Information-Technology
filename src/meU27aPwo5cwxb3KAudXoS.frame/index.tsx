import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ShieldCheck, LockKeyhole, RefreshCw, LogOut } from 'lucide-react'
import { Crest } from '../shared/components/Crest'
import { Navigate } from '../shared/navigation'
import { AuthServiceError, GiitSession, giitAuth } from '../shared/auth'
import IdentityAccessManagement from '../shared/components/IdentityAccessManagement'

type Props = Partial<typeof args> & { onNavigate?: Navigate; onAuthenticated?: (session:GiitSession)=>void }
type ViewState = 'checking' | 'signed-out' | 'authenticated' | 'error'

export default function PortalEntry({ onNavigate, onAuthenticated }: Props) {
  const [view, setView] = useState<ViewState>('checking')
  const [session, setSession] = useState<GiitSession | null>(null)
  const [message, setMessage] = useState('Checking your institutional sessionâ€¦')
  const [busy, setBusy] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [showIAM, setShowIAM] = useState(false)
  const [activationMode,setActivationMode]=useState(false)
  const [activationToken,setActivationToken]=useState('')
  const [activationMethod,setActivationMethod]=useState<'admin_token'|'student_registration'>('student_registration')
  const [activationRegistration,setActivationRegistration]=useState('')
  const [activationEmail,setActivationEmail]=useState('')
  const [activationCode,setActivationCode]=useState('')
  const [newPassword,setNewPassword]=useState('')
  const [confirmPassword,setConfirmPassword]=useState('')
  const [activationError,setActivationError]=useState('')
  const [activationMessage,setActivationMessage]=useState('')
  const [lecturerRequestMode,setLecturerRequestMode]=useState(false)
  const [lecturerRequest,setLecturerRequest]=useState({fullName:'',email:'',phone:''})
  const [lecturerProgrammes,setLecturerProgrammes]=useState<Array<{code:string;name:string;award?:string}>>([])
  const [selectedLecturerProgrammes,setSelectedLecturerProgrammes]=useState<string[]>([])
  const [lecturerProgrammeSearch,setLecturerProgrammeSearch]=useState('')
  const [lecturerProgrammeError,setLecturerProgrammeError]=useState('')
  const [lecturerRequestMessage,setLecturerRequestMessage]=useState('')
  const [lecturerRequestError,setLecturerRequestError]=useState('')
  const [lecturerRequestBusy,setLecturerRequestBusy]=useState(false)
  const onAuthenticatedRef = useRef(onAuthenticated)
  const onNavigateRef = useRef(onNavigate)
  useEffect(() => { onAuthenticatedRef.current = onAuthenticated }, [onAuthenticated])
  useEffect(() => { onNavigateRef.current = onNavigate }, [onNavigate])

  const checkSession = useCallback(async () => {
    setView('checking')
    setMessage('Checking your institutional sessionâ€¦')
    try {
      const current = await giitAuth.getSession()
      setSession(current)
      if (current.authenticated) onAuthenticatedRef.current?.(current)
      if (current.authenticated) {
        setView('authenticated')
        setMessage('Your institutional identity has been verified.')
      } else {
        setView('signed-out')
        setMessage('Sign in using your GIIT-issued account.')
      }
    } catch (error) {
      setSession(null)
      setView('error')
      setMessage(error instanceof AuthServiceError ? error.message : 'Unable to check your GIIT session.')
    }
  }, [])

  useEffect(() => { void checkSession() }, [checkSession])

  useEffect(()=>{
    if(!lecturerRequestMode||lecturerProgrammes.length)return
    let cancelled=false
    fetch('/api/admissions/programmes',{headers:{Accept:'application/json'}})
      .then(async response=>{if(!response.ok)throw new Error('Programme list could not be loaded.');return response.json()})
      .then(data=>{if(!cancelled){const rows=Array.isArray(data.programmes)?data.programmes:[];setLecturerProgrammes(rows.filter((p:any)=>p&&p.code&&p.name));if(!rows.length)setLecturerProgrammeError('No programmes are currently available. Please contact Academic Affairs.')}})
      .catch(()=>{if(!cancelled)setLecturerProgrammeError('The programme list could not be loaded. Refresh the page and try again.')})
    return()=>{cancelled=true}
  },[lecturerRequestMode,lecturerProgrammes.length])

  const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setLoginError('')
    try {
      await giitAuth.signIn(username.trim(), password)
      setPassword('')
      await checkSession()
    } catch (error) {
      setLoginError(error instanceof AuthServiceError ? error.message : 'Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const activateAccount=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault()
    setActivationError('')
    if(newPassword!==confirmPassword){setActivationError('The passwords do not match.');return}
    setBusy(true)
    try{
      const activationDetails=activationMethod==='admin_token'?{method:activationMethod,token:activationToken.trim()}:{method:activationMethod,registrationNumber:activationRegistration.trim(),email:activationEmail.trim(),activationCode:activationCode.trim()}
      const response=await fetch('/api/auth/activate',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...activationDetails,password:newPassword})})
      const data=await response.json().catch(()=>({error:'Unexpected server response'}))
      if(!response.ok)throw new Error(data.error||'Account activation failed.')
      setActivationMessage(data.message||'Account activated. You can now sign in.')
      setActivationMode(false);setActivationToken('');setActivationCode('');setNewPassword('');setConfirmPassword('');setUsername('');setPassword('')
    }catch(error){setActivationError(error instanceof Error?error.message:'Account activation failed.')}
    finally{setBusy(false)}
  }

  const submitLecturerRequest=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setLecturerRequestError('');setLecturerRequestMessage('')
    if(!selectedLecturerProgrammes.length){setLecturerRequestError('Select at least one programme or course area you expect to teach.');return}
    setLecturerRequestBusy(true)
    try{const selectedNames=lecturerProgrammes.filter(p=>selectedLecturerProgrammes.includes(p.code)).map(p=>`${p.name} (${p.code})`);const response=await fetch('/api/lecturer-access/requests',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...lecturerRequest,requestedCourses:selectedNames.join('; ')})});const data=await response.json().catch(()=>({error:'Unexpected server response'}));if(!response.ok)throw new Error(data.error||'Request could not be submitted.');setLecturerRequestMessage(`Your lecturer access request has been submitted. Your automatically generated GIIT staff / appointment number is ${data.request?.staffNumber||'being assigned'}. Keep this number for your records. HR and Academic Affairs will verify your details before an account is issued.`);setLecturerRequest({fullName:'',email:'',phone:''});setSelectedLecturerProgrammes([]);setLecturerProgrammeSearch('')}catch(error){setLecturerRequestError(error instanceof Error?error.message:'Request could not be submitted.')}finally{setLecturerRequestBusy(false)}
  }

  const signOut = async () => {
    setBusy(true)
    try {
      await giitAuth.signOut()
    } catch {
      setMessage('Could not complete sign-out. Please retry or contact GIIT ICT support.')
      setBusy(false)
      return
    }
    setSession(null)
    setView('signed-out')
    setMessage('You have signed out of this portal session.')
    setBusy(false)
  }

  const lecturerProgrammeGroups=[
    {label:'Certificates',items:lecturerProgrammes.filter(p=>p.code.startsWith('CERT-'))},
    {label:'Diplomas',items:lecturerProgrammes.filter(p=>p.code.startsWith('DIP-'))},
    {label:'Bachelor programmes',items:lecturerProgrammes.filter(p=>['BSC-','BBA','BCT','BENT','BIS','BMDP'].some(prefix=>p.code.startsWith(prefix)))},
    {label:'Master programmes',items:lecturerProgrammes.filter(p=>['MBA-','MENG-','MSC-'].some(prefix=>p.code.startsWith(prefix)))},
    {label:'Doctoral programmes (PhD)',items:lecturerProgrammes.filter(p=>p.code.startsWith('PHD-'))}
  ].map(group=>({...group,items:group.items.filter(p=>`${p.name} ${p.code}`.toLowerCase().includes(lecturerProgrammeSearch.toLowerCase()))})).filter(group=>group.items.length)
  const authenticated = view === 'authenticated' && session?.authenticated
  const roles = Array.isArray(session?.user?.roles) ? session.user.roles.map(role=>String(role).trim().toLowerCase()) : []
  const newsroomAccess = roles.some(r=>['news_administrator','news_editor','news_author','content_editor','super_administrator','super_admin','system_administrator','administrator'].includes(r))
  useEffect(() => { if (authenticated && roles.some(r=>['news_administrator','news_editor','news_author','content_editor','super_administrator','super_admin','system_administrator','administrator'].includes(r))) onNavigateRef.current?.('newsadmin') }, [authenticated, roles.join('|')])
  const staffAccess = roles.some(r=>['lecturer','admissions','finance','librarian','hr','content_editor','academic_officer','system_administrator','administrator','super_administrator','super_admin','news_administrator','news_editor','news_author'].includes(r))
  if (authenticated && showIAM && session?.user?.roles?.some(role=>['administrator','system_administrator','super_administrator'].includes(role))) return <IdentityAccessManagement onBack={() => setShowIAM(false)} />

  return (
    <div className="min-h-screen bg-paper text-ink lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen flex-col justify-between bg-brand p-12 text-white lg:flex">
        <div className="flex items-center"><Crest size={42} inverted/></div>
        <div>
          <p className="text-sm text-white/70">Connecting knowledge, empowering futures.</p>
          <h1 className="mt-5 max-w-lg font-serif text-5xl font-semibold leading-tight">One secure gateway to your digital campus</h1>
          <p className="mt-6 max-w-md leading-relaxed text-white/75">Access university services through your assigned institutional account and permissions.</p>
        </div>
        <div className="border-t border-white/20 pt-6 text-sm text-white/70">Global Institute of Information Technology Â· Kampala, Uganda</div>
      </section>

      <main className="flex items-center justify-center px-5 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <button onClick={() => onNavigate?.('home')} className="mb-10 flex items-center gap-2 text-sm text-brand"><ArrowLeft size={16}/> University website</button>
          <Crest size={38}/>
          <h2 className="mt-6 font-serif text-4xl font-semibold">GIIT Digital Campus</h2>
          <p className="mt-3 text-muted">Secure sign-in for students and authorized university personnel.</p>

          <div className="mt-7 flex gap-3 rounded-lg bg-brand-soft p-4">
            <ShieldCheck className="h-5 w-5 shrink-0 text-brand"/>
            <p className="text-sm leading-relaxed">Sign in with your GIIT-issued username, registered email or student registration number and password. Your password is verified by the GIIT identity API and is never stored in browser storage.</p>
          </div>

          {view === 'checking' && <div role="status" className="mt-6 rounded-lg border border-line bg-surface p-5 text-sm text-muted">{message}</div>}

          {view === 'error' && <div role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft p-5">
            <p className="text-sm font-semibold text-danger">Sign-in service unavailable</p>
            <p className="mt-2 text-sm leading-relaxed">{message}</p>
            <button onClick={() => void checkSession()} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand"><RefreshCw size={16}/> Try again</button>
          </div>}

          {(view === 'signed-out' || view === 'error') && !activationMode && <form onSubmit={signIn} className="mt-7 space-y-4">
            <div>
              <label htmlFor="giit-username" className="mb-2 block text-sm font-medium">Username, email or student registration number</label>
              <input id="giit-username" name="username" autoComplete="username" required value={username} onChange={e => setUsername(e.target.value)} className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15" placeholder="Enter username, email or GIIT/2026/000001"/>
            </div>
            <div>
              <label htmlFor="giit-password" className="mb-2 block text-sm font-medium">Password</label>
              <input id="giit-password" name="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15" placeholder="Enter your password"/>
            </div>
            {loginError && <p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger">{loginError}</p>}
            <button type="submit" disabled={busy} className="btn-primary flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60">
              <LockKeyhole size={17}/> {busy ? 'Signing inâ€¦' : 'Sign in securely'}
            </button>
            <p className="text-xs leading-relaxed text-muted">Use only an account issued by GIIT. Password recovery and multi-factor authentication will be connected through the institutional identity service.</p>
          </form>}
          {view==='signed-out'&&!activationMode&&<button type="button" onClick={()=>{setActivationMode(true);setActivationError('');setActivationMessage('')}} className="mt-4 w-full rounded-lg border border-line px-4 py-3 text-sm font-semibold text-brand">Activate a new GIIT account</button>}
          {view==='signed-out'&&!activationMode&&<button type="button" onClick={()=>setLecturerRequestMode(v=>!v)} className="mt-3 w-full rounded-lg border border-line px-4 py-3 text-sm font-semibold text-brand">{lecturerRequestMode?'Close lecturer access request':'Lecturer / staff portal access request'}</button>}
          {view==='signed-out'&&lecturerRequestMode&&<form onSubmit={submitLecturerRequest} className="mt-5 space-y-3 rounded-lg border border-line bg-surface p-5"><div><h3 className="font-semibold">Request lecturer portal access</h3><p className="mt-2 text-sm text-muted">For GIIT lecturers and teaching staff. Your GIIT staff / appointment number is generated automatically when you submit. An authorised GIIT administrator reviews and approves your request. Once approved, your staff number becomes your sign-in username and GIIT generates a one-time activation code for identity verification and password setup.</p></div>
            <label className="block text-sm">Full legal name<input required minLength={2} className="field mt-1" value={lecturerRequest.fullName} onChange={e=>setLecturerRequest(v=>({...v,fullName:e.target.value}))}/></label>
            <label className="block text-sm">Institutional / personal email<input required type="email" className="field mt-1" value={lecturerRequest.email} onChange={e=>setLecturerRequest(v=>({...v,email:e.target.value}))}/></label>
            <label className="block text-sm">Telephone<input required className="field mt-1" value={lecturerRequest.phone} onChange={e=>setLecturerRequest(v=>({...v,phone:e.target.value}))}/></label>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3"><label htmlFor="lecturer-programme-search" className="block text-sm font-medium">Programmes / course areas you expect to teach</label><span className="text-xs text-muted">{selectedLecturerProgrammes.length} selected</span></div>
              <input id="lecturer-programme-search" type="search" className="field" placeholder="Search the 48 GIIT programmesâ€¦" value={lecturerProgrammeSearch} onChange={e=>setLecturerProgrammeSearch(e.target.value)}/>
              <p className="text-xs leading-relaxed text-muted">Select all programmes you are qualified and available to teach. The list is loaded from GIITâ€™s current programme catalogue.</p>
              {lecturerProgrammeError&&<p role="alert" className="text-sm text-danger">{lecturerProgrammeError}</p>}
              <div className="max-h-72 space-y-3 overflow-y-auto rounded-lg border border-line p-3" aria-label="GIIT programme selection">
                {lecturerProgrammes.length===0&&!lecturerProgrammeError&&<p className="text-sm text-muted">Loading GIIT programmesâ€¦</p>}
                {lecturerProgrammeGroups.map(group=><fieldset key={group.label} className="space-y-2"><legend className="sticky top-0 w-full bg-surface py-1 text-sm font-semibold text-brand">{group.label}</legend>{group.items.map(programme=><label key={programme.code} className="flex cursor-pointer items-start gap-2 rounded-md px-1 py-1.5 text-sm hover:bg-brand-soft"><input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-brand" checked={selectedLecturerProgrammes.includes(programme.code)} onChange={e=>setSelectedLecturerProgrammes(current=>e.target.checked?[...current,programme.code]:current.filter(code=>code!==programme.code))}/><span className="min-w-0">{programme.name}<span className="ml-1 text-xs text-muted">({programme.code})</span></span></label>)}</fieldset>)}
                {lecturerProgrammes.length>0&&lecturerProgrammeGroups.length===0&&<p className="text-sm text-muted">No programmes match your search.</p>}
              </div>
              {selectedLecturerProgrammes.length>0&&<div className="flex items-center justify-between gap-3"><p className="text-xs text-muted">{selectedLecturerProgrammes.length} programme(s) selected</p><button type="button" onClick={()=>setSelectedLecturerProgrammes([])} className="text-xs font-semibold text-brand underline">Clear selection</button></div>}
            </div>
            {lecturerRequestError&&<p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger">{lecturerRequestError}</p>}{lecturerRequestMessage&&<p role="status" className="rounded-lg bg-brand-soft p-3 text-sm text-brand">{lecturerRequestMessage}</p>}
            <button disabled={lecturerRequestBusy} className="btn-primary w-full">{lecturerRequestBusy?'Submittingâ€¦':'Submit lecturer access request'}</button></form>}
          {view==='signed-out'&&activationMessage&&<p role="status" className="mt-4 rounded-lg bg-brand-soft p-3 text-sm text-brand">{activationMessage}</p>}
          {view==='signed-out'&&activationMode&&<form onSubmit={activateAccount} className="mt-7 space-y-4 rounded-lg border border-line bg-surface p-5">
            <div><h3 className="font-semibold">Set up your GIIT student account</h3><p className="mt-2 text-sm text-muted">For students whose admission has been approved, enter the registration number, registered email and the six-digit activation code sent by GIIT to that email. The code expires after 10 minutes. Verify it before creating your password. Admissions approval is still required before full student portal access is enabled.</p></div>
            <div className="grid grid-cols-2 gap-2"><button type="button" onClick={()=>setActivationMethod('admin_token')} className={`rounded-lg border px-3 py-3 text-left text-sm ${activationMethod==='admin_token'?'border-brand bg-brand-soft text-brand':'border-line'}`}><span className="block font-semibold">Staff activation</span><span className="mt-1 block text-xs">HR-issued activation code</span></button><button type="button" onClick={()=>setActivationMethod('student_registration')} className={`rounded-lg border px-3 py-3 text-left text-sm ${activationMethod==='student_registration'?'border-brand bg-brand-soft text-brand':'border-line'}`}><span className="block font-semibold">Student number</span><span className="mt-1 block text-xs">Registration number + email</span></button></div>
            {activationMethod==='admin_token'?<label className="block text-sm font-medium">22-character one-time activation code<input required minLength={22} maxLength={64} value={activationToken} onChange={e=>setActivationToken(e.target.value)} className="field mt-2" autoComplete="off" placeholder="Enter the code issued by GIIT"/><span className="mt-1 block text-xs text-muted">For approved GIIT staff and lecturers only. Students should use the Student number option.</span></label>:<><label className="block text-sm font-medium">GIIT student registration number<input required minLength={8} maxLength={40} value={activationRegistration} onChange={e=>setActivationRegistration(e.target.value)} className="field mt-2" autoComplete="off" placeholder="GIIT/2026/000001"/></label><label className="block text-sm font-medium">Registered email address<input required type="email" maxLength={254} value={activationEmail} onChange={e=>setActivationEmail(e.target.value)} className="field mt-2" autoComplete="email" placeholder="Email used on your GIIT admission application"/><span className="mt-1 block text-xs text-muted">This must exactly match the email address you used on your GIIT admission application.</span></label><label className="block text-sm font-medium">Six-digit Gmail activation code<input required inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} value={activationCode} onChange={e=>setActivationCode(e.target.value.replace(/\D/g,'').slice(0,6))} className="field mt-2 tracking-widest" autoComplete="one-time-code" placeholder="000000"/><span className="mt-1 block text-xs text-muted">Check your inbox and spam folder. This code expires after 10 minutes.</span></label><button type="button" disabled={busy||!activationRegistration.trim()||!activationEmail.trim()} onClick={async()=>{setActivationError('');setActivationMessage('');setBusy(true);try{const response=await fetch('/api/auth/activation/resend',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({registrationNumber:activationRegistration.trim(),email:activationEmail.trim()})});const data=await response.json().catch(()=>({error:'Unexpected server response'}));if(!response.ok)throw new Error(data.error||'Could not resend activation code.');setActivationMessage(data.message||'A new activation code was sent.')}catch(error){setActivationError(error instanceof Error?error.message:'Could not resend activation code.')}finally{setBusy(false)}}} className="text-sm font-semibold text-brand underline">Resend activation code</button></>}
            <label className="block text-sm font-medium">Create password<input required minLength={8} maxLength={128} type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="field mt-2" autoComplete="new-password"/></label>
            <label className="block text-sm font-medium">Confirm password<input required minLength={8} maxLength={128} type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="field mt-2" autoComplete="new-password"/></label>
            {activationError&&<p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger">{activationError}</p>}
            <button disabled={busy} className="btn-primary w-full disabled:opacity-50">{busy?'Activatingâ€¦':'Activate account securely'}</button>
            <button type="button" onClick={()=>{setActivationMode(false);setActivationError('')}} className="w-full text-sm text-brand underline">Back to sign in</button>
          </form>}

          {authenticated && <div className="mt-7 rounded-lg border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-brand"><ShieldCheck size={18}/> Institutional identity verified</div>
            <p className="mt-3 text-sm">{session?.user?.displayName || 'Authenticated GIIT account'}</p>
            <p className="mt-1 text-xs text-muted">Assigned roles: {session?.user?.roles?.length ? session.user.roles.join(', ') : 'No workspace roles returned'}</p>
            {roles.includes('student')&&<button type="button" onClick={()=>onNavigate?.('overview')} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white">Open Student Portal <ArrowLeft size={16} className="rotate-180"/></button>}{staffAccess&&<button type="button" onClick={()=>onNavigate?.('workbench')} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-brand px-4 py-3 text-sm font-semibold text-brand">Open Staff Workspace</button>}{roles.some(role=>['administrator','system_administrator','super_administrator','super_admin'].includes(role))&&<p className="mt-2 rounded-md bg-brand-soft p-3 text-xs leading-5 text-brand">Administrator quick start: open Staff Workspace â†’ Admissions application queue to review applicants, record offers and issue student activation tokens. Use Identity & Access Management for staff identities and account verification.</p>}{roles.some(role=>['super_administrator','super_admin'].includes(role))&&<button type="button" onClick={()=>onNavigate?.('superadmin')} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white"><ShieldCheck size={17}/> Open Super Administrator Control Centre</button>}{newsroomAccess&&<button type="button" onClick={()=>onNavigate?.('newsadmin')} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-brand px-4 py-3 text-sm font-semibold text-brand"><ShieldCheck size={17}/> Open News Administration Portal</button>}
          {roles.some(role=>['administrator','system_administrator','super_administrator','super_admin'].includes(role))&&<button type="button" onClick={()=>setShowIAM(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-3 text-sm font-semibold"><ShieldCheck size={17}/> Identity & Access Management</button>}{!roles.length&&<div role="status" className="mt-5 rounded-md bg-gold-soft p-4 text-sm leading-relaxed">Your identity is authenticated, but no portal role has been assigned. Contact GIIT ICT or Human Resources.</div>}
            <button type="button" disabled={busy} onClick={() => void signOut()} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-danger"><LogOut size={16}/> Sign out</button>
          </div>}

          <div className="mt-8 border-t border-line pt-6">
            <h3 className="text-sm font-semibold">Applicants</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">New applicants should submit an admissions application before receiving a student account.</p><button onClick={()=>onNavigate?.('admissions')} className="mt-3 text-sm font-semibold text-brand underline">Start a GIIT application</button>
          </div>
          <p className="mt-8 text-xs leading-relaxed text-muted">For account activation, MFA, password recovery or access issues, contact the official GIIT ICT support office. Never share your password or one-time verification codes.</p>
        </div>
      </main>
    </div>
  )
}

export const args = {}
export const argTypes = {}
