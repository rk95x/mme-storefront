// Only unrevealed contiguous ranges may move. Stable ties retain measured order.
// Pins (revealed, failed, currently customised) keep their exact array position.
export function adaptiveOrder(ids,items,pinned=new Set()){
 const result=[...ids];let start=0;
 const ready=id=>items[id]?.status==='READY'&&items[id]?.asset&&items[id]?.imageReadyUtc;
 while(start<result.length){if(pinned.has(result[start])){start++;continue;}let end=start;while(end<result.length&&!pinned.has(result[end]))end++;
  const segment=result.slice(start,end);if(!ready(segment[0])&&segment.some(ready))result.splice(start,end-start,...segment.filter(ready),...segment.filter(id=>!ready(id)));
  start=end;
 }
 return result;
}
