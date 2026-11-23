import {customerRangeAllowed} from './range-availability.mjs';
import {modernRouteAdmitted} from './modern-route-policy.mjs';
// Generated from the pinned browser-stills policy, without importing graphics.
// Regenerate when its authoritative policy changes; do not edit the rules here.
import {loadAndShareCatalogue} from '/product-renderer/mobile-adaptive-v032/shared-catalogue.mjs';
const base=new URL('./browser-stills/',import.meta.url);
const read=name=>fetch(new URL(name,base)).then(r=>{if(!r.ok)throw Error('Catalogue policy unavailable');return r.json()});
const [catalogue,masters,release]=await Promise.all([loadAndShareCatalogue(new URL('catalogue.json',base)),read('stills.json'),read('authority.json')]);
const authority=release.cacheVersion;
export function browserOffer(c){return customerRangeAllowed(c)&&c&&c.version===masters[0].configuration.version&&['portal','baseline-native'].includes(c.profile)&&c.scene==='buff-ashlar'&&catalogue.products.find(p=>p.id===c.productId)?.offers.find(o=>o.sizeId===c.sizeId&&o.face===c.face&&o.back===c.back&&o.mountings.includes(c.fixing))}
export function browserPreviewOnly(c){if(!customerRangeAllowed(c))return true;const p=catalogue.products.find(p=>p.id===c?.productId),o=browserOffer(c);if(modernRouteAdmitted(c,o))return false;return !!(p?.previewOnly||p?.checkoutAllowed===false||o?.previewOnly||o?.checkoutAllowed===false||['OFFSET','CONTOUR'].includes(p?.family||p?.defaultConfig?.family||c?.family))}
export function browserProduct(p,c){if(!customerRangeAllowed(p,c))return null;const b=catalogue.products.find(x=>x.id===p.id),sizes=b?.offers.filter(o=>o.face===c.face&&o.back===c.back&&o.mountings.includes(c.fixing)).map(o=>o.sizeId)||[];return sizes.length?{...p,sizes:p.sizes.filter(s=>sizes.includes(s.id))}:null}
export function applyBrowserOffers(p){const b=catalogue.products.find(x=>x.id===p.id);if(!b?.offers?.length)return p;const material=id=>{const m=catalogue.materials[id];if(!m)throw Error('Qualified material missing '+id);return {id,name:m.name,colour:m.baseColour,type:m.physicalType}};p.face=[...new Set(b.offers.map(o=>o.face))].map(material);p.back=[...new Set(b.offers.map(o=>o.back))].map(material);p.pairs=Object.fromEntries(p.face.map(m=>[m.id,[...new Set(b.offers.filter(o=>o.face===m.id).map(o=>o.back))]]));p.fixings=[...new Set(b.offers.flatMap(o=>o.mountings))];if(b.remoteGeometry){p.defaultConfig={...p.defaultConfig,sizeId:b.defaultConfig.sizeId,fixing:b.defaultConfig.fixing,family:b.defaultConfig.family};p.geometryReference=false;}p.previewOnly=browserPreviewOnly(p.defaultConfig);return p}
export function browserUsesPriorAuthority(version){return version!==authority&&(release.retainedAuthorities||[]).includes(version)}

export const browserPresentationAuthority=authority;
