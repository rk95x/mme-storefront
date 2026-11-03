// Selection operates on completed renders, never on a phone name or user agent.
export const POLICY_VERSION='adaptive-032-1';
export const modes=['reuse','gpu-reuse','gpu-resident','baseline'];
export function chooseResult(results, fallback='reuse') {
  const valid=results.filter(r=>r.frames>=8&&r.activeMs>=600&&!r.failed&&r.maxMs<=250);
  const base=valid.find(r=>r.mode===fallback);
  const best=valid.toSorted((a,b)=>a.meanMs-b.meanMs)[0];
  // Hysteresis: keep the established mode unless the measured gain is material.
  return best&&(!base||best.meanMs<base.meanMs*.85)?best.mode:fallback;
}
export function createAdaptivePolicy({gpuEligible,capabilities,forced=null,now=()=>performance.now(),onChange=()=>{}}) {
  const gpu=!!gpuEligible&&capabilities.webgl2&&capabilities.maxTextureSize>=2048&&capabilities.colourFloat;
  const allowed=['reuse',...(gpu?['gpu-reuse','gpu-resident']:[]),'baseline'];
  const forcedMode=allowed.includes(forced)?forced:null;
  let mode=forcedMode||'reuse',phase=forcedMode?'forced':'baseline',samples=[],previous=null,results=[],blocked=new Set(),trial=0,windows=0;
  const events=[{at:now(),type:'start',mode,gpuEligible:gpu}];
  const snapshot=()=>({version:POLICY_VERSION,mode,phase,gpuEligible:gpu,capabilities,results:structuredClone(results),blocked:[...blocked],events:events.slice(-40)});
  function change(next,reason){if(!allowed.includes(next)||blocked.has(next))return false;const before=mode;mode=next;samples=[];previous=null;events.push({at:now(),type:'selection',from:before,to:next,reason});onChange(next);return true;}
  function fail(reason){blocked.add(mode);results.push({mode,failed:true,reason});phase='fallback';const next=['reuse','baseline'].find(x=>!blocked.has(x));events.push({at:now(),type:'fallback',from:mode,to:next||'photograph',reason});return next?change(next,reason):false;}
  function completed({startMs,endMs,moving,visible=true}){
    const elapsed=endMs-startMs;
    if(!visible||!moving){previous=null;return;}
    // Pauses and idle time do not count as low FPS; duration includes the output copy/GPU drain.
    const interval=previous!==null?endMs-previous:elapsed;previous=endMs;
    if(interval>500&&elapsed<250){samples=[];return;}
    samples.push({elapsed,interval});
    if(elapsed>250&&mode.startsWith('gpu')){fail('GPU frame exceeded 250 ms');return;}
    if(samples.length<12||samples.reduce((s,x)=>s+x.interval,0)<800)return;
    const row={mode,frames:samples.length,activeMs:samples.reduce((s,x)=>s+x.interval,0),meanMs:samples.reduce((s,x)=>s+x.interval,0)/samples.length,maxMs:Math.max(...samples.map(x=>x.elapsed))};
    samples=[];results.push(row);if(results.length>32)results.shift();
    if(forcedMode)return;
    if(phase==='baseline'){
      // At near-refresh-rate performance avoid extra allocations and probing.
      if(row.meanMs<=20||!gpu){phase='settled';return;}
      phase='trial';trial=0;change('gpu-reuse','Natural movement below 50 FPS');return;
    }
    if(phase==='trial'){
      if(trial++===0&&!blocked.has('gpu-resident')){change('gpu-resident','Compare eligible GPU mode');return;}
      phase='settled';change(chooseResult(results.filter(r=>!blocked.has(r.mode))),'Measured completed movement frames');return;
    }
    // A persistent regression gets one bounded re-evaluation, never an endless arm loop.
    if(phase==='settled'&&++windows===4&&row.meanMs>33&&gpu&&!blocked.has('gpu-reuse')&&mode==='reuse'){
      phase='trial';trial=0;change('gpu-reuse','Sustained slower movement');
    }
  }
  return{get mode(){return mode;},snapshot,completed,fail};
}
