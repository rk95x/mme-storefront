import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {storefrontApp,storefrontAdapter,storefrontBrowserStills,storefrontPhotoController} from './integration.mjs';
import {categoryMatches,designStepMarkup,detailsMarkup,productCard} from './shopfront.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const site=path.join(root,'renderer-review/site/weekend');
const catalogue=JSON.parse(await fs.readFile(path.join(site,'catalogue.json'),'utf8'));
const folder=await fs.mkdtemp(path.join(os.tmpdir(),'mme-storefront-check-'));
for(const [name,transform]of [['app.js',storefrontApp],['adapter.js',storefrontAdapter],['browser-stills.js',storefrontBrowserStills],['customer-photo-controller.mjs',storefrontPhotoController]]){
 const generated=transform(await fs.readFile(path.join(site,name),'utf8'));
 const target=path.join(folder,name+'.mjs');await fs.writeFile(target,generated);execFileSync(process.execPath,['--check',target]);
}
const bee=catalogue.products.find(p=>p.id==='botanical-bee');
const number=catalogue.products.find(p=>p.id==='number-only');
const name=catalogue.products.find(p=>p.id==='MONOLITH_VERTICAL_HOUSE_NAME_V1');
assert(categoryMatches(bee,'nature'));assert(!categoryMatches(bee,'names'));
assert(categoryMatches(number,'numbers'));assert(categoryMatches(name,'names'));
assert(!designStepMarkup(bee,{wordingType:'NUMBER_ONLY'}).includes('value="NUMBER_ONLY"'));
assert(designStepMarkup(bee,{wordingType:'NUMBER_ONLY'}).includes('value="NUMBER_AND_ADDRESS" checked'));
assert(detailsMarkup(name,{number:'',address:'Test <Home>',starterColourway:'sage-gold',selection:{wordingType:'HOUSE_NAME_ONLY'}}).includes('Test &lt;Home&gt;'));
assert(!productCard({...bee,name:'<img onerror=alert(1)>'},0).includes('<img onerror'));
assert(productCard(bee,0).includes('aria-label="View Botanical Bee product details"'));
assert(productCard(bee,0).includes('data-choose="botanical-bee"'),'Direct Make it yours action must remain available');
console.log('Storefront integration syntax, category filters, supported wording and escaping checks passed.');
await import('./check-product-content.mjs');
