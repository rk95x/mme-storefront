// Shared main-image control. Only explicit selection opens secondary lifestyle.
// Integration passes exact-scope qualified assets; it never changes saved records.
import {qualifiedPrimary} from './primary-policy.mjs';
export function mountPrimaryGallery({host,primary,lifestyle,styleHash,alt,onLifestyle,onDisplay}){
  if(!qualifiedPrimary(primary,styleHash))throw Error('Qualified standalone primary required');
  const image=host.querySelector('img');
  if(!image)throw Error('Primary image element required');
  const controls=document.createElement('div');controls.className='product-photo-views';controls.setAttribute('role','group');controls.setAttribute('aria-label','Product photograph view');
  const status=document.createElement('p');status.className='product-photo-status';status.setAttribute('role','status');
  let epoch=0,current='primary',disposed=false;
  const buttons=new Map();
  async function select(kind){
    const token=++epoch,asset=kind==='primary'?(qualifiedPrimary(primary,styleHash)?primary:null):lifestyle;
    if(!asset){status.textContent=kind==='primary'?'This selection’s standalone photograph is not yet available.':'No matching lifestyle photograph is available.';return false;}
    status.textContent='Loading photograph…';
    try{const next=new Image();next.src=asset.url;await next.decode();if(disposed||token!==epoch)return false;
      image.src=asset.url;image.alt=alt+(kind==='primary'?' — standalone product':' — secondary lifestyle photograph');
      image.classList.remove('product-crop');image.style.cssText='';host.dataset.photoView=kind;current=kind;
      for(const [k,b]of buttons)b.setAttribute('aria-pressed',String(k===kind));
      status.textContent=kind==='primary'?'':'Lifestyle view · your product configuration is unchanged.';
      onDisplay?.({kind,asset});
      if(kind==='lifestyle')onLifestyle?.();return true;
    }catch{if(!disposed&&token===epoch)status.textContent='Photograph could not load. Your current view is retained; tap again to retry.';return false;}
  }
  for(const [kind,label]of [['primary','Product'],['lifestyle','In context']]){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=!(kind==='primary'?primary:lifestyle);b.setAttribute('aria-pressed',String(kind===current));b.onclick=()=>void select(kind);buttons.set(kind,b);controls.append(b);}
  host.after(controls,status);host.classList.add('standalone-primary');
  // Never expose a previous wall image as the first primary while decoding.
  image.hidden=true;const ready=select('primary').then(ok=>{if(ok&&!disposed)image.hidden=false;return ok;});
  return {ready,select,get currentView(){return current;},update(next){epoch++;primary=next.primary;lifestyle=next.lifestyle;buttons.get('primary').disabled=!qualifiedPrimary(primary,styleHash);buttons.get('lifestyle').disabled=!lifestyle;return select('primary');},dispose(){disposed=true;epoch++;controls.remove();status.remove();}};
}
