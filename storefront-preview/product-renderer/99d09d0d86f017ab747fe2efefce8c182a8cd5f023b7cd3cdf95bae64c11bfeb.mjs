import {wordingTypes} from './journey-policy.mjs';
// Only the welcome and wording controls. No catalogue data, viewer or canvas.
export function installEntryShell(root){
 const query=new URLSearchParams(location.search);
 let existing;try{existing=JSON.parse(sessionStorage.getItem('mme-customer-journey-v1')||'null');}catch{}
 if(existing?.draft?.selection||['share','design','edit','collection','showroom','deviceSurvey'].some(k=>query.has(k)))return null;
 const state={step:'landing',wordingType:'NUMBER_AND_ADDRESS'};
 const begin=root.querySelector('#begin-selection');if(!begin)return null;
 const choose=()=>{
  state.step='selection';
  root.innerHTML=`<main class="save-showroom early-selection"><section class="save-showroom-card"><p class="eyebrow">MAKE IT YOURS</p><h1>What will your sign say?</h1><p>Choose a wording type. Browse designs before entering your details.</p><form id="selection-form"><fieldset><legend>Wording type</legend><div class="wording-options">${wordingTypes.map(([id,label])=>`<label><input type="radio" name="wordingType" value="${id}" ${id===state.wordingType?'checked':''} required><span>${label}</span></label>`).join('')}</div></fieldset><button class="primary" type="submit">Browse matching designs ↗</button><p role="status"></p></form></section></main>`;
  const form=root.querySelector('form');form.onchange=()=>{state.wordingType=form.elements.wordingType.value;};
  form.onsubmit=e=>{e.preventDefault();state.wordingType=form.elements.wordingType.value;state.step='catalogue';form.querySelector('[type=submit]').disabled=true;form.querySelector('[role=status]').textContent='Loading your matching designs…';};
 };
 begin.onclick=choose;
 return state;
}
