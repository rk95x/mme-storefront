import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const manifest=JSON.parse(await fs.readFile(path.join(root,'snapshot-manifest.json'),'utf8'));
export const digest=data=>createHash('sha256').update(data).digest('hex');
export function safePath(base,relative){
 if(typeof relative!=='string'||relative.includes('\\')||relative.split('/').some(x=>!x||x==='.'||x==='..')||path.isAbsolute(relative))throw Error('Invalid manifest path');
 const target=path.resolve(base,relative);if(!target.startsWith(path.resolve(base)+path.sep))throw Error('Path escape');return target;
}
export function check(data,row){if(data.length!==row.bytes||digest(data)!==row.sha256)throw Error('Length/hash mismatch: '+row.path);}
