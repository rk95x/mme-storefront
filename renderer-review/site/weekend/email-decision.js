const key='mme-showroom-email-decision-v1';
export function emailDecision(storage=sessionStorage){
 const read=()=>{try{return JSON.parse(storage.getItem(key)||'null')||{choice:'unset'};}catch{return {choice:'unset'};}};
 return {read,set(choice,customerEmail){const prior=read();storage.setItem(key,JSON.stringify({choice,...((customerEmail||prior.customerEmail)?{customerEmail:customerEmail||prior.customerEmail}:{})}));},shouldOfferFinished(){return read().choice==='skipped';}};
}
