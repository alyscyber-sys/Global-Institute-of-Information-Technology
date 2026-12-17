import 'dotenv/config'
import { hash } from 'argon2'
import { z } from 'zod'
import { pool } from './db.js'

const schema=z.object({
 username:z.string().min(3).max(64).regex(/^[a-zA-Z0-9._-]+$/),
 displayName:z.string().min(2).max(120),
 email:z.string().email().optional(),
 password:z.string().min(8).max(128)
})
const [username,displayName,email]=process.argv.slice(2)
const parsed=schema.safeParse({username,displayName,email:email||undefined,password:process.env.GIIT_BOOTSTRAP_PASSWORD})
if(!parsed.success){
 console.error('Bootstrap requires username, display name, optional email and GIIT_BOOTSTRAP_PASSWORD (minimum 8 characters).')
 process.exitCode=1
 await pool.end()
}else{
 const p=parsed.data,client=await pool.connect()
 try{
  const passwordHash=await hash(p.password,{type:2,memoryCost:19456,timeCost:2,parallelism:1})
  await client.query('BEGIN')
  const existing=await client.query("SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id WHERE r.code='administrator' LIMIT 1")
  if(existing.rowCount){throw new Error('An administrator already exists. Bootstrap is disabled.')}
  const created=await client.query(
   "INSERT INTO users(username,email,display_name,password_hash,account_type,status,verification_status) VALUES($1,$2,$3,$4,'staff','active','verified') RETURNING id",
   [p.username,p.email??null,p.displayName,passwordHash])
  const role=await client.query("SELECT id FROM roles WHERE code='administrator'")
  if(!role.rowCount)throw new Error('Administrator role is missing. Apply database migrations first.')
  await client.query('INSERT INTO user_roles(user_id,role_id) VALUES($1,$2)',[created.rows[0].id,role.rows[0].id])
  await client.query("INSERT INTO audit_log(actor_user_id,action,target_type,target_id) VALUES($1::uuid,'identity.admin.bootstrap','user',$2::text)",[created.rows[0].id,String(created.rows[0].id)])
  await client.query('COMMIT')
  console.log('GIIT initial administrator created and verified. Sign in through the GIIT Digital Campus.')
 }catch(e){
  await client.query('ROLLBACK')
  console.error(e instanceof Error?e.message:'Administrator bootstrap failed.')
  process.exitCode=1
 }finally{client.release();await pool.end()}
}
