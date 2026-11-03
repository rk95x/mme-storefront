// Retain the exact image bytes already displayed. No resizing, rerender or
// replacement of approved materials; browser snapshots remain saved drafts.
export function assertCurrentPreview(item,expected){if(!item||!expected||item.status!=='READY'||item.revision!==expected.revision||item.asset!==expected.asset||JSON.stringify(item.config)!==JSON.stringify(expected.config))throw Error('Your design changed. Save the latest preview.');}
export async function savePreview(item,email,release){
 if(item?.status!=='READY'||!item.asset)throw Error('Wait for the preview matching your choices.');
 const response=await fetch(item.asset);if(!response.ok)throw Error('Your displayed preview could not be saved.');
 const blob=await response.blob();if(blob.size>950000)throw Error('This preview is too large to save in the current test. Your design remains open.');
 const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const r=await fetch('/recovery-api/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({config:item.config,image:{contentType:blob.type,bytesBase64:btoa(binary)},release,customerEmail:email,consent:true})});
 const result=await r.json();if(!r.ok)throw Error(result.error==='INVALID_EMAIL'?'Enter a valid email address.':result.error==='PLEASE_TRY_LATER'?'Please wait before trying again.':'Saving could not be completed. Your design remains open.');return result;
}
export function saveForm(container,item,save){
 container.replaceChildren();const form=document.createElement('form');form.className='finished-email';form.innerHTML='<label>Save this sign and email a private link<input name="email" type="email" autocomplete="email" required maxlength="254"></label><p><label><input name="consent" type="checkbox" required> Save my wording, choices and this preview securely, and email me a 30-day recovery link. No marketing signup.</label></p><button type="submit">Save and email my sign</button><p><small>Your private link works on your phone or another browser for 30 days. After expiry, request a fresh link to the same saved design.</small></p><p role="status" aria-live="polite"></p>';
 container.append(form);form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('button'),status=form.querySelector('[role=status]');button.disabled=true;status.textContent='Saving your sign…';try{const result=await save(new FormData(form).get('email'),item);status.textContent=result.emailAccepted?'Saved securely. Check your inbox for the private link.':'Saved securely, but email delivery was not confirmed. Use the recovery page to request a fresh link.';const a=document.createElement('a');a.href=result.recoveryUrl;a.textContent='Open saved-design recovery';status.append(document.createElement('br'),a);button.hidden=true;}catch(e){status.textContent=e.message;button.disabled=false;}};
}
