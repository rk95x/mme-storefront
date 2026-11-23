// Reproduce the isolated, public viewer bundle from Jon's checked-out frontend.
// No outreach data, worker routes, attribution scripts or backend are imported.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const source = process.argv[2];
if (!source) throw Error('Pass the checked-out acceptance/journey-repair-source/frontend directory');
const sourceCommit='570dc23c94b5984a187b2685b8e3170be40d4ef8';
if(execFileSync('git',['-C',source,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==sourceCommit)throw Error('The frontend must be checked out at the pinned retailer source commit');
const destination = new URL('./product-renderer/',import.meta.url);
const snapshot = JSON.parse(await fs.readFile(new URL('../renderer-review/snapshot-manifest.json',import.meta.url),'utf8'));
const existing = new Map(snapshot.files.map(x=>[x.sha256,x.path]));
const namespace='/product-renderer';
const roots=['weekend','mobile-adaptive-v032','customer-gpu-v030-r2','approved-gold-review-v1','turbo-customer-6.3.0','testing'];
const routes={};
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
await fs.mkdir(destination,{recursive:true});
async function walk(directory) {
  for(const entry of await fs.readdir(path.join(source,directory),{withFileTypes:true})) {
    const relative=directory+'/'+entry.name;
    if(entry.isDirectory()) {
      if(directory.startsWith('testing'))continue;
      if(relative.startsWith('weekend/')&&!/^weekend\/(3d|core|browser-stills|compositor)(\/|$)/.test(relative))continue;
      await walk(relative);continue;
    }
    if(!/\.(m?js|html|css|json|wasm|png|webp|jpg|hdr|bin|gz|br|exr|ktx2?|woff2?|ttf|svg)$/.test(relative))continue;
    if(directory==='testing'&&!/\.(m?js)$/.test(relative))continue;
    if(directory==='weekend'&&!/\.(m?js|json)$/.test(relative))continue;
    if(directory==='weekend'&&/\/(app\.js|adapter\.js|bootstrap\.js|catalogue\.json|integration-source-manifest\.json|.*(?:attribution|interest|notification|consent|session|capture|checkout|save|share).*)$/.test(relative))continue;
    let bytes=await fs.readFile(path.join(source,relative));
    // Git for Windows may check text out with CRLF; deployed resource digests use LF.
    if(/\.(m?js|html|css|json)$/.test(relative))bytes=Buffer.from(bytes.toString('utf8').replaceAll('\r\n','\n'));
    // Only relocate URLs. Geometry, validation, material recipes and binaries stay intact.
    if(/\.(m?js|html|css)$/.test(relative)) {
      const text=bytes.toString('utf8').replace(/(["'`])\/(weekend|mobile-adaptive-v032|customer-gpu-v030-r2|approved-gold-review-v1|turbo-customer-6\.3\.0|testing)(?=\/)/g,'$1'+namespace+'/$2');
      bytes=Buffer.from(text);
    }
    const hash=digest(bytes),snapshotPath=existing.get(hash);
    if(snapshotPath)routes[namespace+'/'+relative]={snapshot:snapshotPath,sha256:hash};
    else {const file=hash+path.extname(relative),target=new URL(file,destination);let retained=false;try{retained=digest(await fs.readFile(target))===hash;}catch{}if(!retained)await fs.writeFile(target,bytes);routes[namespace+'/'+relative]={file:'product-renderer/'+file,sha256:hash};}
  }
}
for(const root of roots)await walk(root);
// The source repository omits large deployed HDR/LUT/texture assets. Reuse the
// existing verified binary snapshot; never substitute a different JS engine.
for(const row of snapshot.files){
  if(!roots.includes(row.path.split('/')[0])||!/^.*\.(gz|br|hdr|exr|bin|png|webp|jpg|woff2?|ttf|wasm)$/.test(row.path))continue;
  if(row.path.startsWith('testing/'))continue;
  if(row.path.startsWith('weekend/')&&!/^weekend\/(?:3d|core|browser-stills\/(?:renderer|mirror-recipes))\//.test(row.path))continue;
  const url=namespace+'/'+row.path;if(!routes[url])routes[url]={snapshot:row.path,sha256:row.sha256};
}
const browserSource=(await fs.readFile(path.join(source,'weekend/browser-stills.js'),'utf8')).replaceAll('\r\n','\n');
const start=browserSource.indexOf('export async function openBrowser3D('),end=browserSource.indexOf('export function cachedBrowserExample',start);
if(start<0||end<0)throw Error('Retailer viewer lifecycle source is missing');
const lifecycle=browserSource.slice(start,end).replace("import('./turbo-scope.mjs')","import('/product-renderer/weekend/turbo-scope.mjs')").replace("import('./browser-stills/renderer/geometry-client.mjs')","import('/product-renderer/weekend/browser-stills/renderer/geometry-client.mjs')");
await fs.writeFile(new URL('./renderer-lifecycle-source.mjs',import.meta.url),'// Viewer graphics admission and teardown from Jon’s pinned retailer integration.\nexport const rendererLifecycleSource = '+JSON.stringify(lifecycle)+';\n');
const manifest={sourceRepository:'MME-sales-Uk/isolated-phone-site',sourceBranch:'integration/retailer-launch-final-20261109',sourceCommit,namespace,routes};
await fs.writeFile(new URL('manifest.json',destination),JSON.stringify(manifest,null,2)+'\n');
console.log('Imported',Object.keys(routes).length,'viewer resources; identical files reuse the frozen snapshot.');
