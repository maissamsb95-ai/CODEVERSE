import { neon } from '@neondatabase/serverless';
import { createHmac, timingSafeEqual } from 'node:crypto';
const sql=neon(process.env.DATABASE_URL);
const XP={hello:100,variable:150,loop:250,bug:300,function:450};
function userId(req){const raw=(req.headers.authorization||'').replace(/^Bearer\s+/i,''),parts=raw.split('.');if(parts.length!==2||!process.env.SESSION_SECRET)return null;const expected=createHmac('sha256',process.env.SESSION_SECRET).update(parts[0]).digest('base64url'),a=Buffer.from(parts[1]),b=Buffer.from(expected);if(a.length!==b.length||!timingSafeEqual(a,b))return null;try{const p=JSON.parse(Buffer.from(parts[0],'base64url').toString());return p.exp>Date.now()/1000?p.sub:null}catch{return null}}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');const id=userId(req);if(!id)return res.status(401).json({error:'Please sign in again.'});
 try{
  if(req.method==='GET'){const rows=await sql.query('SELECT id,display_name,email,avatar,xp,completed FROM cv_users WHERE id=$1 LIMIT 1',[id]);if(!rows[0])return res.status(404).json({error:'Profile not found'});const u=rows[0];return res.status(200).json({profile:{id:u.id,name:u.display_name,email:u.email,avatar:u.avatar,xp:u.xp,completed:u.completed||[]}})}
  if(req.method==='POST'){const mission=String(req.body?.missionId||'');if(!Object.hasOwn(XP,mission))return res.status(400).json({error:'Unknown mission'});const rows=await sql.query("UPDATE cv_users SET completed=CASE WHEN NOT ($1=ANY(completed)) THEN array_append(completed,$1) ELSE completed END, xp=xp+CASE WHEN NOT ($1=ANY(completed)) THEN $2 ELSE 0 END WHERE id=$3 RETURNING xp,completed",[mission,XP[mission],id]);if(!rows[0])return res.status(404).json({error:'Profile not found'});return res.status(200).json({xp:rows[0].xp,completed:rows[0].completed})}
  return res.status(405).json({error:'Method not allowed'});
 }catch(e){console.error('progress error',e);return res.status(500).json({error:'Could not save progress.'})}
}