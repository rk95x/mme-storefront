// One admission gate for standalone, lifestyle and background photographic work.
const jobs=new Set(),waiters=new Set(),cleaners=new Set();let suspended=false,epoch=0;
const evidence=globalThis.__mmePhotoSession={suspended:false,active:0,started:0,finished:0,events:[]};
function note(type,name){evidence.suspended=suspended;evidence.active=jobs.size;evidence.events.push({type,name,at:performance.now(),active:jobs.size,epoch});if(evidence.events.length>300)evidence.events.shift();}
export function registerPhotoCleaner(fn){cleaners.add(fn);}
export async function photoJob(name,fn){
 while(suspended)await new Promise(resolve=>waiters.add(resolve));
 // Register before invoking any async renderer: a simultaneous suspension drains it.
 const token={name};jobs.add(token);evidence.started++;note('start',name);
 try{return await fn();}finally{jobs.delete(token);evidence.finished++;note('finish',name);token.resolve?.();}
}
export async function suspendPhotoGraphics(){
 const mine=++epoch;suspended=true;note('suspend');
 await Promise.all([...jobs].map(token=>new Promise(resolve=>{token.resolve=resolve;})));
 if(mine!==epoch||!suspended)return;
 for(const clear of cleaners)await clear();
 if(mine===epoch&&suspended)note('drained');
}
export function resumePhotoGraphics(){epoch++;suspended=false;note('resume');for(const resolve of waiters)resolve();waiters.clear();}
