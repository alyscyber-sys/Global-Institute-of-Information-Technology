import React, { useEffect, useRef, useState } from 'react'
import { Bell, Menu, X, LogOut, Search, ChevronRight, BookOpen, LayoutDashboard, CalendarDays, Wallet, LifeBuoy, BriefcaseBusiness, RefreshCw } from 'lucide-react'
import { Crest } from './Crest'
import { Navigate, Route } from '../navigation'
import { GiitSession, giitAuth } from '../auth'
import { giitApi } from '../api'
import { requestGiitPushToken, disableGiitPushToken, listenForGiitPush, isGiitPushClientConfigured } from '../push'

type Props = {
  children: React.ReactNode;
  active?: string;
  title: string;
  subtitle?: string;
  onNavigate?: Navigate;
  session?: GiitSession
}
type PortalNotification = {
 id:string; portal:string; category:string; title:string; message:string;
 entity_type:string|null; entity_id:string|null; action_url:string|null;
 read_at:string|null; created_at:string; requires_acknowledgement?:boolean; acknowledged_at?:string|null
}
export function PortalShell({ children, active='overview', title, subtitle, onNavigate, session:sessionProp }: Props) {
 const [session,setSession]=useState<GiitSession>({authenticated:false})
 const currentSession=sessionProp??session
 useEffect(()=>{if(sessionProp)return;void giitAuth.getSession().then(setSession).catch(()=>setSession({authenticated:false}))},[sessionProp])
 const [menu,setMenu]=useState(false); const [notifications,setNotifications]=useState(false); const [profile,setProfile]=useState(false);const [search,setSearch]=useState('')
 const [notificationItems,setNotificationItems]=useState<PortalNotification[]>([])
 const [unreadCount,setUnreadCount]=useState(0)
 const [notificationError,setNotificationError]=useState('')
 const [notificationBusy,setNotificationBusy]=useState(false)
 const [toastNotification,setToastNotification]=useState<PortalNotification|null>(null)
 const [messageAudience,setMessageAudience]=useState('all_accounts');const [messageRole,setMessageRole]=useState('');const [messageTitle,setMessageTitle]=useState('');const [messageBody,setMessageBody]=useState('');const [messageSending,setMessageSending]=useState(false);const [messageFeedback,setMessageFeedback]=useState('');const [messageHistory,setMessageHistory]=useState<Array<{message_batch_id:string;title:string;message:string;created_at:string;recipient_name:string;recipient_username:string;acknowledged_at:string|null}>>([])
 const staffRoles=currentSession.user?.roles??[]
 const canSendMessages=staffRoles.some(r=>['administrator','system_administrator','super_administrator'].includes(r))
 const seenNotificationIds=useRef<Set<string>|null>(null)
 const staff = staffRoles.some(r => ['lecturer','admissions','finance','librarian','hr','content_editor','academic_officer','system_administrator','administrator','super_administrator','news_administrator','news_editor','news_author'].includes(r))
 const workspaceLabel=staffRoles.includes('lecturer')?'Lecturer workspace':staffRoles.includes('academic_officer')?'Academic Affairs':staffRoles.includes('admissions')?'Admissions portal':staffRoles.includes('finance')?'Finance portal':staffRoles.includes('librarian')?'Library portal':staffRoles.includes('hr')?'HR portal':staffRoles.includes('administrator')||staffRoles.includes('system_administrator')||staffRoles.includes('super_administrator')?'University administration':staffRoles.some(r=>['news_administrator','news_editor','news_author'].includes(r))?'Newsroom workspace':'Staff workspace'
 const links: { id: Route; text: string; icon: typeof Bell }[] = staff ? [{id:'workbench',text:workspaceLabel,icon:BriefcaseBusiness},{id:'services',text:'Shared services',icon:LifeBuoy}] : [{id:'overview',text:'Overview',icon:LayoutDashboard},{id:'registration',text:'Course registration',icon:BookOpen},{id:'academics',text:'Academics & timetable',icon:CalendarDays},{id:'finance',text:'Fees & payments',icon:Wallet},{id:'services',text:'Services & support',icon:LifeBuoy}]
 const [authError,setAuthError]=useState('')
 const [pushEnabled,setPushEnabled]=useState(false);const [pushConfigured,setPushConfigured]=useState(false);const [pushBusy,setPushBusy]=useState(false);const [pushMessage,setPushMessage]=useState('');const [pushPromptVisible,setPushPromptVisible]=useState(false)
 const loadNotifications=async()=>{
  if(!currentSession.authenticated||!currentSession.user?.id)return
  try{const data=await giitApi.get<{notifications:PortalNotification[];unreadCount:number}>('/me/notifications');const incoming=data.notifications||[];const seen=seenNotificationIds.current;if(seen===null){const pending=incoming.find(n=>n.requires_acknowledgement&&!n.acknowledged_at);const recent=incoming.find(n=>!n.read_at&&Date.now()-new Date(n.created_at).getTime()<10*60*1000);if(pending||recent)setToastNotification(pending||recent||null);seenNotificationIds.current=new Set(incoming.map(n=>n.id))}else{const pending=incoming.find(n=>n.requires_acknowledgement&&!n.acknowledged_at);const fresh=incoming.filter(n=>!seen.has(n.id));if(pending)setToastNotification(pending);else if(fresh.length)setToastNotification(fresh[0]);fresh.forEach(n=>seen.add(n.id))}setNotificationItems(incoming);setUnreadCount(data.unreadCount||0);setNotificationError('')}
  catch(e){setNotificationError(e instanceof Error?e.message:'Notifications could not be loaded.')}
 }
 useEffect(()=>{
  if(!currentSession.authenticated||!currentSession.user?.id){setNotificationItems([]);setUnreadCount(0);seenNotificationIds.current=null;setToastNotification(null);return}
  void loadNotifications()
  const timer=window.setInterval(()=>void loadNotifications(),30000)
  return()=>window.clearInterval(timer)
 },[currentSession.authenticated,currentSession.user?.id])
 useEffect(()=>{
  if(!currentSession.authenticated||!currentSession.user?.id){setPushEnabled(false);setPushConfigured(false);setPushPromptVisible(false);return}
  let unsubscribe:(()=>void)|null=null;let active=true
  // Show the invitation immediately after sign-in; do not wait for the status API.
  setPushPromptVisible(true)
  void giitApi.get<{configured:boolean;enabledDevices:number}>('/me/push/status').then(async s=>{
   if(!active)return
   const ready=s.configured&&isGiitPushClientConfigured()
   setPushConfigured(ready)
   setPushEnabled(s.enabledDevices>0)
   if(typeof Notification==='undefined')return
   if(Notification.permission==='granted'&&ready){
    try{
     const token=await requestGiitPushToken()
     if(token)await giitApi.post('/me/push/devices',{token,platform:'web'})
     if(active){setPushEnabled(Boolean(token));setPushPromptVisible(false)}
    }catch(e){if(active){setPushMessage(e instanceof Error?e.message:'This device could not be registered for GIIT notifications.');setPushPromptVisible(true)}}
   }else setPushPromptVisible(true)
  }).catch(()=>{if(active)setPushPromptVisible(true)})
  void listenForGiitPush(()=>{void loadNotifications()}).then(stop=>{if(active)unsubscribe=stop;else stop?.()}).catch(()=>{})
  return()=>{active=false;unsubscribe?.()}
 },[currentSession.authenticated,currentSession.user?.id])
 const enablePushOnThisDevice=async()=>{
  setPushBusy(true);setPushMessage('')
  try{
   const token=await requestGiitPushToken()
   if(!token)throw new Error('Firebase did not return a device token.')
   await giitApi.post('/me/push/devices',{token,platform:'web'})
   setPushEnabled(true);setPushPromptVisible(false);setPushMessage('Push notifications are enabled on this device.')
  }catch(e){setPushMessage(e instanceof Error?e.message:'This device could not be registered for GIIT notifications.')}
  finally{setPushBusy(false)}
 }
 const togglePushNotifications=async()=>{
  setPushBusy(true);setPushMessage('')
  try{
   if(pushEnabled){const token=await disableGiitPushToken();if(token)await giitApi.delete('/me/push/devices',{token});setPushEnabled(false);setPushMessage('Push notifications are off on this device.')}
   else{const token=await requestGiitPushToken();if(!token)throw new Error('Firebase did not return a device token.');await giitApi.post('/me/push/devices',{token,platform:'web'});setPushEnabled(true);setPushMessage('Push notifications are enabled on this device.')}
  }catch(e){setPushMessage(e instanceof Error?e.message:'Push notification settings could not be updated.')}
  finally{setPushBusy(false)}
 }
 const markNotificationRead=async(id:string)=>{
  try{await giitApi.patch('/me/notifications/'+id+'/read',{});setNotificationItems(items=>items.map(n=>n.id===id?{...n,read_at:new Date().toISOString()}:n));setUnreadCount(n=>Math.max(0,n-1))}
  catch(e){setNotificationError(e instanceof Error?e.message:'Could not mark notification as read.')}
 }
 const loadAdminMessageHistory=async()=>{try{const data=await giitApi.get<{recipients:Array<{message_batch_id:string;title:string;message:string;created_at:string;recipient_name:string;recipient_username:string;acknowledged_at:string|null}>}>('/admin/notifications/messages');setMessageHistory(data.recipients||[])}catch{}}
 useEffect(()=>{if(canSendMessages)void loadAdminMessageHistory()},[currentSession.authenticated,currentSession.user?.id])
 const acknowledgeNotification=async(n:PortalNotification)=>{try{await giitApi.patch('/me/notifications/'+n.id+'/acknowledge',{});setNotificationItems(items=>items.map(x=>x.id===n.id?{...x,acknowledged_at:new Date().toISOString(),read_at:x.read_at||new Date().toISOString()}:x));setUnreadCount(c=>Math.max(0,c-(n.read_at?0:1)));setToastNotification(current=>current?.id===n.id?null:current)}catch(e){setNotificationError(e instanceof Error?e.message:'Could not acknowledge this message.')}}
 const sendAdminMessage=async(e:React.FormEvent)=>{e.preventDefault();setMessageSending(true);setMessageFeedback('');try{const result=await giitApi.post<{sent:number;message:string}>('/admin/notifications/messages',{audience:messageAudience,role:messageAudience==='role'?messageRole:undefined,title:messageTitle,message:messageBody});setMessageFeedback(result.message);setMessageTitle('');setMessageBody('');await loadAdminMessageHistory();}catch(e){setMessageFeedback(e instanceof Error?e.message:'Message could not be sent.')}finally{setMessageSending(false)}}
 const markAllRead=async()=>{
  setNotificationBusy(true);setNotificationError('')
  try{await giitApi.post('/me/notifications/read-all',{});setNotificationItems(items=>items.map(n=>({...n,read_at:n.read_at||new Date().toISOString()})));setUnreadCount(0)}
  catch(e){setNotificationError(e instanceof Error?e.message:'Could not mark notifications as read.')}
  finally{setNotificationBusy(false)}
 }
 const notificationRoute=(category:string):Route=>{
  if(staff)return 'workbench'
  if(category==='finance')return 'finance'
  if(category==='registration')return 'registration'
  if(['coursework','results','timetable','attendance'].includes(category))return 'academics'
  return 'services'
 }
 const openNotification=async(n:PortalNotification)=>{
  if(!n.read_at)await markNotificationRead(n.id)
  setNotifications(false);onNavigate?.(notificationRoute(n.category))
 }
 const signOut=async()=>{try{
  if(pushConfigured){try{const token=await disableGiitPushToken();if(token)await giitApi.delete('/me/push/devices',{token})}catch{}}
  await giitAuth.signOut();onNavigate?.('portal')
 }catch{setAuthError('Sign-out could not be completed. Please retry.')}}
 return <div className="min-h-screen bg-paper text-ink lg:flex"><aside className={`${menu?'block':'hidden'} fixed inset-y-0 left-0 z-40 w-64 border-r border-line bg-surface lg:sticky lg:top-0 lg:block lg:h-screen lg:w-60 lg:shrink-0`}><div className="flex items-center gap-3 border-b border-line p-5"><Crest size={24}/><div><p className="text-xs text-muted">{staff?workspaceLabel:'Student portal'}</p></div><button aria-label="Close navigation" onClick={()=>setMenu(false)} className="ml-auto lg:hidden"><X size={20}/></button></div><div className="p-4"><p className="px-3 pb-3 pt-4 text-xs font-medium text-muted">2025/2026 · Semester II</p><nav className="space-y-1">{links.map(l=><button key={l.id} onClick={()=>{onNavigate?.(l.id);setMenu(false)}} className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm ${active===l.id?'bg-brand-soft font-semibold text-brand':'text-muted hover:bg-paper'}`}><l.icon size={18}/>{l.text}</button>)}</nav></div><div className="absolute bottom-0 w-full border-t border-line p-5"><p className="text-xs leading-relaxed text-muted">Institutional Portal<br/>GIIT Digital Services</p><button className="mt-4 flex items-center gap-2 text-sm font-medium text-brand" onClick={()=>onNavigate?.('home')}>GIIT Website <ChevronRight size={14}/></button></div></aside>
 {menu&&<button aria-label="Close navigation overlay" onClick={()=>setMenu(false)} className="fixed inset-0 z-30 bg-ink/40 lg:hidden"/>}
 <div className="min-w-0 flex-1"><div className="relative z-20 border-b border-line bg-surface"><header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8"><div className="flex min-w-0 items-center gap-3"><button aria-label="Open navigation" className="lg:hidden" onClick={()=>setMenu(true)}><Menu size={22}/></button><span className="hidden text-sm text-muted sm:block">{staff?'Workspace':'My GIIT Portal'} / <span className="text-ink">{title}</span></span><span className="text-sm font-semibold sm:hidden">GIIT Portal</span></div><div className="flex items-center gap-3"><button aria-label={`Notifications: ${unreadCount} unread`} aria-expanded={notifications} className="relative rounded-lg p-2 hover:bg-paper" onClick={()=>{setNotifications(!notifications);setProfile(false);if(!notifications)void loadNotifications()}}><Bell size={20}/>{unreadCount>0&&<span className="absolute -right-0.5 -top-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{unreadCount>99?'99+':unreadCount}</span>}</button><button aria-label="Account menu" aria-expanded={profile} onClick={()=>{setProfile(!profile);setNotifications(false)}} className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand">{currentSession.user?.displayName?.charAt(0) || '?'}</span><span className="hidden text-sm font-medium sm:block">{currentSession.user?.displayName || 'Institutional user'}</span></button></div></header>
 {pushPromptVisible&&currentSession.authenticated&&<div role="status" className="mx-4 mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand/20 bg-brand-soft/40 px-4 py-3 sm:mx-8"><div className="min-w-0"><p className="text-sm font-semibold">Enable GIIT notifications on this device</p><p className="mt-1 text-xs leading-relaxed text-muted">Receive important account, academic and campus updates on this phone or computer. You only need to allow notifications once per device.</p>{typeof Notification!=='undefined'&&Notification.permission==='denied'&&<p className="mt-1 text-xs text-danger">Notifications are blocked by your browser. Allow them in this site&apos;s browser settings, then sign in again.</p>}{pushMessage&&<p className="mt-1 text-xs text-muted">{pushMessage}</p>}</div><div className="flex shrink-0 items-center gap-2"><button disabled={pushBusy||!pushConfigured||typeof Notification==='undefined'||Notification.permission==='denied'} onClick={()=>void enablePushOnThisDevice()} className="rounded-md bg-brand px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{pushBusy?'Enabling...':!pushConfigured?'Service preparing':'Enable notifications'}</button><button onClick={()=>setPushPromptVisible(false)} className="rounded-md px-2 py-2 text-xs font-medium text-muted hover:bg-paper">Not now</button></div></div>}
 {notifications&&<div className="absolute right-3 top-16 z-30 w-[min(420px,calc(100vw-24px))] overflow-hidden rounded-xl border border-line bg-surface shadow-xl"><div className="flex items-center justify-between border-b border-line px-4 py-3"><div><h2 className="font-semibold">Notification Centre</h2><p className="mt-0.5 text-xs text-muted">{unreadCount} unread · Personal to your GIIT account</p></div><div className="flex items-center gap-2"><button aria-label="Refresh notifications" onClick={()=>void loadNotifications()} className="rounded-md p-2 text-muted hover:bg-paper"><RefreshCw size={16}/></button>{unreadCount>0&&<button disabled={notificationBusy} onClick={()=>void markAllRead()} className="text-xs font-semibold text-brand disabled:opacity-50">Mark all read</button>}<button onClick={()=>setNotifications(false)} aria-label="Close notifications" className="rounded-md p-2 hover:bg-paper"><X size={18}/></button></div></div>
 {canSendMessages&&<form onSubmit={sendAdminMessage} className="space-y-2 border-b border-line bg-paper/60 p-4"><p className="text-sm font-semibold">Send an account message</p><select aria-label="Recipient group" value={messageAudience} onChange={e=>setMessageAudience(e.target.value)} className="field"><option value="all_accounts">All active accounts</option><option value="students">All students</option><option value="staff">All staff</option><option value="role">Specific staff role</option></select>{messageAudience==='role'&&<input aria-label="Role code" value={messageRole} onChange={e=>setMessageRole(e.target.value)} className="field" placeholder="Role code, e.g. admissions" required/>}<input aria-label="Message title" value={messageTitle} onChange={e=>setMessageTitle(e.target.value)} className="field" placeholder="Message title" maxLength={180} required/><textarea aria-label="Message" value={messageBody} onChange={e=>setMessageBody(e.target.value)} className="field min-h-20 w-full" placeholder="Write the message for the selected accounts…" maxLength={1200} required/><div className="flex items-center justify-between gap-2"><span role="status" className="text-xs text-muted">{messageFeedback}</span><button disabled={messageSending} className="rounded-md bg-brand px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{messageSending?'Sending…':'Send message'}</button></div></form>}{canSendMessages&&messageHistory.length>0&&<div className="border-b border-line px-4 py-3"><p className="mb-2 text-sm font-semibold">Recent message receipts</p><div className="max-h-40 space-y-2 overflow-y-auto">{messageHistory.map((r,i)=><div key={r.message_batch_id+':'+r.recipient_username+i} className="flex items-center justify-between gap-3 text-xs"><span className="min-w-0"><strong className="block truncate">{r.title}</strong><span className="text-muted">{r.recipient_name} · @{r.recipient_username}</span></span><span className={r.acknowledged_at?'text-success':'text-warning'}>{r.acknowledged_at?'Acknowledged':'Awaiting receipt'}</span></div>)}</div></div>}{notificationError&&<p role="alert" className="border-b border-line px-4 py-2 text-xs text-danger">{notificationError}</p>}
 <div className="max-h-[min(65vh,520px)] overflow-y-auto">{notificationItems.map(n=><button key={n.id} onClick={()=>void openNotification(n)} className={`block w-full border-b border-line px-4 py-3 text-left transition hover:bg-paper ${n.read_at?'':'bg-brand-soft/30'}`}><div className="flex items-start gap-3"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read_at?'bg-transparent':'bg-brand'}`}/><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">{n.title}</span><span className="rounded bg-paper px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">{n.portal}</span></span><span className="mt-1 block text-sm leading-relaxed text-muted">{n.message}</span><span className="mt-1.5 block text-[11px] text-muted">{new Date(n.created_at).toLocaleString()} {n.requires_acknowledgement&&!n.acknowledged_at?'· Acknowledgement required':n.acknowledged_at?'· Acknowledged':''}</span></span></div></button>)}
 {!notificationItems.length&&<div className="px-5 py-10 text-center"><Bell size={24} className="mx-auto text-muted"/><p className="mt-3 text-sm font-semibold">No notifications yet</p><p className="mt-1 text-xs text-muted">Updates for your GIIT account will appear here.</p></div>}</div>
 <div className="border-t border-line px-4 py-2 text-[11px] text-muted">Notifications refresh automatically every 30 seconds.</div></div>}
 {profile&&<div className="absolute right-4 top-16 z-30 w-56 rounded-lg border border-line bg-surface p-2 shadow-lg"><p className="border-b border-line px-3 py-3 text-xs text-muted">{currentSession.authenticated ? 'Signed in to GIIT portal' : 'Not authenticated'}</p><button onClick={()=>{setProfile(false);onNavigate?.('services','profile')}} className="block w-full px-3 py-3 text-left text-sm">Profile & preferences</button><div className="border-y border-line px-3 py-3"><p className="text-xs font-semibold">Device notifications</p><p className="mt-1 text-[11px] leading-relaxed text-muted">Receive GIIT portal alerts on this device, including when the portal is closed.</p><button disabled={pushBusy||!pushConfigured} onClick={()=>void togglePushNotifications()} className="mt-2 w-full rounded-md bg-brand px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{pushBusy?'Updating…':!pushConfigured?'Push setup pending':pushEnabled?'Turn off push notifications':'Enable push notifications'}</button>{pushMessage&&<p role="status" className="mt-2 text-[11px] text-muted">{pushMessage}</p>}</div><button onClick={()=>{setProfile(false);void signOut()}} className="flex w-full items-center gap-2 px-3 py-3 text-left text-sm text-danger"><LogOut size={16}/>Sign out</button></div>}
 </div>
 {toastNotification&&<div role="status" aria-live="polite" className="fixed right-4 top-20 z-[60] w-[min(380px,calc(100vw-32px))] rounded-xl border border-brand/30 bg-surface p-4 shadow-2xl"><div className="flex items-start gap-3"><span className="mt-0.5 rounded-full bg-brand-soft p-2 text-brand"><Bell size={18}/></span><button className="min-w-0 flex-1 text-left" onClick={()=>void openNotification(toastNotification)}><span className="block text-xs font-semibold uppercase tracking-wide text-brand">New GIIT notification</span><span className="mt-1 block text-sm font-semibold">{toastNotification.title}</span><span className="mt-1 block text-xs leading-relaxed text-muted">{toastNotification.message}</span><span className="mt-2 block text-xs font-semibold text-brand">Open notification</span></button>{toastNotification.requires_acknowledgement&&!toastNotification.acknowledged_at?<button onClick={()=>void acknowledgeNotification(toastNotification)} className="shrink-0 rounded-md bg-brand px-3 py-2 text-xs font-semibold text-white">I acknowledge</button>:<button aria-label="Dismiss notification" onClick={()=>setToastNotification(null)} className="rounded-md p-1 text-muted hover:bg-paper"><X size={16}/></button>}</div></div>}{authError&&<p role="alert" className="px-4 pt-3 text-sm text-danger">{authError}</p>}<main className="mx-auto max-w-[1440px] p-4 sm:p-8"><div className="mb-7 flex flex-wrap items-start justify-between gap-4"><div><h1 className="font-serif text-3xl font-semibold sm:text-4xl">{title}</h1>{subtitle&&<p className="mt-2 text-sm text-muted">{subtitle}</p>}</div><form className="relative w-full sm:w-60" onSubmit={e=>{e.preventDefault();onNavigate?.('services',search)}}><Search size={16} className="absolute left-3 top-3 text-muted"/><input aria-label="Search services" value={search} onChange={e=>setSearch(e.target.value)} className="field pl-9" placeholder="Search services…"/></form></div>{children}</main>
 <footer className="px-4 py-6 text-xs text-muted sm:px-8">GIIT Digital Services · Need help? <button className="text-brand underline" onClick={()=>onNavigate?.('services','support')}>Contact support</button></footer></div></div>
}
