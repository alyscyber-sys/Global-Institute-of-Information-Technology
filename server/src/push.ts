import { createSign } from 'node:crypto'
import { pool } from './db.js'

type FirebaseServiceAccount = { project_id:string; client_email:string; private_key:string }
let workerBusy=false
let cachedAccount:FirebaseServiceAccount|null=null
let cachedAccessToken=''
let accessTokenExpiresAt=0

function firebaseConfigured() {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_SERVICE_ACCOUNT_BASE64)
}

function serviceAccount():FirebaseServiceAccount {
  if(cachedAccount)return cachedAccount
  const raw=process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    ? process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    : Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64||'','base64').toString('utf8')
  const parsed=JSON.parse(raw) as FirebaseServiceAccount
  if(!parsed.project_id||!parsed.client_email||!parsed.private_key)throw new Error('Firebase service account is missing project_id, client_email or private_key.')
  cachedAccount=parsed
  return parsed
}

async function getGoogleAccessToken():Promise<string> {
  if(cachedAccessToken&&accessTokenExpiresAt>Date.now()+60000)return cachedAccessToken
  const account=serviceAccount()
  const now=Math.floor(Date.now()/1000)
  const enc=(value:unknown)=>Buffer.from(JSON.stringify(value)).toString('base64url')
  const unsigned=enc({alg:'RS256',typ:'JWT'})+'.'+enc({
    iss:account.client_email,
    scope:'https://www.googleapis.com/auth/firebase.messaging',
    aud:'https://oauth2.googleapis.com/token',
    iat:now,
    exp:now+3600
  })
  const signer=createSign('RSA-SHA256')
  signer.update(unsigned)
  signer.end()
  const assertion=unsigned+'.'+signer.sign(account.private_key,'base64url')
  const response=await fetch('https://oauth2.googleapis.com/token',{
    method:'POST',
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})
  })
  const result=await response.json() as {access_token?:string;expires_in?:number;error?:string}
  if(!response.ok||!result.access_token)throw new Error('Google service-account authentication failed: '+(result.error||response.statusText))
  cachedAccessToken=result.access_token
  accessTokenExpiresAt=Date.now()+Number(result.expires_in||3600)*1000
  return cachedAccessToken
}

const publicAppUrl=(process.env.GIIT_PUBLIC_APP_URL||'https://global-institute-of-information-technology.alyscyber.workers.dev').replace(/\/$/,'')
async function sendFcmMessage(token:string,data:Record<string,string>,accessToken:string,projectId:string) {
  const response=await fetch('https://fcm.googleapis.com/v1/projects/'+encodeURIComponent(projectId)+'/messages:send',{
    method:'POST',
    headers:{Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},
    body:JSON.stringify({message:{token,data,webpush:{headers:{TTL:'86400'},fcmOptions:{link:data.url}}}})
  })
  if(response.ok)return {success:true,invalid:false,error:''}
  const result=await response.json().catch(()=>({})) as {error?:{message?:string;status?:string;details?:Array<{errorCode?:string}>}}
  const code=result.error?.details?.find(x=>x.errorCode)?.errorCode||result.error?.status||''
  return {success:false,invalid:['UNREGISTERED','NOT_FOUND'].includes(code),error:result.error?.message||response.statusText}
}

async function processPushQueue() {
  if(workerBusy||!firebaseConfigured())return
  workerBusy=true
  try {
    const account=serviceAccount()
    const accessToken=await getGoogleAccessToken()
    const claimed=await pool.query(`
      WITH picked AS (
        SELECT notification_id FROM notification_push_outbox
        WHERE (status='pending' AND available_at<=now())
           OR (status='processing' AND locked_at<now()-interval '3 minutes')
        ORDER BY created_at LIMIT 20 FOR UPDATE SKIP LOCKED
      )
      UPDATE notification_push_outbox q
      SET status='processing',locked_at=now(),attempts=q.attempts+1
      FROM picked WHERE q.notification_id=picked.notification_id
      RETURNING q.notification_id,q.attempts
    `)
    for(const job of claimed.rows as Array<{notification_id:string;attempts:number}>) {
      try {
        const [notice,devices]=await Promise.all([
          pool.query('SELECT recipient_user_id,title,message,portal,category,action_url FROM user_notifications WHERE id=$1',[job.notification_id]),
          pool.query('SELECT id,token FROM user_push_devices WHERE user_id=(SELECT recipient_user_id FROM user_notifications WHERE id=$1) AND enabled=true',[job.notification_id])
        ])
        if(!notice.rowCount||!devices.rowCount) {
          await pool.query("UPDATE notification_push_outbox SET status='delivered',delivered_at=now(),locked_at=NULL WHERE notification_id=$1",[job.notification_id])
          continue
        }
        const n=notice.rows[0]
        const path=typeof n.action_url==='string'&&n.action_url.startsWith('/')?n.action_url:'/'
        const url=new URL(path,publicAppUrl).toString()
        const data={notificationId:job.notification_id,title:String(n.title).slice(0,180),body:String(n.message).slice(0,1200),portal:String(n.portal),category:String(n.category),url}
        const deliveries=await Promise.all(devices.rows.map((d:{id:string;token:string})=>sendFcmMessage(d.token,data,accessToken,account.project_id)))
        const invalid=devices.rows.filter((_:unknown,index:number)=>deliveries[index]?.invalid).map((d:{id:string})=>d.id)
        if(invalid.length)await pool.query('UPDATE user_push_devices SET enabled=false WHERE id=ANY($1::uuid[])',[invalid])
        const retryableFailure=deliveries.some(x=>!x.success&&!x.invalid)
        if(!retryableFailure) {
          await pool.query("UPDATE notification_push_outbox SET status='delivered',delivered_at=now(),locked_at=NULL,last_error=NULL WHERE notification_id=$1",[job.notification_id])
        } else {
          const message=deliveries.find(x=>!x.success&&!x.invalid)?.error||'FCM did not accept the notification'
          const failed=job.attempts>=5
          await pool.query("UPDATE notification_push_outbox SET status=$2,available_at=now()+make_interval(secs=>$3),locked_at=NULL,last_error=$4 WHERE notification_id=$1",[job.notification_id,failed?'failed':'pending',Math.min(3600,30*Math.pow(2,job.attempts-1)),message.slice(0,1000)])
        }
      } catch(error) {
        const failed=job.attempts>=5
        const message=error instanceof Error?error.message:'Push delivery failed'
        await pool.query("UPDATE notification_push_outbox SET status=$2,available_at=now()+make_interval(secs=>$3),locked_at=NULL,last_error=$4 WHERE notification_id=$1",[job.notification_id,failed?'failed':'pending',Math.min(3600,30*Math.pow(2,job.attempts-1)),message.slice(0,1000)]).catch(()=>{})
      }
    }
  } catch(error) {
    console.error('GIIT push delivery worker error',error instanceof Error?error.message:'Unknown error')
  } finally {
    workerBusy=false
  }
}

export function startGiitPushWorker() {
  if(!giitFcmReady()) {
    console.log('GIIT FCM push is not enabled: Firebase service-account credentials are missing or invalid.')
    return
  }
  const timer=setInterval(()=>void processPushQueue(),5000)
  timer.unref()
  void processPushQueue()
  console.log('GIIT FCM push delivery worker started.')
}

export function giitFcmReady() {
  try { if(!firebaseConfigured())return false;serviceAccount();return true } catch { return false }
}
