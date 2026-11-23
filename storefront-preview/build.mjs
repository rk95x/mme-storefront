import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {storefrontApp, storefrontAdapter, storefrontBrowserStills,storefrontPhotoController,storefrontRenderer} from './integration.mjs';
import {overlays, serverOnlyFiles,rendererRoutes,productDocuments} from './routes.mjs';
import {manifest, root as snapshot, safePath, check} from '../renderer-review/tools/manifest.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '..');
const output = path.resolve(root, 'storefront-build');
const site = path.join(snapshot, 'site');
const cache = path.join(snapshot, '.asset-cache');
const offline = process.argv.includes('--offline');
const snapshotRows = new Map(manifest.files.map(row => [row.path, row]));

// Delete only this script's generated directory, never the retained dist or snapshot.
if (path.dirname(output) !== root || path.basename(output) !== 'storefront-build') {
  throw new Error('Invalid storefront build directory');
}
await fs.rm(output, {recursive: true, force: true});
await fs.mkdir(output, {recursive: true});

const groups = new Map();
for (const row of manifest.files) {
  if (serverOnlyFiles.has(row.path) || overlays.has(row.path) || row.path.includes('/api/')) continue;
  const rows = groups.get(row.sha256) || [];
  rows.push(row);
  groups.set(row.sha256, rows);
}
let completed = 0, written = 0, downloaded = 0;

async function readVerified(file, row) {
  let data;
  try { data = await fs.readFile(file); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  check(data, row);
  return data;
}

async function loadGroup(rows) {
  // Committed sources must exist; missing binaries may be restored from the pinned origin.
  const row = rows.find(item => item.storage === 'git') || rows[0];
  const local = await readVerified(safePath(site, row.path), row);
  if (local) return local;
  if (row.storage !== 'restore') throw new Error('Missing committed runtime source: ' + row.path);
  const cached = await readVerified(path.join(cache, row.sha256), row);
  if (cached) return cached;
  if (offline) throw new Error('Missing asset in offline build: ' + row.path);
  const url = new URL(row.path.split('/').map(encodeURIComponent).join('/'), manifest.assetBase + '/');
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {redirect: 'error', signal: AbortSignal.timeout(60000)});
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`Pinned asset returned HTTP ${response.status}: ${row.path}`);
      }
      const data = Buffer.from(await response.arrayBuffer());
      check(data, row);
      await fs.mkdir(cache, {recursive: true});
      await fs.writeFile(path.join(cache, row.sha256), data);
      downloaded++;
      return data;
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }
}

async function exportGroup(rows) {
  const data = await loadGroup(rows);
  for (const row of rows) {
    check(data, row);
    let contents = data;
    if (row.path === 'weekend/app.js') contents = storefrontApp(data.toString('utf8'));
    if (row.path === 'weekend/adapter.js') contents = storefrontAdapter(data.toString('utf8'));
    if (row.path === 'weekend/browser-stills.js') contents = storefrontBrowserStills(data.toString('utf8'));
    if (row.path === 'weekend/customer-photo-controller.mjs') contents = storefrontPhotoController(data.toString('utf8'));
    const target = safePath(output, row.path);
    await fs.mkdir(path.dirname(target), {recursive: true});
    await fs.writeFile(target, contents);
    written++;
  }
  completed++;
  if (completed % 250 === 0) console.log(`Exported ${completed}/${groups.size} unique resources (${downloaded} downloaded).`);
}

// Bound network and memory use; identical resources are loaded only once.
const queue = [...groups.values()];
await Promise.all(Array.from({length: 8}, async () => {
  while (queue.length) await exportGroup(queue.shift());
}));
for (const [relative, source] of overlays) {
  if (relative.startsWith('__')) continue;
  const target = safePath(output, relative);
  await fs.mkdir(path.dirname(target), {recursive: true});
  await fs.copyFile(safePath(directory, source), target);
  written++;
}
for (const [relative, row] of rendererRoutes) {
  const target=safePath(output,relative);
  await fs.mkdir(path.dirname(target),{recursive:true});
  let data;
  if (row.file) data=await fs.readFile(safePath(directory,row.file));
  else {
    const sourceRow=snapshotRows.get(row.snapshot);
    if (!sourceRow) throw new Error('Renderer resource is missing from the snapshot manifest: '+row.snapshot);
    // On a fresh checkout these binaries live in the verified download cache,
    // not necessarily in the source tree. Reuse the normal asset restoration.
    data=await loadGroup([sourceRow]);
  }
  await fs.writeFile(target,storefrontRenderer(relative,data));
  written++;
}
await fs.writeFile(path.join(output, 'index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/weekend/"><title>MME Direct</title></head><body><a href="/weekend/">Open the MME house-sign shop</a></body></html>\n');
for(const [relative,html]of productDocuments){const target=safePath(output,relative);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,html);written++;}
console.log(`Built ${written + 1} static files in storefront-build (${downloaded} pinned assets downloaded).`);
