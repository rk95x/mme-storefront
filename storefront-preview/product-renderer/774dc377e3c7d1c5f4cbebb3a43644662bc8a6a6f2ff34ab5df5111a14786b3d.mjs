import {retainPreparationFailure} from './preparation-failure.mjs';
import {LaserWorkshop,prepareWorkshop,releaseWorkshopPreparation} from './laser.js';
import {createCinematicHandoff} from './cinematic-handoff.mjs';

// One selected Canvas2D film over the existing, attached WebGL viewer.
// No second renderer, personalised catalogue, geometry owner or completion timer.
export function mountSelectedCinematic({dialog,config,finish,palette,onHandoff,onFailure}) {
 const surface=document.createElement('section');surface.className='selected-cinematic';surface.setAttribute('aria-label','Your personalised manufacturing cinematic');
 surface.innerHTML='<header><p class="eyebrow">THE MME WORKSHOP</p><h2>Made with precision.</h2></header><div class="selected-film-stage"><canvas aria-label="Laser cutting your selected personalised sign"></canvas></div><div class="selected-film-caption"><span class="selected-film-phase">01 — PREPARATION</span><p class="selected-film-title">A blank canvas. A personal beginning.</p></div><div class="selected-film-timeline"><span></span></div><div class="selected-film-actions"><p role="status" aria-live="polite">Your personalised 3D sign is preparing alongside the film.</p><button type="button" class="secondary" disabled>Preparing interactive 3D…</button></div>';
 dialog.append(surface);dialog.classList.add('cinematic-cover');
 const canvas=surface.querySelector('canvas'),skip=surface.querySelector('button'),status=surface.querySelector('[role=status]'),progress=surface.querySelector('.selected-film-timeline span');
 const note=(phase,extra={})=>dispatchEvent(new CustomEvent('mme-selected-cinematic',{detail:{phase,productId:config.productId,...extra}}));
 let disposed=false,failureReported=false,preparing=false,geometryHash=null,readyHash=null,resolveGeometry,rejectGeometry,instance;
 const geometry=new Promise((resolve,reject)=>{resolveGeometry=resolve;rejectGeometry=reject;});
 const cleanDrawing=()=>{instance?.retainFinalFrame();releaseWorkshopPreparation();};
 const disposeSurface=()=>{if(disposed)return;disposed=true;instance?.dispose();instance=null;resolveGeometry?.(null);resolveGeometry=rejectGeometry=null;releaseWorkshopPreparation();skip.onclick=null;surface.remove();dialog.classList.remove('cinematic-cover');note('disposed',{canvasBytes:canvas.width*canvas.height*4});};
 const handoff=createCinematicHandoff({releaseDrawing:cleanDrawing,disposeSurface,reveal:()=>{note('handoff');onHandoff();},update:s=>{
  surface.dataset.phase=s.state;skip.disabled=!s.interactive;skip.textContent=s.interactive?'Skip film — explore your 3D sign':'Preparing interactive 3D…';
  status.textContent=s.state==='failed'?'We couldn’t finish preparing your sign. Return to the catalogue and try again.':s.finished?'Finishing your interactive 3D sign…':s.interactive?'Your 3D sign is ready. Watch the finish or explore now.':'Your personalised 3D sign is preparing alongside the film.';
 }});
 const failed=(error=Error('Sign preparation failed'))=>{if(disposed||failureReported)return;failureReported=true;if(!error?.preparationFailure)retainPreparationFailure(error,'cinematic-preparation');handoff.fail();note('failed');onFailure?.(error);};
 if(palette)canvas.dataset.selectedColours=JSON.stringify(palette.selection);
 instance=new LaserWorkshop(canvas,{finish,palette,number:config.number,address:config.address,duration:20,
  onBedFrame:()=>note('first-cinematic-paint'),
  onFirstCut:()=>note('first-visible-cut',{geometryHash}),
  onStart:()=>note('animation-start',{geometryHash}),
  onFrame:()=>note('first-animation-frame',{geometryHash}),
  onPhase:(number,title)=>{surface.querySelector('.selected-film-phase').textContent=number;surface.querySelector('.selected-film-title').textContent=title;},
  onProgress:p=>{progress.style.width=p*100+'%';},
  onFinish:()=>{note('animation-finished');handoff.finish();}
 });
 void instance.start(geometry).catch(failed);
 skip.onclick=()=>{if(handoff.skip())note('skip');};
 note('mounted');
 return {
  // First existing viewer progress follows its canonical admission/drain. Reuse
  // that worker and capsule; never race the controller's terminal close barrier.
  prepare(){if(disposed||preparing)return;preparing=true;note('geometry-request');void prepareWorkshop(config).then(g=>{
   if(disposed)return;geometryHash=g.geometryHash;if(readyHash&&readyHash!==geometryHash)throw Error('Cinematic geometry does not match the selected viewer');
   resolveGeometry?.(g);resolveGeometry=rejectGeometry=null;note('geometry-ready',{geometryHash});
  }).catch(error=>{if(disposed)return;rejectGeometry?.(error);resolveGeometry=rejectGeometry=null;failed(error);});},
  ready(readiness){if(disposed)return;readyHash=readiness.geometryHash;if(geometryHash&&geometryHash!==readyHash){failed(Error('Cinematic geometry does not match the selected viewer'));return;}note('interactive',{geometryHash:readyHash});handoff.ready();},
  fail:failed,
  dispose:()=>handoff.dispose(),
  snapshot:()=>({...handoff.snapshot(),preparing,geometryHash})
 };
}
