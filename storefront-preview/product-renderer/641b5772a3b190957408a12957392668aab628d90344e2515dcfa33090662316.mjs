const stages = new Set(['preparationCancelled', 'whiteStudioReleased', 'wallBitmapReleased', 'shadowTransportDisposed', 'motionStopped', 'animationStopped', 'liveGPUResourcesReleased', 'lockedReflectionReleased', 'displayLUTReleased', 'cyclesEnvironmentReleased', 'rendererDisposed', 'contextLossRequested', 'liveCanvasesReleased', 'drawingBufferReleased', 'beforeInventory', 'releaseMark', 'afterInventory']);
// Context destruction is a terminal authority, not a native-memory claim.
// Only our typed fence deadline after successful CPU drain can use this path.
export function terminalDestructionCompletesFenceDeadline(error, proof) {
  const q=error?.terminalQuiescence;
  if(error?.code!=='MME_TERMINAL_FENCE_DEADLINE'||q?.schedulingStopped!==true||q?.queueDrained!==true)return false;
  if(!Number.isFinite(q.queueDrainedMs)||q.queueDrainedMs<0||!Number.isFinite(q.deadlineMs)||q.deadlineMs<=0||!Number.isFinite(q.fenceWaitMs)||q.fenceWaitMs<q.deadlineMs||!Number.isInteger(q.polls)||q.polls<1)return false;
  if(proof?.status!=='RETURNED'||proof.contextLostObserved!==true||proof.nativeMemoryReclaimed!==null||!Array.isArray(proof.errorStages)||proof.errorStages.length)return false;
  const shadow=proof.resourceOwnership?.shadowTransport;
  const shadowNeverRequired=shadow?.required===false&&shadow.presentBefore===false&&shadow.presentAfter===false;
  return ['preparationCancelled','whiteStudioReleased','wallBitmapReleased','shadowTransportDisposed','motionStopped','animationStopped','liveGPUResourcesReleased','lockedReflectionReleased','displayLUTReleased','cyclesEnvironmentReleased','rendererDisposed','contextLossRequested','liveCanvasesReleased','drawingBufferReleased'].every(stage=>proof.stageOutcomes?.[stage]==='returned'||stage==='shadowTransportDisposed'&&proof.stageOutcomes?.[stage]==='not-present'&&shadowNeverRequired);
}
export function createRendererReleaseEvidence(now = () => performance.now()) {
  let attempts = 0;
  const events = [];
  function capture(frame, terminal = null) {
    const event = {attempt: ++attempts, at: now(), status: 'UNAVAILABLE', stageOutcomes: {}, stageDurationMs: {}, totalDurationMs: null, contextObservationDurationMs: null, errorStages: [], contextLostObserved: null, nativeMemoryReclaimed: null};
    try {
      const release = frame.contentWindow?.__mmeReleaseDestroyedRenderer;
      if (typeof release === 'function') {
        const result = release();
        event.status = result?.stageOutcomes ? 'RETURNED' : 'LEGACY_NO_PROOF';
        for (const [key, value] of Object.entries(result?.stageOutcomes || {}))
          if (stages.has(key) && ['not-present', 'returned', 'threw'].includes(value)) event.stageOutcomes[key] = value;
        for(const [key,value] of Object.entries(result?.stageDurationMs||{}))
          if(stages.has(key)&&Number.isFinite(value)&&value>=0)event.stageDurationMs[key]=value;
        for(const key of ['totalDurationMs','contextObservationDurationMs'])
          if(Number.isFinite(result?.[key])&&result[key]>=0)event[key]=result[key];
        event.errorStages = [...new Set((result?.errors || []).map(row => row.stage).filter(stage => stages.has(stage)))];
        if (result?.errors?.length || Object.values(event.stageOutcomes).includes('threw')) event.status = 'INCOMPLETE';
        if (typeof result?.contextLostObserved === 'boolean') event.contextLostObserved = result.contextLostObserved;
        const shadow=result?.resourceOwnership?.shadowTransport;
        if(shadow)event.resourceOwnership={shadowTransport:{required:typeof shadow.required==='boolean'?shadow.required:null,presentBefore:typeof shadow.presentBefore==='boolean'?shadow.presentBefore:null,presentAfter:typeof shadow.presentAfter==='boolean'?shadow.presentAfter:null}};
      }
    } catch { event.status = 'THREW_OR_INACCESSIBLE'; }
    if (terminal) {
      // Retain the preceding barrier independently of the mandatory release hook.
      // Only closed classifications/scalars may cross this boundary, never errors,
      // stack traces, configuration, customer wording or arbitrary exception text.
      const reasons = new Map([
        ['Terminal quiescence unavailable', 'unavailable'],
        ['Terminal queue deadline exceeded', 'queue-deadline'],
        ['Terminal WebGL2 fence unavailable', 'fence-unavailable'],
        ['Terminal fence creation failed', 'fence-creation'],
        ['Terminal GPU fence failed', 'fence-wait-failed'],
        ['Unexpected terminal GPU fence status', 'fence-unexpected-status'],
        ['Terminal GPU fence deadline exceeded', 'fence-deadline']
      ]);
      const failed = !!terminal.quiescenceError;
      event.quiescence = {status: failed ? 'FAILED' : 'RETURNED', reason: failed ? reasons.get(terminal.quiescenceError?.message) || 'unclassified' : null};
      if (Number.isFinite(terminal.quiescenceDurationMs) && terminal.quiescenceDurationMs >= 0) event.quiescence.durationMs = terminal.quiescenceDurationMs;
      for (const key of ['queueDrainedMs', 'fenceWaitMs', 'polls']) {
        const value = terminal.quiescence?.[key];
        if (Number.isFinite(value) && value >= 0) event.quiescence[key] = value;
      }
      if (typeof terminal.quiescence?.contextAlreadyLost === 'boolean') event.quiescence.contextAlreadyLost = terminal.quiescence.contextAlreadyLost;
      const recovery = terminalDestructionCompletesFenceDeadline(terminal.quiescenceError,event);
      if (recovery) {
        const q=terminal.quiescenceError.terminalQuiescence;
        Object.assign(event.quiescence,{schedulingStopped:true,queueDrained:true,queueDrainedMs:q.queueDrainedMs,fenceWaitMs:q.fenceWaitMs,deadlineMs:q.deadlineMs,polls:q.polls});
      }
      event.terminalStatus = recovery ? 'RETURNED_AFTER_CONTEXT_DESTRUCTION' : !failed && event.status === 'RETURNED' && !event.errorStages.length ? 'RETURNED' : 'FAILED';
      event.completionAuthority = recovery ? 'verified-context-destruction-after-fence-deadline' : event.terminalStatus === 'RETURNED' ? 'quiescence-and-release' : null;
    }
    events.push(event); if (events.length > 40) events.shift();
    return structuredClone(event);
  }
  return {capture, snapshot: () => ({attempts, retainedEvents: events.length, last: events.length ? structuredClone(events.at(-1)) : null}), history: () => structuredClone(events)};
}
