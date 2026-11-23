import {retainPreparationFailure} from './preparation-failure.mjs';
// No rendering, persistence or catalogue work here. Dependencies own those operations.
export async function drainSelectedPreparation(drain, current, timeoutMs = 8000) {
  let timer;
  try {
    await Promise.race([drain(), new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error('Photograph preparation is still busy')), timeoutMs);
    })]);
    if (!current()) throw Error('Selected design changed before geometry admission');
  } finally { clearTimeout(timer); }
}
export function createSelectedViewerController({supports, prepare, open, close, release, resources, now = () => performance.now()}) {
  let epoch = 0, active = null, closing = Promise.resolve(), pendingCloses = 0, terminalFailed = false;
  const counters = {entries: 0, ready: 0, exits: 0, failed: 0, cancelled: 0};
  const history = [];
  const snapshot = () => ({...counters, epoch, phase: active?.phase || (pendingCloses ? 'closing' : terminalFailed ? 'cleanup-failed' : 'idle'), productId: active?.config.productId || null, resources: resources()});
  const record = event => {history.push({event, at: now(), ...snapshot()}); if (history.length > 40) history.shift();};
  function terminalClose() {
    const previous = active;
    ++epoch;
    active = null;
    pendingCloses++;
    closing=closing.then(()=>close()).finally(()=>release()).then(()=>{
      if (previous) { counters.exits++; if (previous.phase !== 'ready') counters.cancelled++; }
    }).catch(error=>{terminalFailed=true;throw error;}).finally(()=>{pendingCloses--;record(terminalFailed?'cleanup-failed':'closed');}).then(()=>snapshot());
    return closing;
  }

  function requireCurrent(item) {
    if (active !== item || epoch !== item.epoch) throw Error('Selected design changed');
  }
  async function enter(config, container, options = {}) {
    const barrier=terminalClose(),admissionEpoch=epoch;await barrier;
    if(epoch!==admissionEpoch)throw Error('Selected design changed during terminal release');
    if (!supports(config)) throw Error('This design is outside the qualified interactive viewer scope');
    const item = active = {epoch, config: structuredClone(config), revision: 0, phase: 'preparing', started: now()};
    counters.entries++;
    record('preparing');
    try {
      const capsule = await prepare(structuredClone(item.config), {current: () => active === item && epoch === item.epoch, onAdmitted: () => {requireCurrent(item);options.onPreparationAdmitted?.();}});
      requireCurrent(item);
      if (!/^[A-F0-9]{64}$/.test(capsule?.geometryHash || '')) throw Error('Selected canonical geometry receipt is invalid');
      item.hash = capsule.geometryHash;
      item.phase = 'opening';
      const viewer = await open(structuredClone(item.config), container, {
        expectedGeometryHash: item.hash,
        onProgress: label => { if (active === item) options.onProgress?.(label); },
        onFailure: message => {
          if (active !== item) return;
          counters.failed++;
          void terminalClose().then(()=>options.onFailure?.(message),()=>options.onFailure?.('Renderer cleanup failed; reload before opening another sign.'));
        },
        onColours: next => {
          if (active !== item) return;
          // The existing viewer owns the approved colour pair; never replace wording here.
          item.config.face = next.face; item.config.back = next.back; item.revision++;
          options.onColours?.(structuredClone(item.config));
        }
      });
      requireCurrent(item);
      item.viewer=viewer;item.phase = 'ready'; counters.ready++;
      record('interactive');
      return {viewer, readiness: {productId: item.config.productId, geometryHash: item.hash, elapsedMs: now() - item.started, source: 'selected-interactive-geometry-v1'}};
    } catch (error) {
      if(active===item)retainPreparationFailure(error,'selected-'+item.phase,null);
      // Retain the original failed stage before terminal cleanup clears it.
      // In-memory diagnostics only: no customer text, persistence or upload.
      if(active===item)Object.defineProperty(globalThis,'__mmeLastPreparationFailure',{configurable:true,value:{at:now(),phase:item.phase,name:error?.name,message:String(error?.message||error).slice(0,800),stack:String(error?.stack||'').slice(0,1800),preparationFailure:error?.preparationFailure||null,productId:item.config.productId,face:item.config.face,back:item.config.back,resources:structuredClone(resources())}});
      // A stale continuation must never close its replacement's scene/worker.
      if (active === item) { counters.failed++; await terminalClose(); }
      throw error;
    }
  }
  async function verifyCurrentGeometry() {
    const item = active;
    if (!item || item.phase !== 'ready') throw Error('Open the current design before saving');
    const revision = item.revision, configuration = structuredClone(item.config);
    const capsule = await prepare(configuration, {current: () => active === item && epoch === item.epoch && revision === item.revision});
    requireCurrent(item);
    if (revision !== item.revision) throw Error('Design colours changed during validation');
    if (capsule.geometryHash !== item.hash) throw Error('Current canonical geometry does not match the interactive scene');
    // This is local identity evidence, not an image receipt or a server save acknowledgement.
    return {source: 'selected-interactive-geometry-v1', geometryHash: item.hash, configuration};
  }
  async function captureCurrentFrame(){
    const item=active;if(!item||item.phase!=='ready')throw Error('Open the current design before saving');
    const revision=item.revision,viewer=item.viewer;
    if(typeof viewer?.mmeLive?.capture!=='function')throw Error('Current viewer capture unavailable');
    const packet=await viewer.mmeLive.capture({mode:'display'});
    requireCurrent(item);if(item.revision!==revision)throw Error('Design colours changed during capture');
    // Own the exact encoded bytes before the source viewer document is removed.
    const bytes=await packet.blob.arrayBuffer();
    requireCurrent(item);if(item.revision!==revision)throw Error('Design colours changed during capture');
    return {blob:new Blob([new Uint8Array(bytes)],{type:packet.blob.type}),receipt:structuredClone(packet.receipt)};
  }
  return {enter, close: terminalClose, verifyCurrentGeometry, captureCurrentFrame, snapshot, history: () => structuredClone(history)};
}
