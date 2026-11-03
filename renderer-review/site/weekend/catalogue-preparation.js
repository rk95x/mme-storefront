import {photoJob} from './photo-session.mjs';
import {geometryCall,geometryService} from './browser-stills/renderer/geometry-client.mjs';
import {prepareWorkshop,preloadWorkshop} from './laser.js';
import {warmLaserComponents} from './laser-path-cache.js';
import {starterConfiguration} from './starter-colours.js';
import {catalogueOrder} from './catalogue-order.js';
import {browserOffer,cachedCatalogueExample,browserStill} from './browser-stills.js';
import {geometryVersion} from './browser-stills/renderer/geometry-version.mjs';
import {fitPersonalised} from './fit-personalised.js';
const status=globalThis.__mmeCataloguePreparation={version:geometryVersion,timeOrigin:performance.timeOrigin,static:[],runs:[],images:[],events:[]};let generation=0,lastKey,activeRun,warmed=false;
const idle=()=>new Promise(r=>setTimeout(r,0));
export function warmCatalogue(products){if(warmed)return;warmed=true;const ordered=catalogueOrder(products);void(async()=>{for(const p of ordered){const c=p.defaultConfig;try{await photoJob('warm-geometry',()=>Promise.all([geometryCall('warm',c,{priority:8}),warmLaserComponents(c)]));status.static.push({product:p.id,at:performance.now()})}catch(e){status.events.push({type:'static-error',product:p.id,message:e.message})}await idle()}})();
 const examples=ordered.flatMap(p=>Object.values(p.examples||{default:p.example}).filter(Boolean).map(x=>x.config));void Promise.all(Array.from({length:2},async()=>{while(examples.length){const c=examples.shift();try{await photoJob('preload-workshop',()=>preloadWorkshop(c));status.events.push({type:'public-laser-downloaded',product:c.productId,finish:c.back,at:performance.now()})}catch(e){status.events.push({type:'public-laser-download-error',product:c.productId,message:e.message})}}}));
 // Both finish photographs are public immutable assets, even before wording is known.
 void(async()=>{for(const p of ordered)for(const finish of [{face:'SG',back:'MG'},{face:'AN',back:'MS'}]){const row=cachedCatalogueExample({...p.defaultConfig,...finish});if(row){const image=new Image();image.src=row.delivery[384];try{await photoJob('decode-example',()=>image.decode());status.images.push({product:p.id,finish:finish.back,kind:'example',at:performance.now()})}catch{}}}})()}
export function prepareCatalogue(products,number,address,starter,selection){const key=JSON.stringify([number,address,starter,selection]);if(key===lastKey)return activeRun;lastKey=key;const mine=++generation,start=performance.now(),run={generation:mine,start,geometry:[],laser:[],alternate:[],errors:[]};status.runs.push(run);activeRun=run;const ordered=catalogueOrder(products),other=starter==='sage-gold'?'anthracite-silver':'sage-gold';
 // This queue is separate from WebGL. Foreground renderer requests take priority.
 void(async()=>{for(const finish of [starter,other])for(const p of ordered){while(preparationPaused)await new Promise(resolve=>preparationWaiters.add(resolve));if(mine!==generation)return;let c=starterConfiguration(p,{number,address},finish);if(selection?.location==='CARAVAN')c.fixing='ADHESIVE';if(!browserOffer(c))continue;try{const fit=await photoJob('fit-personalisation',()=>fitPersonalised(p,c));if(fit.status!=='ELIGIBLE')throw Error(fit.reason);c=fit.config;while(preparationPaused)await new Promise(resolve=>preparationWaiters.add(resolve));if(mine!==generation)return;run.geometry.push({product:p.id,finish:c.back,elapsed:performance.now()-start,at:performance.now()});if(finish===starter){await photoJob('prepare-workshop',()=>prepareWorkshop(c));run.laser.push({product:p.id,elapsed:performance.now()-start})}}catch(e){run.errors.push({product:p.id,finish:c.back,error:e.message})}await idle()}})();return run}
// Alternate photos are queued one at a time after the chosen colour has rendered
// for that sign. This reuses the same scene and its validated geometry.
export async function prepareAlternate(config,current=()=>true){if(!current())return;const pair=config.back==='MG'?{face:'AN',back:'MS'}:{face:'SG',back:'MG'},c={...config,...pair};if(!browserOffer(c))return;try{const result=await browserStill(c,{current});if(current()){activeRun?.alternate.push({product:c.productId,finish:c.back,at:performance.now()});status.images.push({product:c.productId,finish:c.back,kind:'personalised-alternate',at:performance.now()})}return result}catch(e){status.events.push({type:'alternate-error',product:c.productId,message:e.message})}}
export function preparationSnapshot(label){const run=activeRun;if(!run)return;run[label]={at:performance.now(),elapsed:performance.now()-run.start,canonicalCount:run.geometry.length,laserCount:run.laser.length,alternateCount:run.alternate.length,captures:globalThis.__mmeBrowserStills?.captures.length||0};}

export function cancelCataloguePreparation(){generation++;lastKey=undefined;activeRun=undefined;}

let preparationPaused=false;const preparationWaiters=new Set();
export function suspendCataloguePreparation(){preparationPaused=true;}
export function resumeCataloguePreparation(){preparationPaused=false;for(const resolve of preparationWaiters)resolve();preparationWaiters.clear();}
