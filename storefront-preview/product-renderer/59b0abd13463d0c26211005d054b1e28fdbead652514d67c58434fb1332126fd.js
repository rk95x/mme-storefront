
import {assertCustomerRangeAvailable} from './range-availability.mjs';
import {needsPreviewRefresh} from './checkout-presentation.mjs';
// TEST browser previews keep the existing basket and checkout; authoritative records
// are loaded under the current session before the existing checkout request proceeds.
const originalFetch=window.fetch.bind(window),key='bradleys-customer-basket-v1';
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
const basket=()=>JSON.parse(localStorage.getItem(key)||'[]');
async function validateLine(line){
 assertCustomerRangeAvailable(line.record);
 if(needsPreviewRefresh(line))throw Error('Choose Edit design, then add this sign again to save its matching 3D preview.');
 const r=await originalFetch('/api/cycles/designs/'+line.record.id,{credentials:'same-origin',cache:'no-store'});if(!r.ok){let detail;try{detail=await r.json()}catch{}console.error('[MME basket validation]',JSON.stringify({status:r.status,code:detail?.error}));throw Error(r.status===401||r.status===403?'This browser cannot access this saved sign. Use its private recovery link or reopen the design.':'The saved-sign check could not finish. Your basket is retained; please retry checkout.');}const d=await r.json();assertCustomerRangeAvailable(d);if(!d.approvedBrowserPreview)return null;
 if(stable(line.record)!==stable(d))throw Error('This basket sign has changed. Open it and add the matching preview again.');
 const payload={previewId:d.approvedBrowserPreview.id,revision:d.configurationRevision,configuration:d.approvedBrowserPreview.config};
 const v=await originalFetch('/api/cycles/designs/'+d.id+'/browser-validation',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});if(!v.ok){let detail;try{detail=await v.json()}catch{}console.error('[MME preview validation]',JSON.stringify({status:v.status,code:detail?.error}));throw Error(v.status>=500||v.status===429?'The saved-sign check could not finish. Your basket is retained; please retry checkout.':'This preview needs current design validation. Open the sign and save it again.');}return payload;
}
// Reuse only the exact immutable line checked moments ago. Checkout still
// performs authoritative server validation; this removes duplicate UI preflights.
const validationCache=new Map();
function checked(line){const id=stable(line),now=Date.now(),old=validationCache.get(id);if(old&&old.expires>now)return old.promise;const entry={expires:now+60000};entry.promise=validateLine(line).then(value=>{entry.expires=Date.now()+300000;return value;}).catch(e=>{validationCache.delete(id);throw e;});validationCache.set(id,entry);for(const [k,v]of validationCache)if(v.expires<=now)validationCache.delete(k);return entry.promise;}
async function checkedLines(lines){const results=new Array(lines.length);let next=0;await Promise.all(Array.from({length:Math.min(2,lines.length)},async()=>{for(;;){const i=next++;if(i>=lines.length)return;notice('Checking saved sign '+(i+1)+' of '+lines.length+'…');results[i]=await checked(lines[i]);}}));return results;}
let bypass=false;
function notice(message){let p=document.getElementById('browser-basket-proof');if(!p){p=document.createElement('p');p.id='browser-basket-proof';p.setAttribute('role','status');p.style.cssText='padding:12px 20px;background:#edf3ee;color:#20362e';document.body.prepend(p)}p.textContent=message;}

document.addEventListener('click',async e=>{const button=e.target.closest('button');if(bypass||!button||!/(proceed to checkout|continue to stripe)/i.test(button.textContent))return;const lines=basket();if(!lines.some(l=>l.record?.approvedBrowserPreview)){for(const line of lines){try{assertCustomerRangeAvailable(line.record)}catch(error){e.preventDefault();e.stopImmediatePropagation();notice(error.message);return;}}return;}e.preventDefault();e.stopImmediatePropagation();button.disabled=true;try{const fingerprint=stable(lines);await checkedLines(lines);if(stable(basket())!==fingerprint)throw Error('Your basket changed. Check it again.');notice('Your saved signs are ready for checkout.');button.disabled=false;bypass=true;button.click();}catch(error){notice(error.message)}finally{bypass=false;button.disabled=false}},true);
window.fetch=async(input,options)=>{
 const u=new URL(typeof input==='string'||input instanceof URL?input:input.url,location.href);
 if(u.origin===location.origin&&u.pathname==='/api/sandbox/checkout'&&options?.method?.toUpperCase()==='POST'){
  const body=JSON.parse(options.body),lines=basket(),before=stable(lines);
  const requestedLines=(body.lines||[]).map(requested=>{const line=lines.find(l=>l.id===requested.lineId&&l.record.id===requested.designId);if(!line)throw Error('Basket line changed. Reload your basket.');return line;});let previews;try{previews=await checkedLines(requestedLines);}catch(error){error.mmePreflightFailure=true;throw error;}for(let i=0;i<previews.length;i++)if(previews[i])body.lines[i].browserPreview=previews[i];
  if(stable(basket())!==before)throw Error('Basket changed during validation.');notice('Your saved signs are checked. Preparing secure checkout…');const {mmeTimeoutMs,...networkOptions}=options;options={...networkOptions,body:JSON.stringify(body),...(mmeTimeoutMs?{signal:AbortSignal.timeout(mmeTimeoutMs)}:{})};
 }
 return originalFetch(input,options);
};
