import fs from 'node:fs/promises';
import path from 'node:path';
import {root,manifest,safePath,check} from './manifest.mjs';
const args=process.argv.slice(2),at=args.indexOf('--source'),base=at<0?path.join(root,'site'):path.resolve(args[at+1]);
const requireAssets=args.includes('--all')||at>=0;let checked=0,missingAssets=0;
for(const row of manifest.files){
 const file=safePath(base,row.path);let data;
 try{data=await fs.readFile(file);}catch(e){if(e.code==='ENOENT'&&row.storage==='restore'&&!requireAssets){missingAssets++;continue;}throw e;}
 check(data,row);checked++;
}
console.log(JSON.stringify({checked,missingAssets,complete:missingAssets===0,sourceOnly:!requireAssets},null,2));
