const icons={
  reset:'<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>',
  expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  cube:'<path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10 9-5M12 13 3 8m9 5v9"/>'
};
export const galleryIcon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

export function galleryMarkup(image) {
  return `<div class="pdp-gallery-stage editor-photo"><img id="editor-image" src="${image}" alt="Your personalised sign"><img class="pdp-gallery-image" alt="Your personalised sign in the studio" hidden><span id="editor-image-label">Preparing your personalisation</span><div class="editor-updating" role="status" aria-live="polite" hidden><i aria-hidden="true"></i>Preparing your personalised sign…</div><div id="browser-3d-slot" hidden></div><div class="pdp-gallery-tools" role="group" aria-label="Gallery controls"><button type="button" data-gallery-reset aria-label="Reset 3D view" title="Reset view">${galleryIcon('reset')}</button><button type="button" data-gallery-expand aria-label="Expand product view" title="Expand view">${galleryIcon('expand')}</button><button type="button" data-gallery-more aria-label="More 3D controls" aria-expanded="false" title="More controls">${galleryIcon('more')}</button><div class="pdp-gallery-menu" hidden><button type="button" data-gallery-motion>Use phone motion</button><span>Drag to turn · pinch to zoom<br>Arrow keys also move the sign</span></div></div></div>
  <div class="pdp-media-tabs" role="group" aria-label="Product gallery"><button type="button" data-media="3d" aria-label="View interactive 3D" aria-pressed="true"><span class="pdp-thumb-image"><img data-thumb="3d" alt="" hidden><span class="pdp-thumb-cube">${galleryIcon('cube')}</span><b>3D</b></span><span class="pdp-thumb-label">Explore</span></button><button type="button" data-media="primary" aria-label="View front photograph" aria-pressed="false"><span class="pdp-thumb-image"><img data-thumb="primary" alt="" hidden></span><span class="pdp-thumb-label">Front</span></button><button type="button" data-media="detail" aria-label="View detail photograph" aria-pressed="false" disabled><span class="pdp-thumb-image"><img data-thumb="detail" alt="" hidden></span><span class="pdp-thumb-label">Detail</span></button><button type="button" data-media="lifestyle" aria-label="View lifestyle photograph" aria-pressed="false"><span class="pdp-thumb-image"><img data-thumb="lifestyle" alt="" hidden><span class="pdp-thumb-wall" aria-hidden="true">⌂</span></span><span class="pdp-thumb-label">At home</span></button></div>
  <p class="pdp-media-hint" role="status">Preparing your personalised gallery…</p><button type="button" id="open-browser-3d" hidden>Explore your sign in 3D</button><p id="viewer-status" role="status" aria-live="polite"></p>`;
}

// The gallery uses the viewer's own canvas and camera API. Geometry, materials,
// configuration identity and acceptance checks remain owned by the renderer.
export function createProductGallery({d,getItem,getAccepted}) {
  const stage=d.querySelector('.editor-photo'),slot=d.querySelector('#browser-3d-slot'),viewer=d.querySelector('#open-browser-3d'),image=d.querySelector('.pdp-gallery-image'),hint=d.querySelector('.pdp-media-hint');
  const tabs=[...d.querySelectorAll('[data-media]')],menu=d.querySelector('.pdp-gallery-menu');
  let wanted='3d',autoAttempt=null,disposed=false,generation=0,revision=null,captureKey=null,captureTask=null,front=null,detail=null,frame=null,viewEpoch=0;
  const urls=new Set();
  const live=()=>frame?.isConnected?frame.contentWindow?.mmeLive:null;
  const putThumb=(view,url)=>{const img=d.querySelector(`[data-thumb="${view}"]`);if(url&&img.src!==url)img.src=url;img.hidden=!url;img.parentElement.classList.toggle('has-image',!!url);};
  function selected(){d.dataset.mediaView=wanted;tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.media===wanted)));d.querySelector('[data-gallery-reset]').hidden=wanted!=='3d';d.querySelector('[data-gallery-more]').hidden=wanted!=='3d';}
  function invalidate(){generation++;front=null;detail=null;captureKey=null;autoAttempt=null;if(wanted==='detail')wanted='primary';image.hidden=true;delete stage.dataset.capturing;for(const url of urls)URL.revokeObjectURL(url);urls.clear();for(const view of ['3d','primary','detail','lifestyle'])putThumb(view,null);tabs.find(b=>b.dataset.media==='detail').disabled=true;}
  function exact(api,item){const state=api?.state();return !!state&&state.active&&state.geometryHash===item?.browserPreview?.geometryHash&&['productId','number','address','face','back','sizeId','fixing'].every(k=>state.configuration[k]===item.config[k]);}
  async function canvasURL(api){const blob=await new Promise((resolve,reject)=>api.outputCanvas.toBlob(b=>b?resolve(b):reject(Error('Gallery photograph unavailable')),'image/png'));const url=URL.createObjectURL(blob);urls.add(url);return url;}
  function paintPhoto(){
    if(wanted==='lifestyle'&&front&&d.querySelector('.product-photo-status')?.textContent.startsWith('Preparing')){image.src=front;image.hidden=false;return;}
    const url=wanted==='detail'?detail:front;
    if(['primary','detail'].includes(wanted)&&url){image.src=url;image.hidden=false;image.alt=wanted==='detail'?'Close-up of your personalised acrylic sign':'Front view of your personalised sign';}
    else image.hidden=true;
  }
  async function preparePhotos(api,item) {
    const key=JSON.stringify([item.revision,item.browserPreview?.geometryHash,item.config.face,item.config.back]);
    if(captureKey===key||captureTask||!exact(api,item))return;
    captureKey=key;const ownGeneration=generation,pose={...api.state().current};
    const current=()=>!disposed&&ownGeneration===generation&&frame?.isConnected&&exact(api,getItem())&&getAccepted();
    captureTask=(async()=>{
      try{
        // Hold a matching frame in front of the short camera capture sequence.
        const cover=await canvasURL(api);if(!current()){URL.revokeObjectURL(cover);urls.delete(cover);return;}image.src=cover;image.hidden=false;stage.dataset.capturing='true';
        await api.setView({yaw:0,pitch:0,zoom:1});if(!current())return;
        front=await canvasURL(api);if(!current())return;image.src=front;putThumb('3d',front);putThumb('primary',front);
        await api.setView({yaw:-13,pitch:7,zoom:.86});if(!current())return;
        detail=await canvasURL(api);if(!current())return;putThumb('detail',detail);tabs.find(b=>b.dataset.media==='detail').disabled=false;
      }catch{if(ownGeneration===generation)captureKey=null;}
      finally{
        try{if(current())await api.setView(pose);}catch{}
        if(ownGeneration===generation){delete stage.dataset.capturing;paintPhoto();if(wanted!=='3d'&&!slot.hidden)viewer.click();}
        captureTask=null;
      }
    })();await captureTask;
  }
  function enhanceViewer(){
    if(disposed||!d.classList.contains('live-3d-open'))return;
    frame=slot.querySelector('iframe');const api=live(),doc=frame?.contentDocument;if(!api||!doc)return;
    if(!doc.querySelector('#mme-shop-gallery-style')){const style=doc.createElement('style');style.id='mme-shop-gallery-style';style.textContent=`html,body.live-review,#live-shell,#live-surface,#live-surface>canvas{background:#faf9f6!important}#live-surface{inset:0!important;width:100%!important;height:100%!important}#live-surface>canvas{width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important}.mme-gallery-expanded #live-surface>canvas{object-fit:contain!important}.live-toolbar,.live-heading,.live-construction{display:none!important}`;doc.head.append(style);}
    doc.documentElement.classList.toggle('mme-gallery-expanded',d.classList.contains('gallery-expanded'));
    const item=getItem();if(getAccepted()&&exact(api,item))void preparePhotos(api,item);
    if(wanted==='3d')hint.textContent='Drag to explore · pinch to zoom';
  }
  async function setView(view){
    const ownView=++viewEpoch;wanted=view;selected();menu.hidden=true;d.querySelector('[data-gallery-more]').setAttribute('aria-expanded','false');
    if(view==='3d'){image.hidden=true;autoAttempt=null;sync();return;}
    if(captureTask)await captureTask;if(disposed||!d.open||ownView!==viewEpoch)return;
    if(!slot.hidden)viewer.click();
    const original=d.querySelectorAll('.product-photo-views button');
    if(view==='lifestyle'||view==='primary'&&!front)original[view==='lifestyle'?1:0]?.click();
    paintPhoto();hint.textContent=view==='lifestyle'?'Your sign, pictured at home.':view==='detail'?'A closer look at your lettering, layers and finish.':'Your personalisation. Every detail considered.';sync();
  }
  tabs.forEach(b=>b.onclick=()=>void setView(b.dataset.media));
  d.querySelector('[data-gallery-reset]').onclick=()=>{const api=live();if(api?.state().active)void api.reset().catch(()=>{});};
  const expand=d.querySelector('[data-gallery-expand]');
  const setExpanded=on=>{d.classList.toggle('gallery-expanded',on);frame?.contentDocument?.documentElement.classList.toggle('mme-gallery-expanded',on);for(const el of d.querySelectorAll('.pdp-header,.editor-settings,.pdp-media-tabs,.pdp-sticky-buy'))el.inert=on;expand.innerHTML=galleryIcon(on?'close':'expand');expand.setAttribute('aria-label',on?'Close expanded product view':'Expand product view');expand.title=on?'Close expanded view':'Expand view';};
  expand.onclick=()=>setExpanded(!d.classList.contains('gallery-expanded'));
  const cancel=e=>{if(!menu.hidden||d.classList.contains('gallery-expanded')){e.preventDefault();e.stopImmediatePropagation();if(!menu.hidden){menu.hidden=true;d.querySelector('[data-gallery-more]').setAttribute('aria-expanded','false');}else setExpanded(false);}};d.addEventListener('cancel',cancel,{capture:true});
  const more=d.querySelector('[data-gallery-more]');more.onclick=()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden));};
  const outside=e=>{if(!d.querySelector('.pdp-gallery-tools').contains(e.target)){menu.hidden=true;more.setAttribute('aria-expanded','false');}};d.addEventListener('click',outside);
  const motion=d.querySelector('[data-gallery-motion]');motion.onclick=()=>{const original=frame?.contentDocument?.querySelector('#live-motion');original?.click();motion.textContent=original?.getAttribute('aria-pressed')==='true'?'Turn phone motion off':'Use phone motion';};
  function sync(){
    if(disposed||!d.open)return;
    const item=getItem();if(!item)return;
    const accepted=getAccepted();if(revision!==item.revision){revision=item.revision;invalidate();}
    d.dataset.galleryAccepted=String(accepted);
    const active=!slot.hidden;
    if(!accepted&&active)viewer.click();
    tabs.find(b=>b.dataset.media==='3d').disabled=viewer.hidden;
    if(wanted==='3d'&&viewer.hidden){wanted='primary';hint.textContent='Your personalised sign. 3D isn’t available for this combination yet.';}
    else if((wanted==='3d'||wanted==='primary'&&!front)&&accepted&&!active&&!viewer.hidden&&!viewer.disabled&&autoAttempt!==item.revision){autoAttempt=item.revision;queueMicrotask(()=>{if(!disposed&&d.open&&wanted!=='lifestyle'&&getAccepted()&&slot.hidden)viewer.click();});}
    if(accepted&&!front)putThumb('primary',d.querySelector('#editor-image').src);
    if(accepted&&d.querySelector('#editor-image').closest('.editor-photo').dataset.photoView==='lifestyle')putThumb('lifestyle',d.querySelector('#editor-image').src);
    selected();paintPhoto();enhanceViewer();
    if(wanted==='3d')hint.textContent=d.classList.contains('live-3d-open')?'Drag to explore · pinch to zoom':d.classList.contains('live-3d-loading')?'Opening your personalised 3D sign…':'Preparing your personalised gallery…';
    d.querySelector('#editor-image-label').textContent=accepted?(wanted==='lifestyle'?'Your personalised sign · at home':'Your personalised sign'):'Preparing your personalisation';
  }
  const observer=new MutationObserver(enhanceViewer);observer.observe(d,{attributes:true,attributeFilter:['class']});
  const photoStatus=d.querySelector('.product-photo-status'),photoObserver=new MutationObserver(()=>{if(wanted!=='lifestyle')return;hint.textContent=photoStatus.textContent.startsWith('Preparing')?'Preparing your personalised lifestyle photograph…':photoStatus.textContent.includes('could not load')?'The lifestyle photograph couldn’t load. Select At home to try again.':'Your sign, pictured at home.';paintPhoto();if(stage.dataset.photoView==='lifestyle')putThumb('lifestyle',d.querySelector('#editor-image').src);});if(photoStatus)photoObserver.observe(photoStatus,{childList:true,characterData:true,subtree:true});
  return {sync,settle:()=>captureTask||Promise.resolve(),dispose(){disposed=true;invalidate();observer.disconnect();photoObserver.disconnect();d.removeEventListener('click',outside);d.removeEventListener('cancel',cancel,{capture:true});setExpanded(false);}};
}
