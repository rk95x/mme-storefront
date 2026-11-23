// Observational logs only. No asset request, cache, shader or rendering override.
import {safeRecord} from './render-log-output.mjs';
export function installHostedRelay(logger,win=globalThis){
 const message='mme-private-render-record-v1',browser=typeof win.document!=='undefined',top=browser&&win.parent===win;
 const forward=record=>{const safe=safeRecord(record);if(!safe)return;if(!browser)win.postMessage({type:message,record:safe});else if(!top)win.parent.postMessage({type:message,record:safe},win.location.origin);else enqueue(safe);};
 let queue=[],pending=null,timer,sending=false,serial=0,customerActive=false;let streamId=win.crypto.randomUUID();
 let lastOutbox,lastTicket,claimTicket,claim;
 const eligible=auth=>{
  if(!top||win.location.hostname==='mme-direct-acceptance.pages.dev'||typeof auth!=='string')return false;
  if(auth!==claimTicket){claimTicket=auth;try{const payload=auth.split('.')[0].replace(/-/g,'+').replace(/_/g,'/');claim=JSON.parse(win.atob(payload.padEnd(Math.ceil(payload.length/4)*4,'=')));}catch{claim=null;}}
  // This only avoids doomed diagnostic submissions. The server still verifies
  // the signature, exact build, scope and expiry before accepting any record.
  return claim?.kind==='startup-qa'&&claim.channel==='qa'&&claim.purpose==='mobile-v032-development'&&/^[a-f0-9-]{36}$/.test(claim.runId||'')&&Number.isFinite(claim.exp)&&claim.exp>Date.now()&&claim.exp<=Date.now()+8*86400000;
 };
 const ticket=()=>{try{const raw=win.localStorage?.getItem('mme-customer-startup-outbox-v3')||'null';if(raw!==lastOutbox){lastOutbox=raw;lastTicket=JSON.parse(raw)?.ticket;}return eligible(lastTicket)?lastTicket:null;}catch{return null;}};
 const persist=()=>{if(!top)return;try{win.sessionStorage.setItem('mme-render-stream-v1',JSON.stringify({streamId,serial,pending,queue,ticket:ticket()}));}catch{console.warn('[MME_RENDER_DELIVERY] Local diagnostic persistence unavailable');}};
 function enqueue(record){const auth=ticket();if(!auth)return;if(record.stage==='customer.tap-to-interactive'&&record.event==='START')customerActive=true;const priority=record.stage.startsWith('customer.')||(customerActive&&!record.stage.startsWith('photograph.')&&record.stage!=='assets.resource');queue.push({record,auth,priority});if(record.stage==='customer.tap-to-interactive'&&['END','ERROR'].includes(record.event))customerActive=false;if(queue.length>4000){queue.shift();console.warn('[MME_RENDER_DELIVERY] Offline diagnostic buffer full; oldest record dropped');}if(queue.length%50===0)persist();schedule(priority||record.event==='ERROR'?0:500);}
 function schedule(ms=1500){if(timer&&ms===0){win.clearTimeout(timer);timer=null;}if(!timer)timer=win.setTimeout(()=>{timer=null;void flush();},ms);}
 async function flush(){if(sending||(!pending&&!queue.length))return;sending=true;
  if(!pending){const chosen=queue.find(x=>x.priority)||queue[0],auth=chosen.auth,records=[];queue=queue.filter(x=>{if(records.length<75&&x.auth===auth&&!!x.priority===!!chosen.priority){records.push(x.record);return false;}return true;});pending={auth,body:{streamId,batch:serial++,records}};persist();}
  try{const r=await win.fetch('/product-renderer/testing/api/render-logs',{method:'POST',headers:{'content-type':'application/json','x-mme-startup-ticket':pending.auth},body:JSON.stringify(pending.body),keepalive:true,signal:AbortSignal.timeout(10000)});const receipt=await r.json();if(r.status===401||r.status===403){try{win.sessionStorage.setItem('mme-render-undelivered-'+streamId+'-'+pending.body.batch,JSON.stringify(pending));}catch{}console.warn('[MME_RENDER_DELIVERY] Invitation rejected; batch retained locally, not saved remotely');pending=null;persist();return;}if(!r.ok||!receipt.stored||receipt.batch!==pending.body.batch||receipt.accepted!==pending.body.records.length)throw Error('Collector did not acknowledge');pending=null;persist();}
  catch{schedule(3000);}finally{sending=false;if(queue.length||pending)schedule(queue.some(x=>x.priority)?100:1500);}
 }
 // Tap listener and render output remain untouched. Additional worker messages
 // are consumed before the application's own worker protocol sees them.
 if(browser&&win.Worker){const Native=win.Worker;win.Worker=new Proxy(Native,{construct(Target,args,newTarget){const worker=Reflect.construct(Target,args,newTarget);worker.addEventListener('message',event=>{if(event.data?.type===message){event.stopImmediatePropagation();forward(event.data.record);}});return worker;}});}
 if(browser)win.addEventListener('message',event=>{if(event.origin===win.location.origin&&event.data?.type===message)forward(event.data.record);});
 logger.addSink(forward);
 if(top){try{const saved=JSON.parse(win.sessionStorage.getItem('mme-render-stream-v1')||'null');if(saved&&/^[a-f0-9-]{36}$/.test(saved.streamId)&&Number.isSafeInteger(saved.serial)){streamId=saved.streamId;serial=saved.serial;queue=(saved.queue||[]).filter(x=>eligible(x.auth)&&safeRecord(x.record)).map(x=>({auth:x.auth,record:safeRecord(x.record),priority:!!x.priority}));pending=saved.pending?.body&&eligible(saved.pending.auth)?saved.pending:null;schedule();}}catch{}win.addEventListener('online',()=>void flush());win.addEventListener('pagehide',()=>{persist();void flush();});}
}
