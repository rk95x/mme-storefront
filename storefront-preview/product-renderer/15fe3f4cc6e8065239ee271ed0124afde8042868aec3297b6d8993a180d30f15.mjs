// Promise-compatible task that begins only when consumed. One result/rejection,
// shared by concurrent consumers, just like the original eager promise.
export function lazyTask(start){
 let task;const get=()=>task??=(async()=>start())();
 return Object.freeze({then:(yes,no)=>get().then(yes,no),catch:no=>get().catch(no),finally:done=>get().finally(done),[Symbol.toStringTag]:'Promise'});
}
