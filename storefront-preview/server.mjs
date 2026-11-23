import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {storefrontApp,storefrontAdapter,storefrontBrowserStills,storefrontPhotoController,storefrontRenderer} from './integration.mjs';
import {overlays,previewCsp,rendererRoutes,productDocuments} from './routes.mjs';
const directory=path.dirname(fileURLToPath(import.meta.url));
const snapshot=path.resolve(directory,'../renderer-review');
const manifest=JSON.parse(await fs.readFile(path.join(snapshot,'snapshot-manifest.json'),'utf8'));
const allowed=new Set(manifest.files.map(row=>row.path));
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
  if(productDocuments.has(relative)){res.writeHead(200,{'content-type':relative.endsWith('.xml')?'application/xml; charset=utf-8':'text/html; charset=utf-8','cache-control':'no-cache','content-security-policy':previewCsp});return res.end(req.method==='HEAD'?undefined:productDocuments.get(relative));}
  const overlay=overlays.get(relative),renderer=rendererRoutes.get(relative);
  if(!overlay&&!renderer&&(!allowed.has(relative)||relative==='_worker.js')){res.writeHead(404);return res.end('Not a preview asset');}
  let data=await fs.readFile(renderer?(renderer.file?path.join(directory,renderer.file):path.join(snapshot,'site',renderer.snapshot)):overlay?path.join(directory,overlay):path.join(snapshot,'site',relative));
  if(relative==='weekend/app.js')data=storefrontApp(data.toString('utf8'));
  if(relative==='weekend/adapter.js')data=storefrontAdapter(data.toString('utf8'));
  if(relative==='weekend/browser-stills.js')data=storefrontBrowserStills(data.toString('utf8'));
  if(relative==='weekend/customer-photo-controller.mjs')data=storefrontPhotoController(data.toString('utf8'));
  if(renderer)data=storefrontRenderer(relative,data);
  res.writeHead(200,{'content-type':mime[path.extname(relative)]||'application/octet-stream','cache-control':'no-cache','x-content-type-options':'nosniff','content-security-policy':previewCsp});
  res.end(req.method==='HEAD'?undefined:data);
 }catch(error){console.error(error.message);res.writeHead(error.code==='ENOENT'?404:500);res.end('Preview resource unavailable');}
});
server.listen(Number(process.env.PORT||8835),'127.0.0.1',()=>console.log('MME storefront preview: http://127.0.0.1:'+server.address().port+'/weekend/'));
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
