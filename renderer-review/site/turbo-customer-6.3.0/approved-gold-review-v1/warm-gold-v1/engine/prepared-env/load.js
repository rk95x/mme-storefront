// Transport/decode cache only. The caller retains its exact existing texture(sample).
// No PMREM, lighting, material, orientation, filtering or renderer changes occur here.
const manifests = new Map();
async function sha256(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function requireValue(condition, message) { if (!condition) throw Error(message); }

export async function loadPreparedEnvironment(kind, texture, {
  baseURL = new URL('./', import.meta.url),
  fetcher = globalThis.fetch,
  allowUnverifiedForOfflineValidation = false
} = {}) {
  requireValue(kind === 'glossy' || kind === 'diffuse', 'Unknown prepared environment');
  requireValue(typeof texture === 'function', 'The existing texture(sample) function is required');
  requireValue(new Uint8Array(new Uint16Array([1]).buffer)[0] === 1, 'Little-endian half-float cache required');
  const base = new URL(baseURL, import.meta.url), key = base.href;
  let manifest;
  // A custom fetcher is used only by the offline verifier; do not share its cache.
  if (fetcher === globalThis.fetch && manifests.has(key)) manifest = await manifests.get(key);
  else {
    const request = (async()=>{
      const response = await fetcher(new URL('manifest.json',base));
      requireValue(response.ok, 'Prepared HDR manifest unavailable');
      return response.json();
    })();
    if (fetcher === globalThis.fetch) manifests.set(key,request);
    manifest = await request;
  }
  requireValue(manifest.schema === 'mme-exact-existing-hdr-cache-v1', 'Unexpected prepared HDR schema');
  requireValue(allowUnverifiedForOfflineValidation || manifest.verification?.status === 'PASS', 'Prepared HDR cache is not independently verified');
  const entry = manifest.environments[kind];
  requireValue(entry && entry.encoding === 'RGBA16F-little-endian-linear', 'Unsupported prepared HDR encoding');
  const compressed = new Uint8Array(entry.gzipBytes);
  let offset=0;
  for (const part of entry.chunks) {
    const response = await fetcher(new URL(part.path,base));
    requireValue(response.ok, 'Prepared HDR chunk unavailable: '+part.path);
    const data = new Uint8Array(await response.arrayBuffer());
    requireValue(data.byteLength === part.bytes && data.byteLength <= 8*1024*1024, 'Prepared HDR chunk length mismatch');
    requireValue(await sha256(data) === part.sha256, 'Prepared HDR chunk SHA256 mismatch: '+part.path);
    requireValue(offset+data.byteLength <= compressed.byteLength, 'Prepared HDR chunk overflow');
    compressed.set(data,offset);offset+=data.byteLength;
  }
  requireValue(offset === compressed.byteLength, 'Prepared HDR gzip length mismatch');
  requireValue(await sha256(compressed) === entry.gzipSHA256, 'Prepared HDR gzip SHA256 mismatch');
  const buffer = await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  requireValue(buffer.byteLength === entry.arrayBytes, 'Prepared HDR array length mismatch');
  requireValue(await sha256(buffer) === entry.arraySHA256, 'Prepared HDR array SHA256 mismatch');
  const [width,height]=entry.loadedResolution;
  requireValue(buffer.byteLength === width*height*4*2, 'Prepared HDR dimensions mismatch');
  const sample={width,height,data:new Uint16Array(buffer)};
  return {raw:texture(sample),sourceResolution:[...entry.sourceResolution],loadedResolution:[width,height]};
}
