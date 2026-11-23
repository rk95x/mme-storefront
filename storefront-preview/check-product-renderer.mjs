import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {rendererRoutes,productRenderer} from './routes.mjs';
const directory=path.dirname(fileURLToPath(import.meta.url));
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const contents=new Map();
async function read(url){
  if(contents.has(url))return contents.get(url);
  const row=rendererRoutes.get(url.replace(/^\//,''));assert(row,'Missing isolated viewer route: '+url);
  const data=await fs.readFile(row.file?path.join(directory,row.file):path.join(directory,'../renderer-review/site',row.snapshot));
  assert.equal(hash(data),row.sha256,'Viewer resource changed: '+url);contents.set(url,data);return data;
}
for(const [url]of rendererRoutes)await read('/'+url);
// Verify the dependencies of the actual viewer entry, including relative imports
// that would otherwise fail only after the customer has completed personalisation.
const seen=new Set();
async function imports(url){
  if(seen.has(url))return;seen.add(url);
  const source=(await read(url)).toString('utf8');
  for(const match of source.matchAll(/(?:from\s*|import\s*\(?\s*)['"]([^'"]+)['"]/g)){
    if(!/^(\.|\/)/.test(match[1]))continue;
    const target=new URL(match[1],'http://preview'+url).pathname;
    if(target.startsWith('/product-renderer/'))await imports(target);
  }
}
await imports('/product-renderer/weekend/locked-viewer.js');
const resources=(await read('/product-renderer/mobile-adaptive-v032/resources.mjs')).toString('utf8');
const expected=resources.match(/sha\(bytes\)!=='([a-f0-9]{64})'/)?.[1];assert(expected,'Pinned renderer manifest integrity check must remain present');
assert.equal(hash(await read('/product-renderer/turbo-customer-6.3.0/fixed/manifest.json')),expected,'Pinned manifest must retain its original bytes');
assert.equal(productRenderer.sourceCommit,'570dc23c94b5984a187b2685b8e3170be40d4ef8');
assert(![...rendererRoutes.keys()].some(url=>/\/api\/|_worker\.js$/.test(url)),'Backend code must not be exposed');
console.log(`Verified ${rendererRoutes.size} isolated viewer resources, ${seen.size} entry dependencies and the original manifest integrity check.`);
