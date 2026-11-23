// Same-origin, build-pinned, immutable reuse. This is optional: never wait for
// sharing to finish before opening the portal or fall back to a different model.
export const CATALOGUE_SHA256 = 'd1f16ff37771cb838d89c6e0d27ca9f7a9e329e542296b4eed359c5299e04db4';
export const SHARED_KEY = '__mmeVerifiedRendererCatalogue';
const clock = () => performance.now();
const sha = async (bytes, subtle) => Array.from(new Uint8Array(await subtle.digest('SHA-256', bytes)), v => v.toString(16).padStart(2, '0')).join('');
async function freezeJSON(root, now, yieldTask) {
  const stack = [root]; let slice = now();
  while (stack.length) {
    const item = stack.pop();
    if (!item || typeof item !== 'object' || Object.isFrozen(item)) continue;
    for (const key of Object.keys(item)) if (item[key] && typeof item[key] === 'object') stack.push(item[key]);
    Object.freeze(item);
    if (now() - slice > 4) { await yieldTask(); slice = now(); }
  }
  return root;
}
export async function loadAndShareCatalogue(url, {
  host = globalThis, fetcher = fetch, subtle = crypto.subtle, expected = CATALOGUE_SHA256,
  now = clock, yieldTask = () => new Promise(resolve => setTimeout(resolve, 0))
} = {}) {
  const start = now(), response = await fetcher(url);
  if (!response.ok) throw Error('Catalogue unavailable: HTTP ' + response.status);
  const bytes = await response.arrayBuffer(), received = now();
  const catalogue = JSON.parse(new TextDecoder().decode(bytes)), parsed = now();
  const diagnostics = host.__mmeCatalogueShareDiagnostics = {state:'verifying', bytes:bytes.byteLength, fetchMs:received-start, parseMs:parsed-received};
  // Hashing and short, yielding freeze slices do not block the caller's promise.
  diagnostics.ready = sha(bytes, subtle).then(async actual => {
    if (actual !== expected) { diagnostics.state = 'hash-mismatch'; return false; }
    await freezeJSON(catalogue, now, yieldTask);
    const packet = Object.freeze({schema:1, sha256:actual, bytes:bytes.byteLength, catalogue});
    Object.defineProperty(host, SHARED_KEY, {value:packet, writable:false, configurable:false});
    Object.assign(diagnostics, {state:'ready', preparationMs:now()-parsed});
    return true;
  }).catch(error => {diagnostics.state='unavailable'; diagnostics.error=error.name; return false;});
  return catalogue;
}
export async function loadRendererCatalogue(url, {
  host = globalThis, parentHost = () => host.parent, fetcher = fetch,
  expected = CATALOGUE_SHA256, now = clock
} = {}) {
  const start = now();
  try {
    const parent = parentHost(), packet = parent !== host && parent?.[SHARED_KEY];
    if (packet?.schema === 1 && packet.sha256 === expected && Object.isFrozen(packet) && Object.isFrozen(packet.catalogue)) {
      host.__mmeCatalogueReuse = {source:'verified-parent', sha256:expected, bytesAvoided:packet.bytes, elapsedMs:now()-start};
      return packet.catalogue;
    }
  } catch { /* Cross-origin parent or unavailable packet: original fetch. */ }
  const response = await fetcher(url);
  if (!response.ok) throw Error('Catalogue unavailable: HTTP ' + response.status);
  const catalogue = await response.json();
  host.__mmeCatalogueReuse = {source:'original-fetch', bytesAvoided:0, elapsedMs:now()-start};
  return catalogue;
}
