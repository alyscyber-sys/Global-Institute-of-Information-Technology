import type { MessagePayload } from '@firebase/messaging'

const env=import.meta.env
const config={
  apiKey:env.VITE_FIREBASE_API_KEY||'',
  authDomain:env.VITE_FIREBASE_AUTH_DOMAIN||'',
  projectId:env.VITE_FIREBASE_PROJECT_ID||'',
  storageBucket:env.VITE_FIREBASE_STORAGE_BUCKET||'',
  messagingSenderId:env.VITE_FIREBASE_MESSAGING_SENDER_ID||'',
  appId:env.VITE_FIREBASE_APP_ID||''
}
const vapidKey=env.VITE_FIREBASE_VAPID_KEY||''
const configured=Boolean(config.apiKey&&config.projectId&&config.messagingSenderId&&config.appId&&vapidKey)

export function isGiitPushClientConfigured(){return configured}

async function getApp(){
  if(!configured)throw new Error('GIIT push notifications are not configured yet.')
  const sdk=await import('@firebase/app')
  return sdk.getApps().length?sdk.getApp():sdk.initializeApp(config)
}

async function supportedMessaging(){
  if(!configured||typeof window==='undefined'||!('serviceWorker'in navigator))return null
  try{
    const sdk=await import('@firebase/messaging')
    if(!(await sdk.isSupported()))return null
    return sdk.getMessaging(await getApp())
  }catch{return null}
}

async function serviceWorkerRegistration(){
  const params=new URLSearchParams(config as Record<string,string>)
  return navigator.serviceWorker.register('/firebase-messaging-sw.js?'+params.toString(),{scope:'/',updateViaCache:'none'})
}

export async function requestGiitPushToken():Promise<string|null>{
  if(typeof Notification==='undefined')throw new Error('Browser notifications are not available on this device.')
  const permissionRequest=Notification.permission==='default'?Notification.requestPermission():Promise.resolve(Notification.permission)
  const permission=await permissionRequest
  if(permission!=='granted')throw new Error(permission==='denied'?'Browser notifications are blocked. Enable them in your browser settings.':'Notification permission was not granted.')
  const sdk=await import('@firebase/messaging')
  const messaging=await supportedMessaging()
  if(!messaging)throw new Error('Push notifications are not supported in this browser or device.')
  const registration=await serviceWorkerRegistration()
  const token=await sdk.getToken(messaging,{vapidKey,serviceWorkerRegistration:registration})
  return token||null
}

export async function disableGiitPushToken():Promise<string|null>{
  const sdk=await import('@firebase/messaging')
  const messaging=await supportedMessaging()
  if(!messaging)return null
  const registration=await serviceWorkerRegistration()
  const token=await sdk.getToken(messaging,{vapidKey,serviceWorkerRegistration:registration})
  await sdk.deleteToken(messaging)
  return token||null
}

export async function listenForGiitPush(onPush:(payload:MessagePayload)=>void):Promise<(()=>void)|null>{
  const sdk=await import('@firebase/messaging')
  const messaging=await supportedMessaging()
  if(!messaging)return null
  return sdk.onMessage(messaging,onPush)
}
