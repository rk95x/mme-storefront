import {allBindings,pairSets} from './selected-all-bindings.mjs';
import {MR_FIXINGS} from '/product-renderer/weekend/core/house-name-layout.mjs';
const keys=['productId','family','profile','version','scene','sizeId','fixing'];
export const selectedFamilyBinding=c=>c&&allBindings.find(b=>keys.every(k=>b[k]===c[k])&&c.face!==c.back&&pairSets[b.pairSet].includes(c.face+'/'+c.back));
export const supportsSelectedFamily=c=>!!selectedFamilyBinding(c);
export const supportsSelectedPresentation=supportsSelectedFamily;
export function assertSelectedPresentationModel(model,c,canonical=null){
 const b=selectedFamilyBinding(c);if(!b)throw Error('Outside isolated selected family scope');
 if(b.remoteCanonical){if(canonical?.geometry?.productVersionId!==b.productVersionId||canonical.geometry.geometryHash!==model.geometryHash)throw Error('Remote Arch canonical identity mismatch');}
 const artboard=b.remoteCanonical?canonical.geometry.artboardUm:b.artboard;
 for(const k of ['x','y','width','height'])if(model?.artboard?.[k]!==artboard[k])throw Error('Selected family artboard mismatch');
 const upper=v=>/^(MONOLITH_|DATUM_)/.test(c.productId)?v.toUpperCase():v;
 if(typeof c.number!=='string'||typeof c.address!=='string')throw Error('Invalid selected wording');
 const expected={productVersionId:b.productVersionId,sizeId:c.sizeId,number:upper(c.number),address:upper(c.address),signMaterialId:c.face,detailMaterialId:c.back,mountingMethodId:c.fixing};
 for(const [k,v] of Object.entries(expected))if(!(b.remoteCanonical&&k==='productVersionId')&&model.configuration?.[k]!==v)throw Error('Selected family configuration mismatch: '+k);
 if(!/^[A-F0-9]{64}$/.test(model.geometryHash||''))throw Error('Selected family geometry identity missing');
 if(model.components?.length!==2||model.components[0].name!=='Face'||model.components[1].name!=='Backing')throw Error('Selected family sheet identity mismatch');
 for(const p of model.components)if(p.z!==(b.remoteCanonical?canonical.remoteModel?.components?.find(x=>x.name===p.name)?.z:b.componentDepths[p.name]))throw Error('Selected family mounting depth mismatch');
 if(JSON.stringify(model.fixingCentres)!==JSON.stringify(b.remoteCanonical?canonical.geometry.fixingCentresUm:c.family==='MR'&&c.sizeId==='298'&&c.fixing==='STANDOFF'?MR_FIXINGS['298'].map(([x,y])=>({x,y})):b.fixingCentres))throw Error('Selected family fixing authority mismatch');
 if(!Array.isArray(model.validation)||model.validation.length!==2||model.validation.some(v=>!['Face','Backing'].includes(v.part)||v.degenerate!==0||v.badNormals!==0||v.invalidEdges!==0||!Number.isFinite(v.volumeRelativeError)||v.volumeRelativeError>1e-5))throw Error('Selected family mesh validation failed');
 return model;
}
