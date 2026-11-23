import {decodedImage} from './image-delivery.js';
import{currentStandalonePreview}from'./primary-policy.mjs';
// Only an explicit In context selection may display a lifestyle photograph.
// Historical saved previews stay attached to their original saved record.
export function customerPhotoController({image,controlsHost,styleHash,lifestyleStill,onDisplay,onViewChange=()=>{}}){
 const controls=document.createElement('div');controls.className='product-photo-views';controls.setAttribute('role','group');controls.setAttribute('aria-label','Photograph view');
 const status=document.createElement('p');status.className='product-photo-status';status.setAttribute('role','status');
 const buttons=new Map();let currentItem,generic,view='primary',revision,epoch=0,shownKey,loadingKey,disposed=false;
 const secondaryCache=new Map();
 async function paint(){
  const item=currentItem,which=view;
  if(!item||!generic)return;
  const standalone=currentStandalonePreview(item,styleHash),key=[item.revision,item.asset,which,generic.url].join('|');
  if(key===shownKey||key===loadingKey)return;
  const ownEpoch=++epoch;
  loadingKey=key;let url,acceptedAsset=null,label;
  try{
   if(which==='primary'){
    url=standalone?item.asset:generic.url;acceptedAsset=standalone?item.asset:null;
    label=standalone?'Your personalised product photograph':'Example product · '+generic.finishLabel;
   }else if(item.status==='READY'&&item.asset&&!standalone){url=item.asset;acceptedAsset=item.asset;label=item.recovered?'Original saved preview · exact saved design':'Matching lifestyle photograph';}
   else{
    const configKey=JSON.stringify(item.config);let secondary=secondaryCache.get(configKey);
    if(!secondary){status.textContent='Preparing the matching lifestyle view…';secondary=await lifestyleStill(item.config,{interactive:true,authorityVersion:item.authorityVersion,current:()=>!disposed&&epoch===ownEpoch});secondaryCache.set(configKey,secondary);while(secondaryCache.size>2)secondaryCache.delete(secondaryCache.keys().next().value);}
    url=secondary.asset;label='Matching lifestyle view · return to Product to save its primary photograph';
   }
   if(url.startsWith('blob:'))url=(await decodedImage(url)).url;
   const decoded=new Image();decoded.src=url;await decoded.decode();if(disposed||ownEpoch!==epoch)return;
   image.src=url;image.classList.remove('product-crop');image.style.cssText='';image.hidden=false;
   image.closest('.editor-photo').dataset.photoView=which;
   for(const[k,b]of buttons)b.setAttribute('aria-pressed',String(k===which));
   shownKey=key;status.textContent=label;onDisplay({asset:acceptedAsset,label,view:which});
  }catch{if(!disposed&&ownEpoch===epoch){status.textContent='This photograph could not load. Your current image is retained. Tap the view again to retry.';shownKey=null;}}
  finally{if(loadingKey===key)loadingKey=null;}
 }
 for(const[k,label]of [['primary','Product'],['lifestyle','In context']]){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(k===view));b.onclick=()=>{onViewChange(k);view=k;shownKey=null;loadingKey=null;void paint();};buttons.set(k,b);controls.append(b);}
 controlsHost.prepend(controls,status);
 return{update(item,example){if(disposed)return;const changed=revision!==item?.revision;currentItem=item;generic=example;buttons.get('lifestyle').disabled=item?.status!=='READY';if(changed){revision=item?.revision;view='primary';shownKey=null;loadingKey=null;}void paint();},dispose(){disposed=true;epoch++;controls.remove();status.remove();secondaryCache.clear();},get view(){return view;}};
}
