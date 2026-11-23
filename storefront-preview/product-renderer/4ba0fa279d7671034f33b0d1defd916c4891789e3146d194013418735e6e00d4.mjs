const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Availability comes from the existing offer authority, including size/mounting.
// No renderer, geometry, network request or image is created by these controls.
export function colourChoices(product,config,isAvailable) {
 const valid=(face,back)=>face!==back&&product.face.some(m=>m.id===face)&&
  product.back.some(m=>m.id===back)&&product.pairs[face]?.includes(back)&&
  isAvailable({...config,face,back});
 return {
  valid,
  fronts:product.face.filter(m=>product.back.some(b=>valid(m.id,b.id))),
  backs:face=>product.back.filter(m=>valid(face,m.id))
 };
}

export function mountPreAnimationColours(host,product,config,{isAvailable,onChange}) {
 const choices=colourChoices(product,config,isAvailable);
 let face=choices.fronts.some(m=>m.id===config.face)?config.face:choices.fronts[0]?.id||'';
 let back=choices.valid(face,config.back)?config.back:'';
 const tile=(role,m)=>`<button type="button" class="finish-choice" data-colour-role="${role}" data-colour-id="${escape(m.id)}" aria-pressed="false" aria-label="${role==='face'?'Front':'Backing'}: ${escape(m.name)}"><span class="finish-sample ${m.type==='mirror-acrylic'?'mirror':''}" style="--finish-colour:${escape(m.colour)}" aria-hidden="true"></span><span>${escape(m.name)}</span></button>`;
 host.innerHTML=`<h2>Choose your colours</h2><p>Watch your chosen colours come to life. You can change them again in 3D.</p><details class="finish-panel" data-finish-panel="face"><summary>Front acrylic <strong data-selected-face></strong><span class="finish-edit">Change</span></summary><div class="finish-grid" role="group" aria-label="Front acrylic colours">${choices.fronts.map(m=>tile('face',m)).join('')}</div></details><details class="finish-panel" data-finish-panel="back"><summary>Backing <strong data-selected-back></strong><span class="finish-edit">Change</span></summary><div class="finish-grid" role="group" aria-label="Backing colours">${product.back.map(m=>tile('back',m)).join('')}</div></details><p class="finish-selection-status" role="status" aria-live="polite"></p><input type="hidden" name="chosenFace"><input type="hidden" name="chosenBack">`;
 const read=()=>({face,back});
 function update(){
  for(const b of host.querySelectorAll('[data-colour-role]')){
   const role=b.dataset.colourRole,id=b.dataset.colourId,available=role==='face'||choices.valid(face,id);
   b.hidden=!available;b.disabled=!available;
   b.setAttribute('aria-pressed',String(id===(role==='face'?face:back)));
  }
  const front=product.face.find(m=>m.id===face),rear=product.back.find(m=>m.id===back);
  host.querySelector('[data-selected-face]').textContent=front?.name||'Choose a front';host.querySelector('[data-selected-face]').style.setProperty('--finish-colour',front?.colour||'transparent');
  host.querySelector('[data-selected-back]').textContent=rear?.name||'Choose a backing';host.querySelector('[data-selected-back]').style.setProperty('--finish-colour',rear?.colour||'transparent');
  host.querySelector('[name=chosenFace]').value=face;host.querySelector('[name=chosenBack]').value=back;
  const valid=Boolean(choices.valid(face,back));
  host.querySelector('[role=status]').textContent=valid?`${front.name} front · ${rear.name} backing`:'Choose a different backing colour to continue.';
  onChange(read(),valid);
 }
 for(const panel of host.querySelectorAll('details'))panel.addEventListener('toggle',()=>{if(panel.open)for(const other of host.querySelectorAll('details'))if(other!==panel)other.open=false;});
 host.onclick=e=>{
  const b=e.target.closest('[data-colour-role]');if(!b||!host.contains(b)||b.disabled)return;
  if(b.dataset.colourRole==='face'){face=b.dataset.colourId;if(!choices.valid(face,back))back='';}
  else back=b.dataset.colourId;
  update();
  const panel=b.closest('details');panel.open=false;panel.querySelector('summary').focus({preventScroll:true});
  if(!back)host.querySelector('[data-finish-panel=back]').open=true;
 };
 update();
 return {read,valid:()=>Boolean(choices.valid(face,back))};
}
