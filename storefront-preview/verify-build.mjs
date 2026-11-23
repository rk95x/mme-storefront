import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {manifest, check} from '../renderer-review/tools/manifest.mjs';
import {overlays, serverOnlyFiles, previewCsp,rendererRoutes,productDocuments} from './routes.mjs';
import {storefrontApp, storefrontAdapter,storefrontBrowserStills,storefrontPhotoController,storefrontRenderer} from './integration.mjs';
import {createHash} from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'storefront-build');
let verified = 0;
for (const row of manifest.files) {
  if (row.path === 'index.html' || serverOnlyFiles.has(row.path) || overlays.has(row.path) || row.path.includes('/api/')) continue;
  const data = await fs.readFile(path.join(output, row.path));
  if (['weekend/app.js','weekend/adapter.js','weekend/browser-stills.js','weekend/customer-photo-controller.mjs'].includes(row.path)) {
    const original = await fs.readFile(path.join(root, 'renderer-review/site', row.path), 'utf8');
    const transform = row.path.endsWith('/app.js') ? storefrontApp : row.path.endsWith('/adapter.js')?storefrontAdapter:row.path.endsWith('/browser-stills.js')?storefrontBrowserStills:storefrontPhotoController;
    assert.equal(data.toString('utf8'), transform(original), row.path);
  } else {
    check(data, row);
  }
  verified++;
}
for (const [relative, source] of overlays) {
  if (relative.startsWith('__')) continue;
  assert.deepEqual(await fs.readFile(path.join(output, relative)), await fs.readFile(path.join(root, 'storefront-preview', source)), relative);
}
for(const [relative,row]of rendererRoutes){const data=await fs.readFile(path.join(output,relative));if(relative==='product-renderer/mobile-adaptive-v032/live-adapter.js'){const original=await fs.readFile(row.file?path.join(root,'storefront-preview',row.file):path.join(root,'renderer-review/site',row.snapshot));assert.deepEqual(data,storefrontRenderer(relative,original),relative);}else assert.equal(createHash('sha256').update(data).digest('hex'),row.sha256,relative);}
const config = JSON.parse(await fs.readFile(path.join(root, 'vercel.json'), 'utf8'));
for(const [relative,html]of productDocuments)assert.equal(await fs.readFile(path.join(output,relative),'utf8'),html,relative);
assert.equal(config.outputDirectory, 'storefront-build');
assert.equal(config.headers[0].headers.find(header => header.key === 'Content-Security-Policy').value, previewCsp);
assert.match(await fs.readFile(path.join(output, 'index.html'), 'utf8'), /url=\/weekend\//);
for (const name of [...serverOnlyFiles, '__responsive-check.html', '__listing-check.html', '__swatch-review.html', 'README.md', 'storefront-preview/build.mjs']) {
  await assert.rejects(fs.access(path.join(output, name)), {code: 'ENOENT'});
}
console.log(`Verified ${verified} snapshot assets, storefront overlays, root entry and deployment boundaries.`);
