// Preview-only signed owner invitation. Development scope has separate storage.
import {createHash} from 'node:crypto';
import {DEVELOPMENT_SCOPE,DEVELOPMENT_REPORTS,collectDevelopment,readDevelopment} from './development-collector.mjs';
export const STARTUP_REVISION='s24-startup-1';
export const VIEWER_BUILD='8ee8e4db679525c595f29516eb6283780fe6c3cb29fa18d1f796ec27678cf11b';
export function withStartupCollector(previous,h){return {async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===DEVELOPMENT_REPORTS)return readDevelopment(req,env,h);if(u.pathname!=='/testing/api/startup-check')return previous.fetch(req,env,ctx);
 const {json,verify,cleanReport,collectReport,quota}=h,now=Date.now();
 if(req.method!=='POST'||req.headers.get('origin')!==u.origin||u.hostname==='mme-direct-acceptance.pages.dev')return json({error:'PREVIEW_ORIGIN_REQUIRED'},403);
 if(!env.TEST_REPORTS||!env.MME_OWNER_TEST_ACCESS)return json({error:'REPORTING_UNAVAILABLE'},503);
 const claim=verify(req.headers.get('x-mme-startup-ticket'),env.MME_OWNER_TEST_ACCESS);
 if(claim?.kind!=='startup-qa'||claim.channel!=='qa'||claim.build!==VIEWER_BUILD||claim.revision!==STARTUP_REVISION||claim.exp>now+8*86400000||!/^[a-f0-9]{32}$/.test(claim.nonce||'')||!/^[a-f0-9-]{36}$/.test(claim.runId||''))return json({error:'INVITATION_REQUIRED'},401);
 const development=claim.purpose===DEVELOPMENT_SCOPE;
 if(claim.purpose&&!development)return json({error:'INVALID_SCOPE'},401);
 try{
  const raw=await req.text();if(raw.length>32768)return json({error:'PAYLOAD_TOO_LARGE'},413);const x=JSON.parse(raw);
  const allowed=['prepared','navigation','canonical','scene','shadow','reflections','finishes','first-frame','interactive','failure','timeout','hidden','fallback','resume','cancelled','error'];
  if(!allowed.includes(x.checkpoint)||x.consent!==true)return json({error:'INVALID_CHECKPOINT_OR_CONSENT'},400);
  const current=x.clientRevision==='normal-button-3';
  if(development&&!current)return json({error:'DEVELOPMENT_ATTEMPT_REQUIRED'},400);
  if(current&&!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x.attemptId||''))return json({error:'ATTEMPT_ID_REQUIRED'},400);
  const db=env.TEST_REPORTS,ipKey=h.sign(String(req.headers.get('cf-connecting-ip')||'unknown'),env.MME_OWNER_TEST_ACCESS),pairId='startup-'+claim.nonce;
  const bindings=development?'mobile_v032_dev_bindings':'pairs';
  let binding;try{
   await db.prepare(`INSERT OR IGNORE INTO ${bindings}(id,browser_hash,expires_at) VALUES(?,?,?)`).bind(pairId,ipKey,claim.exp).run();
   binding=await db.prepare(`SELECT browser_hash FROM ${bindings} WHERE id=? AND expires_at>?`).bind(pairId,now).first();
  }catch(error){if(development)return json({error:'DEVELOPMENT_STORAGE_UNAVAILABLE'},503);throw error;}
  if(binding?.browser_hash!==ipKey)return json({error:'INVITATION_ALREADY_BOUND_TO_ANOTHER_NETWORK'},403);
  if(!development&&!await quota(db,'v1:qa:startup:'+claim.nonce+':'+Math.floor(now/60000),40,(Math.floor(now/60000)+1)*60000))return json({error:'QA_RATE_LIMIT'},429);
  // One immutable row per checkpoint; exact retries recover the same receipt.
  const hash=createHash('sha256').update(claim.runId+':'+(current?x.attemptId+':':'')+x.checkpoint).digest('hex');
  const sessionId=hash.slice(0,8)+'-'+hash.slice(8,12)+'-4'+hash.slice(13,16)+'-a'+hash.slice(17,20)+'-'+hash.slice(20,32);
  const report=cleanReport({schema:'mme.acceptance/1.0',sessionId,release:'0.1.32-mobile-adaptive-candidate',build:VIEWER_BUILD,experience:'s24-startup-check',stage:'viewer',consent:true,profile:x.profile,measurements:{viewerStartupMs:x.tapToInteractiveMs,viewerStages:x.stages},errors:x.errors,steps:[{stage:'viewer',status:x.checkpoint==='interactive'?'observed':['failure','timeout'].includes(x.checkpoint)?'issue':'unvisited',elapsedMs:x.elapsedMs}]});
  report.startupCheck={revision:STARTUP_REVISION,runId:claim.runId,checkpoint:x.checkpoint,synthetic:claim.synthetic===true,trustedTap:x.trustedTap===true,physicalDeviceVerified:false,deviceDeclared:'Samsung S24 Ultra',deviceDeclarationSource:'Owner chooses Start S24 Ultra check; not hardware attestation',browserReportedModel:/^SM-[A-Z0-9-]{3,20}$/.test(x.model||'')?x.model:null,modelUnavailable:!/^SM-[A-Z0-9-]{3,20}$/.test(x.model||''),testConfiguration:'tree-of-life / 210 / 12 CEDAR LANE / STANDOFF / SG-MG',visible:x.visible===true,outcome:x.checkpoint==='interactive'?'interactive':x.checkpoint==='failure'?'observed-failure':x.checkpoint==='timeout'?'no-interactive-by-observation-deadline':'incomplete',crashProven:false};
  if(current){
   report.experience='normal-customer-3d';
   const number=(v,max=3600000)=>Number.isFinite(v)&&v>=0&&v<=max?v:null;
   const configuration=Object.fromEntries(['productId','sizeId','face','back','fixing','scene','family','profile','version'].filter(k=>typeof x.configuration?.[k]==='string').map(k=>[k,x.configuration[k].slice(0,100)]));
   Object.assign(report.startupCheck,{clientRevision:x.clientRevision,attemptId:x.attemptId,deviceDeclared:null,deviceDeclarationSource:null,testConfiguration:null,configuration,geometryHash:/^[a-f0-9]{64}$/i.test(x.geometryHash||'')?x.geometryHash:null,
    timeline:(Array.isArray(x.timeline)?x.timeline:[]).slice(-96).filter(s=>allowed.includes(s.stage)&&number(s.elapsedMs)!==null).map(s=>({stage:s.stage,elapsedMs:s.elapsedMs})),
    spans:(Array.isArray(x.spans)?x.spans:[]).slice(-80).filter(s=>typeof s.name==='string'&&/^[a-zA-Z0-9_.-]{1,100}$/.test(s.name)&&Number.isFinite(s.startMs)&&Math.abs(s.startMs)<3600000&&number(s.durationMs)!==null).map(s=>({name:s.name,startMs:s.startMs,durationMs:s.durationMs})),
    selection:typeof x.selection?.mode==='string'?{mode:x.selection.mode.slice(0,40),fallbacks:Array.isArray(x.selection.events)?x.selection.events.filter(e=>e.type==='fallback').length:null}:null,
    outcome:x.checkpoint==='cancelled'?'customer-returned-before-interactive':report.startupCheck.outcome});
  }
  let response;try{response=development?await collectDevelopment(db,report,now,json):await collectReport(db,report,'qa',ipKey,now);}catch(error){if(development)return json({error:'DEVELOPMENT_STORAGE_UNAVAILABLE'},503);throw error;}
  if(!current||!response.ok)return response;
  const receipt=await response.json();return json({...receipt,attemptId:x.attemptId,checkpoint:x.checkpoint},response.status);
 }catch{return json({error:'INVALID_REQUEST_OR_STORAGE_UNAVAILABLE'},400);}
}};}
