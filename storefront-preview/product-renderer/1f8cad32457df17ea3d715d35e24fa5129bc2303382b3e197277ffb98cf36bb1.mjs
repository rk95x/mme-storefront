// Terminal-frame diagnostics only. Successful disposal calls do not prove native reclamation.
export function releaseRendererOnDestroyedPage(target, renderer, B, now = () => performance.now()) {
  let released = false, proof = null;
  const stamp = () => {try {const value=now();return Number.isFinite(value)?value:null;}catch{return null;}};
  const duration = start => {const end=stamp();return start!==null&&end!==null&&end>=start?end-start:null;};
  const release = () => {
    if (released) return structuredClone(proof);
    released = true;
    const releaseStarted = stamp();
    proof = {stageOutcomes: {}, stageDurationMs: {}, errors: [], nativeMemoryReclaimed: null};
    const admission=B.shadowTransportAdmission;
    proof.resourceOwnership={shadowTransport:{required:admission?.schema==='mme-shadow-transport-admission/1'&&typeof admission.required==='boolean'?admission.required:null,presentBefore:typeof B.shadowTransport!=='undefined',presentAfter:null}};
    const observe = (stage, action) => {
      const started=stamp();
      try { action(); } catch { proof.errors.push({stage}); }
      finally {proof.stageDurationMs[stage]=duration(started);}
    };
    observe('beforeInventory', () => B.resourceInventory?.('before-release'));
    B.cancelled = true;
    const steps = [
      ['preparationCancelled', B, 'cancel', ['Destroyed renderer']],
      ['whiteStudioReleased', B, 'releaseDestroyedHDRI'],
      ['wallBitmapReleased', B, 'releaseDestroyedWall', ['Destroyed renderer']],
      ['shadowTransportDisposed', B.shadowTransport, 'dispose'],
      ['motionStopped', target.mmeLive, 'pause'],
      ['animationStopped', renderer, 'setAnimationLoop', [null]],
      ['liveGPUResourcesReleased', target.mmeLive, 'releaseDestroyedGPUResources'],
      ['lockedReflectionReleased', B, 'releaseDestroyedLockedReflection'],
      ['displayLUTReleased', B, 'releaseDestroyedDisplayLUT'],
      ['cyclesEnvironmentReleased', B, 'releaseDestroyedCyclesEnvironment'],
      ['rendererDisposed', renderer, 'dispose'],
      ['contextLossRequested', renderer, 'forceContextLoss'],
      ['liveCanvasesReleased', target.mmeLive, 'releaseDestroyedCanvases']
    ];
    for (const [key, owner, method, args = []] of steps) {
      proof[key] = false;
      if (typeof owner?.[method] !== 'function') { proof.stageOutcomes[key] = 'not-present'; continue; }
      const started=stamp();
      try { owner[method](...args); proof[key] = true; proof.stageOutcomes[key] = 'returned'; }
      catch { proof.stageOutcomes[key] = 'threw'; proof.errors.push({stage: key}); }
      finally {proof.stageDurationMs[key]=duration(started);}
    }
    const bufferStarted=stamp();
    try {
      renderer.domElement.width = 0; renderer.domElement.height = 0;
      proof.drawingBufferReleased = true; proof.stageOutcomes.drawingBufferReleased = 'returned';
    } catch { proof.drawingBufferReleased = false; proof.stageOutcomes.drawingBufferReleased = 'threw'; proof.errors.push({stage: 'drawingBufferReleased'}); }
    finally {proof.stageDurationMs.drawingBufferReleased=duration(bufferStarted);}
    const contextStarted=stamp();
    proof.contextLostObserved = null;
    try { const context = renderer.getContext?.(); if (context) proof.contextLostObserved = context.isContextLost(); } catch {}
    proof.contextObservationDurationMs=duration(contextStarted);
    proof.resourceOwnership.shadowTransport.presentAfter=typeof B.shadowTransport!=='undefined';
    // The legacy event remains, but absent optional hooks are no longer labelled successful.
    observe('releaseMark', () => B.mark('lifecycle.destroyedRendererRelease', structuredClone(proof)));
    observe('afterInventory', () => B.resourceInventory?.('after-release'));
    proof.totalDurationMs=duration(releaseStarted);
    return structuredClone(proof);
  };
  target.__mmeReleaseDestroyedRenderer = release;
  target.addEventListener('pagehide', event => { if (!event.persisted) release(); });
}
