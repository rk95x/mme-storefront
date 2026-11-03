// Isolated development evidence. No participant/canonical tables or quota counters.
import {randomUUID} from 'node:crypto';
export const DEVELOPMENT_SCOPE='mobile-v032-development';
export const DEVELOPMENT_REPORTS='/testing/api/development-startup-reports';
export const DEVELOPMENT_SCHEMA=`
CREATE TABLE IF NOT EXISTS mobile_v032_dev_reports(id TEXT PRIMARY KEY,session_id TEXT NOT NULL UNIQUE,run_id TEXT NOT NULL,attempt_id TEXT NOT NULL,created_at INTEGER NOT NULL,body TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS mobile_v032_dev_run ON mobile_v032_dev_reports(run_id,id);
CREATE TABLE IF NOT EXISTS mobile_v032_dev_bindings(id TEXT PRIMARY KEY,browser_hash TEXT NOT NULL,expires_at INTEGER NOT NULL);
`;
export async function collectDevelopment(db,report,now,json){
 const canonical=JSON.stringify(report),id=randomUUID();
 // The UNIQUE session key is also the concurrency guard. Never overwrite evidence.
 await db.prepare('INSERT OR IGNORE INTO mobile_v032_dev_reports(id,session_id,run_id,attempt_id,created_at,body) VALUES(?,?,?,?,?,?)')
  .bind(id,report.sessionId,report.startupCheck.runId,report.startupCheck.attemptId,now,canonical).run();
 const row=await db.prepare('SELECT id,body FROM mobile_v032_dev_reports WHERE session_id=?').bind(report.sessionId).first();
 if(!row)return json({error:'DEVELOPMENT_STORAGE_UNAVAILABLE'},503);
 if(row.body!==canonical)return json({error:'SESSION_ALREADY_SUBMITTED'},409);
 return json({stored:true,id:row.id,release:report.release,build:report.build,collectionChannel:'qa',storageScope:DEVELOPMENT_SCOPE,codexAutoDelivery:false,recoveredReceipt:row.id!==id},row.id===id?201:200);
}
export async function readDevelopment(req,env,h){
 const {json,verify}=h,u=new URL(req.url);
 if(u.hostname==='mme-direct-acceptance.pages.dev')return json({error:'PREVIEW_ORIGIN_REQUIRED'},403);
 if(req.method!=='GET')return json({error:'METHOD_NOT_ALLOWED'},405);
 const raw=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith('__Host-mme_testing_owner='))?.slice('__Host-mme_testing_owner='.length);
 if(!env.MME_OWNER_TEST_ACCESS||verify(raw,env.MME_OWNER_TEST_ACCESS)?.kind!=='owner')return json({error:'OWNER_REQUIRED'},401);
 const run=u.searchParams.get('runId'),after=u.searchParams.get('after')||'';
 if(run&&!/^[a-f0-9-]{36}$/.test(run)||after&&!/^[a-f0-9-]{36}$/.test(after))return json({error:'INVALID_CURSOR_OR_RUN'},400);
 try{
  const db=env.TEST_REPORTS;
  // Bounded response pagination is not a testing quota. UUID order avoids timestamp ties.
  const rows=(await db.prepare('SELECT id,created_at,body FROM mobile_v032_dev_reports WHERE id>?'+(run?' AND run_id=?':'')+' ORDER BY id LIMIT 100').bind(...(run?[after,run]:[after])).all()).results;
  const usage=await db.prepare('SELECT COUNT(*) AS records,COALESCE(SUM(length(CAST(body AS BLOB))),0) AS bodyBytes FROM mobile_v032_dev_reports').first();
  return json({reports:rows.map(r=>({...r,body:JSON.parse(r.body)})),collectionChannel:'qa',storageScope:DEVELOPMENT_SCOPE,nextAfter:rows.length===100?rows.at(-1).id:null,usage},200,{'cache-control':'no-store'});
 }catch{return json({error:'DEVELOPMENT_STORAGE_UNAVAILABLE'},503);}
}
