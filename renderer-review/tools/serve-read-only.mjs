// Manual review only. Never launched by npm test/verify. No proxy or backend mutations.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {root,manifest,safePath} from './manifest.mjs';
const allowed=new Set(manifest.files.map(x=>x.path));
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.otf':'font/otf'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end('Read-only review server');}
  if(url.pathname.includes('/api/')){res.writeHead(503,{'content-type':'application/json'});return res.end('{"error":"PRIVATE_BACKEND_NOT_CONFIGURED_IN_REVIEW_SERVER"}');}
  let relative=decodeURIComponent(url.pathname).replace(/^\//,'');if(!relative||relative.endsWith('/'))relative+='index.html';
  if(!allowed.has(relative)||relative==='_worker.js'){res.writeHead(404);return res.end('Not a static review asset');}
  const data=await fs.readFile(safePath(path.join(root,'site'),relative));
  res.writeHead(200,{'content-type':mime[path.extname(relative)]||'application/octet-stream','x-content-type-options':'nosniff','cache-control':'no-cache','content-security-policy':"default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob: data:; worker-src 'self' blob:; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'"});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){res.writeHead(e.code==='ENOENT'?404:400);res.end('Missing or invalid review resource; run restore-assets first.');}
}).listen(8835,'127.0.0.1',()=>console.log('Read-only snapshot: http://127.0.0.1:8835/weekend/ — no private APIs or automatic SAVED emulation.'));
