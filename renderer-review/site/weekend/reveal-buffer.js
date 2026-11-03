// Decoded photographs, not server completions, count towards the reveal buffer.
export function revealBuffer(items,{minimum=5,seconds=3.5}={}){
 const pending=items.filter(i=>i&&!['AWAITING_ASSET','NEEDS_DETAILS','EXCLUDED','QUALIFICATION_REQUIRED'].includes(i.status));
 const arrivals=pending.filter(i=>i.status==='READY'&&i.imageReadyUtc).map(i=>i.imageReadyUtc).sort((a,b)=>a-b);
 const gaps=arrivals.slice(1).map((t,i)=>(t-arrivals[i])/1000).filter(s=>s>0);
 const cadence=gaps.length>=3?gaps.slice(-8).reduce((a,b)=>a+b,0)/Math.min(8,gaps.length):seconds;
 // Actual cold-journey arrivals showed two stalls at four and none at five
 // or six. Avoid inflating the reserve from the initial warm-up interval.
 // Expand it only when completed jobs also demonstrate queue pressure.
 const waits=pending.filter(i=>i.cacheHit!==true&&i.timing?.createdAt&&i.timing?.dispatchedAt)
  .map(i=>(Date.parse(i.timing.dispatchedAt)-Date.parse(i.timing.createdAt))/1000);
 const pressure=waits.length>=4&&waits.slice(-6).filter(s=>s>12).length>=3;
 // The first preview tier arrives faster than the rest under contention.
 // 6.5 s is the measured two-session supply interval for this approved profile.
 // Reserve the supply deficit once, plus one image, rather than adding an
 // entire second initial buffer (which delayed the measured run unnecessarily).
 const supply=pressure?Math.max(6.5,cadence):seconds;
 const successful=pending.filter(i=>i.status!=='FAILED');
 const target=Math.min(successful.length,pressure?6:cadence>seconds?5:4);
 let consecutive=0;for(const i of successful){if(i.status==='READY'&&i.asset)consecutive++;else break;}
 // A warm photograph can arrive before the following HTTP admission settles.
 // The measured warm run stalled at position seven behind such a request.
 // Keep two positions admitted beyond the ready reserve before first reveal;
 // completed photographs remain independently selectable in the editor.
 const lookahead=successful.slice(target,target+2);
 const admissionReady=lookahead.every(i=>i.admittedUtc||i.key||i.status==='READY');
 return {ready:successful.length===0||(consecutive>=target&&admissionReady),consecutive,target,cadence,pressure,admissionReady,remaining:pending.length};
}

