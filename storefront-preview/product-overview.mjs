import {bindPreviewBasket} from './preview-basket.mjs';
import {readBrowseState,rememberFinish} from './browse-state.mjs';

bindPreviewBasket(document);
const options=document.querySelector('#overview-finish-options');
if(options){
  const finishes=JSON.parse(options.textContent),gallery=document.querySelector('.overview-gallery');
  const stage=gallery.querySelector('.overview-gallery-stage'),image=gallery.querySelector('.overview-product-image'),status=gallery.querySelector('[role=status]');
  const requested=new URLSearchParams(location.search).get('finish'),remembered=readBrowseState().finishes?.[gallery.dataset.productId];
  let finish=Object.hasOwn(finishes,requested)?requested:Object.hasOwn(finishes,remembered)?remembered:gallery.dataset.defaultFinish,view='front',request=0,lightbox=null;
  const current=()=>finishes[finish].views.find(v=>v.id===view)||finishes[finish].views[0];
  function sync(){
    const chosen=finishes[finish],media=current();view=media.id;
    stage.dataset.view=view;image.src=media.image;image.alt=media.alt;
    gallery.querySelectorAll('[data-overview-view]').forEach(button=>{
      const v=chosen.views.find(v=>v.id===button.dataset.overviewView);
      button.hidden=!v;button.setAttribute('aria-pressed',String(v?.id===view));
      if(v)button.querySelector('img').src=v.image;
    });
    document.querySelectorAll('[data-overview-personalise]').forEach(link=>{const url=new URL(link.href);url.searchParams.set('finish',finish);link.href=url.pathname+url.search;});
    document.querySelectorAll('[data-overview-finish],[data-finish-name]').forEach(el=>el.textContent=chosen.label);
    document.querySelectorAll('[data-overview-finish-choice]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.overviewFinishChoice===finish)));
    rememberFinish(gallery.dataset.productId,finish);
    const url=new URL(location.href);url.searchParams.set('finish',finish);history.replaceState(history.state,'',url);
  }
  async function choose(nextFinish,nextView){
    const selected=finishes[nextFinish],media=selected.views.find(v=>v.id===nextView)||selected.views[0],token=++request;
    stage.setAttribute('aria-busy','true');status.textContent='Loading image…';
    try{
      const pending=new Image();pending.src=media.image;await pending.decode();if(token!==request)return;
      finish=nextFinish;view=media.id;sync();status.textContent=media.label+' · '+selected.label;
    }catch{if(token===request)status.textContent='We couldn’t load that image. Please try again.';}
    finally{if(token===request)stage.removeAttribute('aria-busy');}
  }
  gallery.querySelectorAll('[data-overview-view]').forEach(button=>button.onclick=()=>choose(finish,button.dataset.overviewView));
  document.querySelectorAll('[data-overview-finish-choice]').forEach(button=>button.onclick=()=>choose(button.dataset.overviewFinishChoice,view));
  function step(direction){const views=finishes[finish].views,index=views.findIndex(v=>v.id===view);void choose(finish,views[(index+direction+views.length)%views.length].id);}
  gallery.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();step(event.key==='ArrowRight'?1:-1);}});
  let touch=null,swiped=false;
  stage.addEventListener('pointerdown',e=>{swiped=false;if(e.pointerType==='touch')touch={x:e.clientX,y:e.clientY};});
  stage.addEventListener('pointerup',e=>{if(!touch)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){swiped=true;step(dx<0?1:-1);}});
  stage.addEventListener('pointercancel',()=>touch=null);
  gallery.querySelector('.overview-enlarge').onclick=()=>{
    if(swiped){swiped=false;return;}
    lightbox=document.createElement('dialog');lightbox.className='overview-lightbox';lightbox.setAttribute('aria-label','Enlarged product image');
    const close=document.createElement('button');close.type='button';close.setAttribute('aria-label','Close enlarged image');close.textContent='×';
    const photo=new Image();photo.src=current().image;photo.alt=current().alt;
    lightbox.append(close,photo);document.body.append(lightbox);const dialog=lightbox;
    close.onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
    dialog.onclose=()=>{dialog.remove();lightbox=null;gallery.querySelector('.overview-enlarge').focus({preventScroll:true});};dialog.showModal();
  };
  const sticky=document.querySelector('.overview-sticky-personalise'),primary=document.querySelector('.overview-details [data-overview-personalise]');
  const observer=new IntersectionObserver(([entry])=>{sticky.hidden=entry.isIntersecting||entry.boundingClientRect.top>innerHeight;},{threshold:0});observer.observe(primary);
  window.addEventListener('pagehide',()=>{request++;observer.disconnect();lightbox?.close();},{once:true});
  window.addEventListener('pageshow',event=>{if(event.persisted)observer.observe(primary);});
  sync();
}
