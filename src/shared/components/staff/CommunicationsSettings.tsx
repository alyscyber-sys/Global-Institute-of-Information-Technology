import React,{useState} from 'react'

type Status=any

export function CommunicationsSettings(){
 const [status,setStatus]=useState<Status|null>(null)
 const [loading,setLoading]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [email,setEmail]=useState('')
 const [phone,setPhone]=useState('')
 const [message,setMessage]=useState('GIIT communications test message')
 const load=async()=>{
  setLoading(true);setError('');setNotice('')
  try{const r=await fetch('/api/admin/communications/status',{credentials:'include',headers:{Accept:'application/json'}});const d=await r.json().catch(()=>({error:'Unexpected server response'}));if(!r.ok)throw new Error(d.error||'Could not load communications status.');setStatus(d)}
  catch(e){setError(e instanceof Error?e.message:'Could not load communications status.')}
  finally{setLoading(false)}
 }
 const connectGmail=async()=>{
  setBusy(true);setError('')
  try{const r=await fetch('/api/admin/communications/gmail/oauth/start',{credentials:'include',headers:{Accept:'application/json'}});const d=await r.json().catch(()=>({error:'Unexpected server response'}));if(!r.ok)throw new Error(d.error||'Gmail authorization could not start.');if(!d.authorizationUrl)throw new Error('The server did not return a Google authorization link.');window.location.assign(d.authorizationUrl)}
  catch(e){setError(e instanceof Error?e.message:'Gmail authorization could not start.');setBusy(false)}
 }
 const sendTest=async(channel:'email'|'whatsapp')=>{
  const to=channel==='email'?email.trim():phone.trim()
  if(!to){setError(channel==='email'?'Enter a recipient email address.':'Enter a WhatsApp number with country code.');return}
  setBusy(true);setError('');setNotice('')
  try{const r=await fetch('/api/admin/communications/test',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({channel,to,text:message})});const d=await r.json().catch(()=>({error:'Unexpected server response'}));if(!r.ok)throw new Error(d.error||'The test message could not be sent.');setNotice(channel==='email'?'Test email accepted by the mail provider. Check the recipient inbox.':'WhatsApp test request accepted by the messaging provider. Check the recipient phone.')}
  catch(e){setError(e instanceof Error?e.message:'The test message failed.')}
  finally{setBusy(false)}
 }
 const gmail=status?.gmail
 const whatsapp=status?.whatsapp??status?.metaWhatsApp??status?.meta_whatsapp
 const infobip=status?.infobip
 return <section id="giit-communications" className="mt-8 scroll-mt-6 rounded-2xl border-2 border-brand/20 bg-surface p-5 sm:p-7">
  <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#F28C28]">GIIT system settings</p><h2 className="mt-1 font-serif text-2xl font-semibold">Communications &amp; integrations</h2><p className="mt-2 max-w-2xl text-sm text-muted">Connect the official GIIT Gmail account, check WhatsApp/SMS provider readiness and send controlled test messages. Credentials remain on the backend.</p></div><button type="button" disabled={loading} onClick={()=>void load()} className="btn-secondary">{loading?'Checking…':'Check connection status'}</button></div>
  {error&&<p role="alert" className="mt-4 rounded-lg bg-danger-soft p-3 text-sm text-danger">{error}</p>}
  {notice&&<p role="status" className="mt-4 rounded-lg bg-brand-soft p-3 text-sm text-brand">{notice}</p>}
  {!status&&<div className="mt-5 rounded-xl bg-paper p-4"><p className="text-sm text-muted">Connection status has not been checked in this session.</p><button type="button" disabled={loading} onClick={()=>void load()} className="btn-primary mt-3">Check integrations</button></div>}
  {status&&<div className="mt-5 grid gap-4 md:grid-cols-2">
   <article className="rounded-xl border border-line p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Gmail email delivery</h3><span className={'rounded-full px-3 py-1 text-xs '+(gmail?.configured?'bg-emerald-500/10 text-emerald-700':'bg-amber-500/10 text-amber-700')}>{gmail?.configured?'Connected':gmail?.oauthClientConfigured?'Ready to connect':'Setup required'}</span></div><p className="mt-2 text-sm text-muted">Use Google OAuth. No Gmail password or App Password is stored in the website.</p>{gmail?.sender&&<p className="mt-2 text-sm">Sender: <strong>{gmail.sender}</strong></p>}<button type="button" disabled={busy||!gmail?.oauthClientConfigured||gmail?.configured} onClick={()=>void connectGmail()} className="btn-primary mt-4">{gmail?.configured?'Gmail connected':'Connect GIIT Gmail'}</button><div className="mt-4 space-y-2"><label className="block text-sm">Send test email to<input type="email" className="field mt-1" value={email} onChange={e=>setEmail(e.target.value)} placeholder="recipient@example.com"/></label><label className="block text-sm">Test message<input className="field mt-1" value={message} onChange={e=>setMessage(e.target.value)} maxLength={500}/></label><button type="button" disabled={busy||!gmail?.configured||!email.includes('@')} onClick={()=>void sendTest('email')} className="btn-secondary">Send test email</button></div></article>
   <article className="rounded-xl border border-line p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold">WhatsApp notifications</h3><span className={'rounded-full px-3 py-1 text-xs '+((whatsapp?.ready||whatsapp?.configured||infobip?.whatsapp?.configured)?'bg-emerald-500/10 text-emerald-700':'bg-amber-500/10 text-amber-700')}>{(whatsapp?.ready||whatsapp?.configured||infobip?.whatsapp?.configured)?'Configured':'Setup required'}</span></div><p className="mt-2 text-sm text-muted">WhatsApp delivery uses the configured Meta WhatsApp Cloud API or Infobip sender. Approved templates may be required for outbound messages.</p><p className="mt-3 text-xs text-muted">Meta: {whatsapp?.ready?'Ready':whatsapp?.configured?'Credentials configured':'Not ready'} · Infobip: {infobip?.whatsapp?.configured?'Configured':'Not configured'}</p><div className="mt-4 space-y-2"><label className="block text-sm">Test recipient number<input type="tel" className="field mt-1" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+2567XXXXXXXX"/></label><button type="button" disabled={busy||!phone.trim()||!(whatsapp?.ready||whatsapp?.configured||infobip?.whatsapp?.configured)} onClick={()=>void sendTest('whatsapp')} className="btn-secondary">Send WhatsApp test</button></div></article>
  </div>}
  <p className="mt-4 text-xs text-muted">For security, only authorized staff with communications-management permission can view or change these settings. Never paste API keys or OAuth secrets into this page.</p>
 </section>
}
