import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {catalogueProducts,productDocuments,canonicalOrigin} from './product-documents.mjs';
import {productCopy,productPath,descriptionMarkup,productSchema} from './product-copy.mjs';
import {sizeDimensions,fixingGuideMarkup} from './product-guides.mjs';
import {dispatchMessage,deliveryMessage} from './customer-info.mjs';
const titles=new Set(),metas=new Set(),descriptions=new Set(),paths=new Set();
assert.equal(catalogueProducts.length,35);
for(const p of catalogueProducts){
  const c=productCopy(p),path=productPath(p),html=productDocuments.get(path.slice(1)+'index.html');
  assert(html,'Missing static product document: '+p.id);
  assert(!titles.has(c.title),'Duplicate title: '+p.id);titles.add(c.title);
  assert(!metas.has(c.meta),'Duplicate meta description: '+p.id);metas.add(c.meta);
  assert(!descriptions.has(c.description),'Duplicate description: '+p.id);descriptions.add(c.description);
  assert(!paths.has(path),'Duplicate product URL');paths.add(path);
  assert.match(path,/^\/weekend\/products\/[a-z0-9-]+\/$/);
  assert(c.title.length<=80&&c.meta.length<=180,'Overlong title or meta description: '+p.id);
  assert.equal((html.match(/<h1>/g)||[]).length,1);
  assert.match(html,/name="robots" content="noindex,nofollow"/);
  assert(html.includes('/weekend/?product='+encodeURIComponent(p.id)),'CTA must select the exact product');
  assert(html.includes('id="size-guide"')&&html.includes('id="fixing-guide"'),'Each design must have both guides');
  assert(html.includes(dispatchMessage),'Dispatch promise must be consistent');
  assert(p.sizes.length<=4,'Add a matching guide selector when expanding the size catalogue');
  for(const size of p.sizes){const dimensions=sizeDimensions(size);assert(dimensions.width>0&&dimensions.height>0);assert(html.includes('data-guide-size="'+size.id+'"'));}
  const fixings=fixingGuideMarkup(p);for(const type of ['ADHESIVE','STANDOFF'])assert.equal(fixings.includes('data-guide-fixing="'+type+'"'),p.fixings.includes(type),'Fixing guide must reflect the design options');
  for(const script of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))for(const object of JSON.parse(script[1])){
    assert(['Product','BreadcrumbList'].includes(object['@type']));assert(!object.offers&&!object.aggregateRating&&!object.review,'Preview must not invent commerce or reviews');
  }
  const schema=productSchema(p,{origin:'https://example.com',image:'/weekend/example.png'});
  assert.equal(schema.url,'https://example.com'+path);assert.equal(schema.image[0],'https://example.com/weekend/example.png');
  if(p.modes.length===1&&p.modes[0]==='NUMBER_ONLY')assert.match(c.wording,/number-only/);
  if(p.modes.length===1&&p.modes[0]==='HOUSE_NAME_ONLY')assert.match(c.wording,/name-only/);
}
assert(!descriptionMarkup({...catalogueProducts[0],name:'<img onerror=alert(1)>'}).includes('<img'));
assert.equal(canonicalOrigin(''),'');
assert.match(deliveryMessage,/Delivery time starts after dispatch/);
assert.deepEqual(sizeDimensions({id:'nominal-300',label:'300 mm',widthMm:298,heightMm:212.857}),{width:298,height:212.857});
for(const invalid of ['http://example.com','https://example.com/path','https://user:password@example.com','https://example.com/?x=1'])assert.throws(()=>canonicalOrigin(invalid));
const canonicalCheck=execFileSync(process.execPath,['--input-type=module','-e',"import {productDocuments} from './storefront-preview/product-documents.mjs';const page=productDocuments.get('weekend/products/botanical-bee/index.html');if(!page.includes('rel=\"canonical\" href=\"https://example.com/weekend/products/botanical-bee/\"')||!page.includes('BreadcrumbList')||!productDocuments.has('weekend/product-sitemap.xml'))throw Error('Canonical or sitemap missing');console.log('Canonical configuration verified');"],{cwd:new URL('../',import.meta.url),env:{...process.env,SITE_ORIGIN:'https://example.com'},encoding:'utf8'});
console.log(`Verified ${catalogueProducts.length} unique product descriptions, static documents, exact-product links, preview indexing controls and honest schema. ${canonicalCheck.trim()}`);
