// Failure-only, bounded local evidence. Never retain a Window, canvas, scene,
// configuration, geometry or texture. No polling, network request or upload.
export function failureDetail(error, stage, now = () => performance.now()) {
  const source = error?.preparationFailure || error;
  return {
    at: now(), stage: String(source?.stage || stage || 'unknown').slice(0,80),
    name: String(source?.name || 'Error').slice(0,80),
    message: String(source?.message || source || 'Unknown preparation failure').slice(0,1000),
    stack: String(source?.stack || '').slice(0,2400)
  };
}
export function retainPreparationFailure(error, stage, frame, host = globalThis) {
  const detail = failureDetail(error,stage);
  try {
    const b=frame?.contentWindow?.MMEPerf;
    detail.renderer={cancelled:!!b?.cancelled,startupComplete:!!b?.startupComplete,
      allocated:!!b?.rendererAllocated,
      spans:(b?.spans||[]).slice(-16).map(s=>({name:String(s.name).slice(0,100),startMs:s.startMs,durationMs:s.durationMs}))};
    const canvas=frame?.contentDocument?.querySelector('#canvas');
    detail.canvas=canvas?{width:canvas.width,height:canvas.height}:null;
    detail.cinematicPhase=host.document?.querySelector('.selected-film-phase')?.textContent?.slice(0,80)||null;
    const w=host.__mmeGeometryPreparation?.snapshot?.();
    if(w)detail.worker={activeRequests:w.activeRequests,workerActive:w.workerActive,workersStarted:w.workersStarted};
  } catch {detail.snapshotUnavailable=true;}
  const rows=Array.isArray(host.__mmePreparationFailures)?host.__mmePreparationFailures:[];
  rows.push(detail);if(rows.length>4)rows.shift();
  Object.defineProperty(host,'__mmePreparationFailures',{configurable:true,value:rows});
  console.error('[MME preparation failure]', JSON.stringify(detail));
  // Opt-in owner capture may save these plain scalar records locally.
  host.dispatchEvent?.(new CustomEvent('mme-preparation-failure',{detail}));
  return detail;
}
export function customerPreparationError(message, detail) {
  const error=new Error(message);if(detail)error.preparationFailure=detail;return error;
}
