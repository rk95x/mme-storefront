// TEST browser previews keep the existing basket and checkout; authoritative records
// are loaded under the current session before the existing checkout request proceeds.
const originalFetch=window.fetch.bind(window),key='bradleys-customer-basket-v1';
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
const basket=()=>JSON.parse(localStorage.getItem(key)||'[]');
async function checked(line){
 const r=await originalFetch('/api/cycles/designs/'+line.record.id,{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('Open your private recovery link to restore this sign before checkout.');const d=await r.json();if(!d.approvedBrowserPreview)return null;
 if(stable(line.record)!==stable(d))throw Error('This basket sign has changed. Open it and add the matching preview again.');
 const payload={previewId:d.approvedBrowserPreview.id,revision:d.configurationRevision,configuration:d.approvedBrowserPreview.config};
 const v=await originalFetch('/api/cycles/designs/'+d.id+'/browser-validation',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});if(!v.ok)throw Error('This preview needs current design validation. Open the sign and save it again.');return payload;
}
let bypass=false;
function notice(message){let p=document.getElementById('browser-basket-proof');if(!p){p=document.createElement('p');p.id='browser-basket-proof';p.setAttribute('role','status');p.style.cssText='padding:12px 20px;background:#edf3ee;color:#20362e';document.body.prepend(p)}p.textContent=message;}
if(basket().some(l=>l.record?.approvedBrowserPreview))notice('Browser preview designs: the basket shows the server-validated drawing of your exact sign. Colours are listed beside it.');
document.addEventListener('click',async e=>{const button=e.target.closest('button');if(bypass||!button||!/(proceed to checkout|continue to stripe)/i.test(button.textContent))return;const lines=basket();if(!lines.some(l=>l.record?.approvedBrowserPreview))return;e.preventDefault();e.stopImmediatePropagation();button.disabled=true;try{const fingerprint=stable(lines);for(const line of lines)await checked(line);if(stable(basket())!==fingerprint)throw Error('Your basket changed. Check it again.');notice('Exact saved designs validated for this session. TEST manufacturing hold remains in place.');button.disabled=false;bypass=true;button.click();}catch(error){notice(error.message)}finally{bypass=false;button.disabled=false}},true);
window.fetch=async(input,options)=>{
 const u=new URL(typeof input==='string'||input instanceof URL?input:input.url,location.href);
 if(u.origin===location.origin&&u.pathname==='/api/sandbox/checkout'&&options?.method?.toUpperCase()==='POST'){
  const body=JSON.parse(options.body),lines=basket(),before=stable(lines);
  for(const requested of body.lines||[]){const line=lines.find(l=>l.id===requested.lineId&&l.record.id===requested.designId);if(!line)throw Error('Basket line changed. Reload your basket.');const preview=await checked(line);if(preview)requested.browserPreview=preview;}
  if(stable(basket())!==before)throw Error('Basket changed during validation.');options={...options,body:JSON.stringify(body)};
 }
 return originalFetch(input,options);
};
