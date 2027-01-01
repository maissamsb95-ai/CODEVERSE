import { neon } from '@neondatabase/serverless';
import { randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';
const sql=neon(process.env.DATABASE_URL);
function makeToken(user){const payload=Buffer.from(JSON.stringify({sub:user.id,exp:Math.floor(Date.now()/1000)+1209600})).toString('base64url');const sig=createHmac('sha256',process.env.SESSION_SECRET).update(payload).digest('base64url');return payload+'.'+sig}
function validPassword(p,salt,hash){const a=scryptSync(p,salt,64),b=Buffer.from(hash,'hex');return a.length===b.length&&timingSafeEqual(a,b)}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 if(!process.env.DATABASE_URL||!process.env.SESSION_SECRET)return res.status(503).json({error:'Authentication service is not configured.'});
 try{
  await sql.query("CREATE TABLE IF NOT EXISTS cv_users (id BIGSERIAL PRIMARY KEY, display_name VARCHAR(24) NOT NULL, email TEXT UNIQUE NOT NULL, password_salt TEXT NOT NULL, password_hash TEXT NOT NULL, avatar TEXT NOT NULL DEFAULT 'nova', xp INTEGER NOT NULL DEFAULT 0, completed TEXT[] NOT NULL DEFAULT '{}', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())");
  const body=req.body||{},email=String(body.email||'').trim().toLowerCase(),password=String(body.password||'');
  if(!email||password.length<8)return res.status(400).json({error:'Enter a valid email and a password of at least 8 characters.'});
  let user;
  if(body.mode==='register'){
   const name=String(body.name||'').trim().slice(0,24);if(name.length<2)return res.status(400).json({error:'Display name must contain at least 2 characters.'});
   const salt=randomBytes(16).toString('hex'),hash=scryptSync(password,salt,64).toString('hex');
   const rows=await sql.query('INSERT INTO cv_users(display_name,email,password_salt,password_hash) VALUES($1,$2,$3,$4) RETURNING id,display_name,email,avatar,xp,completed',[name,email,salt,hash]);user=rows[0];
  }else{
   const rows=await sql.query('SELECT id,display_name,email,password_salt,password_hash,avatar,xp,completed FROM cv_users WHERE email=$1 LIMIT 1',[email]);user=rows[0];
   if(!user||!validPassword(password,user.password_salt,user.password_hash))return res.status(401).json({error:'Email or password is incorrect.'});
  }
  const profile={id:user.id,name:user.display_name,email:user.email,avatar:user.avatar,xp:user.xp,completed:user.completed||[]};
  return res.status(200).json({token:makeToken(user),profile});
 }catch(e){if(e.code==='23505')return res.status(409).json({error:'An account with this email already exists.'});console.error('auth error',e);return res.status(500).json({error:'Could not complete account request.'})}
}