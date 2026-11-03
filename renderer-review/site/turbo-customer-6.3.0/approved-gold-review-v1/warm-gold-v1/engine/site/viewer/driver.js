// Integration only: run the exact accepted recipe once in a fresh iframe.
// No material, scene, shader, sampling or backend override is introduced here.
const query = new URLSearchParams(location.hash.slice(1));
const jobId = query.get('jobId') || '';
const expectedInput = {
  number: query.get('number') ?? '57',
  address: query.get('address') ?? 'CEDAR LANE',
  sizeId: query.get('sizeId') || '298'
};
const targetOrigin = location.origin;
const started = performance.now();
const startedAt = new Date().toISOString();
const STAGE_MS = 120000;
const TOTAL_MS = 480000;
const LEFT_RGB = [.58701634407, .47699978948, .24286681414];
const RIGHT_RGB = [.32977064880622803, .23838842082377928, .10727478937070069];
const ANISOTROPY = .3369177;
const stages = [];
let stopped = false;
let currentStage = 'Starting the approved photographic recipe';
let percent = 0;
let totalTimer;
let stageTimer;
const shaderHashes = new Map();

function requireCondition(ok, message) { if (!ok) throw Error(message); }
function alive() {
  requireCondition(!stopped, 'This review request has stopped.');
  requireCondition(performance.now() - started < TOTAL_MS, 'This review exceeded its eight-minute limit. The previous image is retained.');
}
function notify(type, values) { window.parent.postMessage({ type, jobId, ...values }, targetOrigin); }
function progress(stage, value) {
  if (stopped) return;
  currentStage = stage;
  percent = Math.max(percent, Math.min(100, Math.round(value)));
  notify('mme-review-progress', { stage, percent });
  window.reviewJobResult = { status: 'running', jobId, stage, percent, startedAt, stages };
}
function fail(error) {
  if (stopped) return;
  stopped = true;
  clearTimeout(totalTimer);
  clearTimeout(stageTimer);
  const raw = error instanceof Error ? error.message : String(error);
  const message = (raw || 'The approved photographic preview could not complete.').slice(0, 1000);
  window.reviewJobResult = { status: 'error', jobId, message, stage: currentStage, startedAt, elapsedMs: performance.now() - started, stages };
  notify('mme-review-error', { message });
}
async function stage(name, value, action) {
  alive();
  progress(name, value);
  const row = { stage: name, startedMs: performance.now() - started, status: 'running' };
  stages.push(row);
  try {
    const result = await Promise.race([
      Promise.resolve().then(action),
      new Promise((_, reject) => { stageTimer = setTimeout(() => reject(Error(`${name} exceeded its two-minute limit. The previous image is retained.`)), STAGE_MS); })
    ]);
    alive();
    row.status = 'complete';
    return result;
  } catch (error) {
    row.status = 'failed';
    row.message = error instanceof Error ? error.message : String(error);
    throw error;
  } finally {
    clearTimeout(stageTimer);
    row.elapsedMs = performance.now() - started - row.startedMs;
  }
}
const yieldFrame = () => new Promise(resolve => setTimeout(resolve, 0));
const exactRGB = (actual, expected) => Array.isArray(actual) && actual.length === 3 && actual.every((value, i) => value === expected[i]);
const gpuRGB = (actual, expected) => Array.isArray(actual) && actual.length === 3 && actual.every((value, i) => Number.isFinite(value) && Math.abs(value - expected[i]) < 1e-6);
function assertConfiguration(config) {
  requireCondition(config && typeof config === 'object', 'Canonical configuration is missing.');
  const locked = { family: 'MR', productId: 'botanical-bee', sizeId: expectedInput.sizeId, face: 'SG', back: 'MG', fixing: 'STANDOFF', scene: 'buff-ashlar', profile: 'portal', version: 'BRADLEYS-PHOTO-CUSTOMER-20261006-DATUM-CANONICAL-02', ...expectedInput };
  for (const [key, value] of Object.entries(locked)) requireCondition(config[key] === value, `The canonical ${key} does not match this review request. No substitute image was accepted.`);
}
function validateMaterials(audit) {
  requireCondition(audit?.rightFinishApplied && audit.brassActive, 'The accepted brass treatment is incomplete.');
  requireCondition(audit.sharedPhysicalChunkUntouched && audit.sourceHardwareHooksUnchanged && audit.rightHookIdentical && audit.rightKeyIdentical, 'The accepted hardware shader has changed.');
  requireCondition(audit.localReflection?.prepared && audit.localReflection?.active && audit.localReflection.strength === .9, 'The accepted 90% local reflection is missing.');
  assertConfiguration(audit.frozen?.configuration);
  const left = audit.actualLeft, right = audit.actualRight;
  for (const [name, material, color] of [['left', left, LEFT_RGB], ['right', right, RIGHT_RGB]]) {
    requireCondition(material && exactRGB(material.color, color), `The ${name} fixing does not have the approved brass colour.`);
    requireCondition(material.anisotropy === ANISOTROPY && material.roughness === .25 && material.metalness === 1, `The ${name} fixing finish differs from the approved recipe.`);
  }
  requireCondition(left.vertex === right.vertex && left.fragment === right.fragment, 'Left and right fixing shaders differ.');
  const assignments = audit.assignments;
  requireCondition(Array.isArray(assignments) && assignments.length === 6, 'The sign must retain two genuine three-part fixings.');
  for (const [side, material, color, sign] of [['left', left, LEFT_RGB, -1], ['right', right, RIGHT_RGB, 1]]) {
    const parts = assignments.filter(row => row.position?.[0] * sign > 0);
    requireCondition(parts.length === 3 && parts.every(row => row.materialUUID === material.uuid), `The ${side} fixing assignments are incomplete or stale.`);
    const drawn = Object.entries(audit.drawnHardware || {}).filter(([key]) => key.startsWith(`${side}:`));
    requireCondition(drawn.length === 3 && drawn.every(([, row]) => row.materialUUID === material.uuid && exactRGB(row.color, color) && gpuRGB(row.diffuseUniform, color)), `The ${side} fixing did not draw with its approved colour.`);
  }
  return { fixingParts: { left: 3, right: 3 }, leftColorLinear: [...left.color], rightColorLinear: [...right.color], anisotropy: ANISOTROPY, roughness: .25, metalness: 1, drawnUniformsVerified: true, originalHardwareShaderRetained: true };
}
async function digest(bytes) {
  const result = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(result), byte => byte.toString(16).padStart(2, '0')).join('');
}
async function compact(value) {
  if (Array.isArray(value)) return Promise.all(value.map(compact));
  if (!value || typeof value !== 'object') return value;
  const result = {};
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'vertex' || key === 'fragment') && typeof child === 'string') {
      if (!shaderHashes.has(child)) shaderHashes.set(child, digest(new TextEncoder().encode(child)));
      result[`${key}SHA256`] = await shaderHashes.get(child);
    } else result[key] = await compact(child);
  }
  return result;
}
async function pngSize(blob) {
  requireCondition(blob instanceof Blob, 'The photographic capture did not return an image.');
  const bytes = new Uint8Array(await blob.slice(0, 24).arrayBuffer());
  requireCondition(bytes.length === 24 && [137,80,78,71,13,10,26,10].every((value, i) => bytes[i] === value), 'The photographic capture is not a valid PNG.');
  const view = new DataView(bytes.buffer);
  return [view.getUint32(16), view.getUint32(20)];
}

async function main() {
  requireCondition(!window.__mmePhotographicDriverStarted, 'A photographic request is already running in this frame.');
  window.__mmePhotographicDriverStarted = true;
  requireCondition(targetOrigin !== 'null' && window.isSecureContext, 'Open this review through its secure hosted address.');
  requireCondition(jobId.length > 0 && jobId.length <= 200, 'The review request identifier is missing or invalid.');
  totalTimer = setTimeout(() => fail(Error('This review exceeded its eight-minute limit. The previous image is retained.')), TOTAL_MS);
  await stage('Loading the approved photographic recipe', 2, () => import('./still-app.js'));
  requireCondition(window.rightFinishProof?.ready && window.localReflectionProof?.ready && window.brassProof?.ready, 'The approved photographic recipe did not finish loading.');
  assertConfiguration(window.mmeCatalogue.configuration);
  const setup = await stage('Preparing the accepted wall-depth cache', 28, () => window.localReflectionProof.beginShadow());
  requireCondition(Number.isInteger(setup.total) && setup.total > 0, 'The accepted visibility cache returned no samples.');
  let completed = 0;
  while (completed < setup.total) {
    const result = await stage('Preparing the accepted wall-depth cache', 28 + 36 * completed / setup.total, () => window.localReflectionProof.shadowBatch(32));
    requireCondition(result.total === setup.total && result.completed > completed && result.completed <= setup.total, 'The accepted visibility cache stopped progressing.');
    completed = result.completed;
    await yieldFrame();
  }
  await stage('Resolving the accepted wall-depth cache', 66, () => window.localReflectionProof.finishShadow());
  await stage('Preparing canonical cutout reflections', 72, () => window.localReflectionProof.prepareHelper());
  await stage('Applying the accepted local reflections', 77, () => window.localReflectionProof.apply());
  await stage('Applying the accepted brass finish', 82, () => window.brassProof.apply());
  const right = await stage('Applying the accepted right fixing colour', 85, () => window.rightFinishProof.apply());
  requireCondition(right?.applied, 'The accepted right fixing colour was not applied.');
  assertConfiguration(window.mmeCatalogue.configuration);
  // The only appearance capture in this driver. No baseline or extra variant.
  const capture = await stage('Rendering your complete photograph', 88, () => window.rightFinishProof.capture());
  const receipt = await stage('Checking the completed photograph', 96, async () => {
    assertConfiguration(window.mmeCatalogue.configuration);
    assertConfiguration(capture.receipt.configuration);
    const hardware = validateMaterials(capture.receipt.audit);
    requireCondition(JSON.stringify(capture.receipt.frozenBefore) === JSON.stringify(capture.receipt.frozenAfter), 'The accepted scene changed during capture.');
    const geometryHash = capture.receipt.geometryHash;
    requireCondition(typeof geometryHash === 'string' && /^[a-f0-9]{64}$/i.test(geometryHash), 'The canonical geometry identity is missing.');
    requireCondition(capture.receipt.audit.frozen.geometryHash === geometryHash && capture.receipt.audit.localReflection.geometry.canonicalGeometryHash === geometryHash && capture.receipt.audit.wallCache.geometryHash === geometryHash, 'A geometry-dependent cache belongs to a different sign.');
    const size = await pngSize(capture.blob), native = await pngSize(capture.native);
    requireCondition(size[0] === 1024 && size[1] === 1280 && native[0] === 1536 && native[1] === 1920, 'Capture dimensions differ from the accepted sampling recipe.');
    const source = await compact(capture.receipt);
    const backend = String(capture.receipt.gpu || window.mmeMetrics?.gpuRenderer || 'Browser WebGL2 renderer');
    const software = /swiftshader|llvmpipe|software|\bwarp\b/i.test(backend);
    return { schema: 'mme-hosted-approved-gold-review.v1', jobId, requested: expectedInput, configuration: capture.receipt.configuration, geometryHash, approvedMasterSHA256: 'bf2df4c586e1b7719ce1e1d601081bce84d8c8cfbb645ec78f9b3fa3133ebfcb', imageSHA256: await digest(await capture.blob.arrayBuffer()), width: size[0], height: size[1], nativeWidth: native[0], nativeHeight: native[1], renderer: 'Three.js r180 WebGL2', backend, timingLabel: software ? 'Local software-rendering measurements' : 'This browser session; hardware/mobile performance not independently qualified', startedAt, elapsedMs: performance.now() - started, captureElapsedMs: capture.receipt.softwareCaptureMs, stages: stages.map(row => ({ ...row })), hardware, verification: { canonicalInputMatchesRequest: true, sameGeometryInAllCaches: true, frozenCaptureStateIdentical: true, fixedResolutionAndSampling: true, oneAppearanceCapture: true, noBackendOverride: true }, sourceReceipt: source };
  });
  alive();
  clearTimeout(totalTimer);
  clearTimeout(stageTimer);
  progress('Your photograph is ready', 100);
  receipt.elapsedMs = performance.now() - started;
  receipt.stages = stages.map(row => ({ ...row }));
  // Retain full native/ratio evidence only inside the rendering frame for QA.
  // Structured-clone only the final PNG and compact evidence to the phone UI.
  window.reviewJobResult = { status: 'complete', jobId, blob: capture.blob, layer: capture.layer, native: capture.native, ratioPreview: capture.ratioPreview, receipt, capture, stages };
  // The completed scene is retained for live inspection. Importing its input
  // bridge starts no second renderer and makes no new appearance capture.
  let liveAvailable=false,liveError=null;
  try{await import('./live-driver.js');liveAvailable=!!window.mmeLiveBridge?.ready;}
  catch(error){liveError=error instanceof Error?error.message:String(error);}
  stopped = true;
  notify('mme-review-complete', { blob: capture.blob, receipt, liveAvailable, liveError });
}

main().catch(fail);
