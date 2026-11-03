// Byte transfer/hash verification only: no image decoding or rendering.
import fs from 'node:fs/promises';
import path from 'node:path';
import {root,manifest,safePath,check} from './manifest.mjs';
const args=process.argv.slice(2),fromIndex=args.indexOf('--from'),onlyIndex=args.indexOf('--only');
const from=fromIndex<0?null:path.resolve(args[fromIndex+1]),only=onlyIndex<0?null:args[onlyIndex+1];
const rows=manifest.files.filter(x=>x.storage==='restore'&&(!only||x.path===only));
if(!rows.length)throw Error('No matching restore assets');
const cache=path.join(root,'.asset-cache');await fs.mkdir(cache,{recursive:true});let downloaded=0,restored=0;
for(const row of rows){
 const destination=safePath(path.join(root,'site'),row.path);
 try{check(await fs.readFile(destination),row);continue;}catch(e){if(e.code!=='ENOENT')throw e;}
 let data;
 if(from)data=await fs.readFile(safePath(from,row.path));
 else{
  const cached=path.join(cache,row.sha256);
  try{data=await fs.readFile(cached);}catch(e){if(e.code!=='ENOENT')throw e;}
  if(!data){
   const url=new URL(row.path.split('/').map(encodeURIComponent).join('/'),manifest.assetBase+'/');
   const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(60000)});
   if(!response.ok)throw Error(`Asset unavailable (${response.status}): ${row.path}`);
   data=Buffer.from(await response.arrayBuffer());check(data,row);await fs.writeFile(cached,data,{flag:'wx'});downloaded+=data.length;
  }
 }
 check(data,row);await fs.mkdir(path.dirname(destination),{recursive:true});await fs.writeFile(destination,data,{flag:'wx'});restored++;
}
console.log(JSON.stringify({restored,downloadedBytes:downloaded,graphicsExecuted:false},null,2));
