import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {manifest, check} from '../renderer-review/tools/manifest.mjs';
import {overlays, serverOnlyFiles, previewCsp} from './routes.mjs';
import {storefrontApp, storefrontAdapter} from './integration.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'storefront-build');
let verified = 0;
for (const row of manifest.files) {
  if (row.path === 'index.html' || serverOnlyFiles.has(row.path) || overlays.has(row.path) || row.path.includes('/api/')) continue;
  const data = await fs.readFile(path.join(output, row.path));
  if (row.path === 'weekend/app.js' || row.path === 'weekend/adapter.js') {
    const original = await fs.readFile(path.join(root, 'renderer-review/site', row.path), 'utf8');
    const transform = row.path.endsWith('/app.js') ? storefrontApp : storefrontAdapter;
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
const config = JSON.parse(await fs.readFile(path.join(root, 'vercel.json'), 'utf8'));
assert.equal(config.outputDirectory, 'storefront-build');
assert.equal(config.headers[0].headers.find(header => header.key === 'Content-Security-Policy').value, previewCsp);
assert.match(await fs.readFile(path.join(output, 'index.html'), 'utf8'), /url=\/weekend\//);
for (const name of [...serverOnlyFiles, '__responsive-check.html', '__listing-check.html', '__swatch-review.html', 'README.md', 'storefront-preview/build.mjs']) {
  await assert.rejects(fs.access(path.join(output, name)), {code: 'ENOENT'});
}
console.log(`Verified ${verified} snapshot assets, storefront overlays, root entry and deployment boundaries.`);
