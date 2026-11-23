// Passive Resource Timing. Never wraps fetch, reads response bodies, changes caches or requests an asset.
export function observeAssetTiming(logger,scope=globalThis){
 if(!scope.PerformanceObserver||!scope.crypto?.subtle)return;
 const seen=new Set();
 function record(entry){try{const url=new URL(entry.name);if(url.origin!==scope.location.origin||!/^\/(weekend|mobile-adaptive-v032|turbo-customer-6\.3\.0|approved-gold-review-v1)\//.test(url.pathname)||url.pathname.includes('/api/'))return;
 const signature=entry.name+'|'+entry.startTime;if(seen.has(signature))return;seen.add(signature);if(seen.size>20000)seen.delete(seen.values().next().value);
 const match=url.pathname.match(/\/([a-f0-9]{64})\.(?:png|webp|json|f32\.gz|model\.gz)$/),identity=match?Promise.resolve(match[1]):scope.crypto.subtle.digest('SHA-256',new TextEncoder().encode(url.pathname+url.search)).then(b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''));
 void identity.then(assetId=>logger.asset({assetId,assetIdKind:match?'content-sha256':'path-sha256',cache:entry.transferSize>0?'network':entry.decodedBodySize>0?'browser-cache':'unknown',transferBytes:entry.transferSize,encodedBytes:entry.encodedBodySize,decodedBytes:entry.decodedBodySize,durationMs:entry.duration,resourceStartMs:scope.performance.timeOrigin+entry.startTime,resourceEndMs:scope.performance.timeOrigin+entry.responseEnd})).catch(()=>{});
 }catch{}}
 try{const observer=new scope.PerformanceObserver(list=>list.getEntries().forEach(record));observer.observe({type:'resource',buffered:true});}catch{}
}
