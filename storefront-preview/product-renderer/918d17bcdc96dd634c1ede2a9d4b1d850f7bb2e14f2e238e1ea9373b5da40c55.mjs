import {renderLog,installCustomerRenderLogs} from './render-log.mjs';
installCustomerRenderLogs();
// Private QA relay uses classified events only: no wording, addresses, URLs or tokens.
let journey,film;const displayed=new Map();
export function recordJourney(event,product,state){
 if(event==='A_DEMO_SUBMITTED'){renderLog.end(journey,null,'superseded');journey=renderLog.begin('customer.address-to-catalogue');displayed.clear();}
 if(event==='C_CINEMATIC_STARTED')film=renderLog.begin('customer.cinematic');
 const ready=Object.values(state?.items||{}).filter(i=>i.status==='READY'&&i.browserPreview?.presentation==='standalone-studio').length;
 if(event==='D_CINEMATIC_FINISHED'){renderLog.end(film);film=null;renderLog.note('customer.cinematic.ready-count.'+ready,'complete');}
 if(event==='E_CATALOGUE_OPENED'){renderLog.end(journey);journey=null;renderLog.note('customer.catalogue.ready-count.'+ready,'complete');requestAnimationFrame(()=>requestAnimationFrame(()=>{const count=document.querySelectorAll('.sign-card[data-revealed="true"]').length;renderLog.note('customer.catalogue.first-paint-count.'+count,'complete');}));}
 if(event==='PERSONALISED_IMAGE_DISPLAYED'){
  const item=state?.items?.[product];if(!item||displayed.get(product)===item.revision)return;displayed.set(product,item.revision);
  const token=renderLog.begin('customer.photo-ready-to-visible');
  if(Number.isFinite(item.imageReadyPerformance)){token.startMs=item.imageReadyPerformance;token.startedAt=new Date(performance.timeOrigin+item.imageReadyPerformance).toISOString();}
  renderLog.end(token);renderLog.note('customer.catalogue.display-count.'+displayed.size,'complete');
 }
}
