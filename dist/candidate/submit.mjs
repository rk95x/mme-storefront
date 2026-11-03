import {cleanTurbo,TURBO_SCHEMA,MAX_TURBO_BYTES} from '../guided/turbo-schema.mjs';
import {inspectReportSize} from '../guided/turbo-compact.mjs';
export const COLLECTOR='https://mme-direct-acceptance.pages.dev/testing/api/';
export function submissionPayload(report,release){
 const turbo=cleanTurbo({...report,schema:TURBO_SCHEMA,packing:{...inspectReportSize(report),method:'Versioned compact upload; nested size paths overlap; complete original download retained'}});
 return {schema:'mme.acceptance/1.0',sessionId:report.id,release:release.senderRelease,build:release.guidedCodeSHA256,experience:'turbo-bee',stage:'viewer',consent:true,profile:{},measurements:{viewerStartupMs:report.runs?.[0]?.firstVisibleMs},steps:[],errors:[],feedback:{},turbo};
}
export async function submitReport(payload,{fetchImpl=fetch,timeoutMs=25000}={}){
 const text=JSON.stringify(payload);if(new TextEncoder().encode(text).length>MAX_TURBO_BYTES)throw Error('Report exceeds collector limit. Your full local report is retained.');
 async function post(route,body,ticket){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);try{
  const response=await fetchImpl(COLLECTOR+route,{method:'POST',mode:'cors',credentials:'omit',redirect:'error',signal:controller.signal,headers:{'content-type':'application/json',...(ticket?{'x-mme-ticket':ticket}:{})},body:JSON.stringify(body)});
  let data;try{data=await response.json();}catch{throw Error('Collector returned a non-JSON response (HTTP '+response.status+').');}
  if(!response.ok)throw Error('Collector '+route+': '+(data.error||'HTTP '+response.status));return data;
 }catch(e){if(e.name==='AbortError')throw Error('Collector '+route+' timed out. Receipt is unconfirmed; retry Send Report safely.');throw e;}finally{clearTimeout(timer);}}
 const ticket=await post('ticket',{});if(typeof ticket.ticket!=='string')throw Error('Collector did not issue a submission ticket.');
 const result=await post('submit',payload,ticket.ticket);
 if(result.stored!==true||!/^[-a-f0-9]{36}$/.test(result.id||'')||result.release!==payload.release||result.build!==payload.build)throw Error('Collector response did not confirm this report. Receipt is unconfirmed.');
 return {uploaded:true,reportId:result.id,receivedAt:new Date().toISOString(),release:result.release,build:result.build,retentionDays:result.retentionDays,mechanism:'existing-mme-acceptance-collector',codexAutoDelivery:false};
}
