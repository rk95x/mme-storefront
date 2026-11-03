import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {storefrontApp,storefrontAdapter} from './integration.mjs';
import {listingImages} from './listing-assets.mjs';
import {darkListingImages} from './contrast-assets.mjs';
const directory=path.dirname(fileURLToPath(import.meta.url));
const snapshot=path.resolve(directory,'../renderer-review');
const manifest=JSON.parse(await fs.readFile(path.join(snapshot,'snapshot-manifest.json'),'utf8'));
const allowed=new Set(manifest.files.map(row=>row.path));
const overlays=new Map([['weekend/shopfront.mjs','shopfront.mjs'],['weekend/shopfront.css','shopfront.css'],['weekend/index.html','index.html'],['weekend/bootstrap.js','bootstrap.mjs'],['__responsive-check.html','responsive-check.html']]);
overlays.set('weekend/hero-cream-v1.png','assets/hero-cream-v1.png');
overlays.set('weekend/spark-hero.mjs','spark-hero.mjs');
overlays.set('weekend/spark-hero.css','spark-hero.css');
for(const name of ['tree','bee','number'])overlays.set('weekend/hero-'+name+'-cutout-v1.png','assets/hero-'+name+'-cutout-v1.png');
overlays.set('weekend/retail-home.mjs','retail-home.mjs');
overlays.set('weekend/retail-theme.css','retail-theme.css');
overlays.set('weekend/cozy-theme.css','cozy-theme.css');
overlays.set('weekend/listing-assets.mjs','listing-assets.mjs');
overlays.set('weekend/contrast-assets.mjs','contrast-assets.mjs');
overlays.set('weekend/swatch-assets.mjs','swatch-assets.mjs');
overlays.set('__swatch-review.html','swatch-review.html');
overlays.set('__listing-check.html','listing-check.html');
for(const url of [...Object.values(listingImages),...Object.values(darkListingImages)]) {
 if(url.startsWith('/weekend/listing/')) overlays.set(url.slice(1),'assets/listing/'+path.basename(url));
}
overlays.set('weekend/fonts/nunito-sans-latin.woff2','assets/fonts/nunito-sans-latin.woff2');
for(const name of ['cottage','stone','modern'])overlays.set('weekend/lifestyle-'+name+'-v1.png','assets/lifestyle-'+name+'-v1.png');
for(const name of ['cottage','stone','modern'])overlays.set('weekend/lifestyle-'+name+'-wide-v2.png','assets/lifestyle-'+name+'-wide-v2.png');
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.otf':'font/otf','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end('Local read-only preview');}
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname.includes('/api/')){res.writeHead(503,{'content-type':'application/json'});return res.end('{"error":"PRIVATE_BACKEND_NOT_CONFIGURED_IN_REVIEW_SERVER"}');}
  if(url.pathname==='/'){res.writeHead(302,{location:'/weekend/'});return res.end();}
  let relative=decodeURIComponent(url.pathname).replace(/^\//,'');
  if(relative.endsWith('/'))relative+='index.html';
  if(relative.includes('\\')||relative.split('/').some(segment=>!segment||segment==='.'||segment==='..')){res.writeHead(400);return res.end('Invalid path');}
  const overlay=overlays.get(relative);
  if(!overlay&&(!allowed.has(relative)||relative==='_worker.js')){res.writeHead(404);return res.end('Not a preview asset');}
  let data=await fs.readFile(overlay?path.join(directory,overlay):path.join(snapshot,'site',relative));
  if(relative==='weekend/app.js')data=storefrontApp(data.toString('utf8'));
  if(relative==='weekend/adapter.js')data=storefrontAdapter(data.toString('utf8'));
  res.writeHead(200,{'content-type':mime[path.extname(relative)]||'application/octet-stream','cache-control':'no-cache','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob: data:; worker-src 'self' blob:; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'"});
  res.end(req.method==='HEAD'?undefined:data);
 }catch(error){console.error(error.message);res.writeHead(error.code==='ENOENT'?404:500);res.end('Preview resource unavailable');}
});
server.listen(Number(process.env.PORT||8835),'127.0.0.1',()=>console.log('MME storefront preview: http://127.0.0.1:'+server.address().port+'/weekend/'));
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
