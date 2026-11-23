import {phoneModels,browsers,consentVersion} from '/intelligence/schema.mjs';
const key='mme-intelligence-preferences-v1';
let gate;
export function welcomeGate(){
 // Normal customers enter the existing address-first shop directly. Optional diagnostics remain in Privacy choices.
 if(new URLSearchParams(location.search).get("deviceSurvey")!=="1")return Promise.resolve();
 if(gate)return gate;
 if(!location.pathname.startsWith('/weekend')||location.pathname.includes('/checkout'))return Promise.resolve();
 let saved;try{saved=JSON.parse(localStorage.getItem(key));}catch{}
 if(saved?.welcomeVersion===1)return Promise.resolve();
 gate=new Promise(resolve=>{
  const root=document.getElementById('app'),panel=document.createElement('main');
  panel.className='mme-first-welcome';panel.innerHTML='<p class="eyebrow">MME DIRECT</p><h1>Welcome to MME Direct.</h1><p>Explore and personalise your sign.</p><form><label>Phone make / model (optional)<select name="model"></select></label><label>Usual / default browser (optional)<select name="browser"></select></label><label class="welcome-consent"><input name="consent" type="checkbox"><span>Share my optional answers and automatic browser, loading, interaction and error diagnostics to help improve the shop.</span></label><p class="small">No sign wording, email or payment details enter diagnostics. Private reports last up to 30 days. Edit or revoke in Privacy choices.</p><button type="submit" class="primary">Enter the shop ↗</button></form><p class="small" role="status"></p>';
  for(const [name,values,selected]of [['model',phoneModels,saved?.model],['browser',browsers,saved?.usualBrowser||'Unknown']]){const select=panel.querySelector('[name='+name+']');for(const value of values){const o=document.createElement('option');o.value=o.textContent=value;select.append(o);}if(values.includes(selected))select.value=selected;}
  root.replaceChildren(panel);
  panel.querySelector('form').onsubmit=e=>{e.preventDefault();const form=e.currentTarget,consent=form.elements.consent.checked;
   const prefs={...saved,version:consentVersion,welcomeVersion:1,introSeen:true,diagnostics:consent,reference:consent,behaviour:saved?.behaviour===true,model:form.elements.model.value,usualBrowser:form.elements.browser.value};
   try{localStorage.setItem(key,JSON.stringify(prefs));}catch{ /* Browsing works even when private-mode storage is unavailable. */ }
   resolve();
  };
 });return gate;
}
