// Accepted-method routing only. No font, geometry generation or commerce logic.
import {trustedData as trusted} from './trusted-data.mjs';
import {digest} from './compositor.js';
const sorted=v=>Array.isArray(v)?v.map(sorted):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sorted(v[k])])):v;
export const stable=v=>JSON.stringify(sorted(v));
export const requestIdentity=request=>digest(new TextEncoder().encode(stable(request)));
const fallback=reason=>({route:'FULL_RENDER_REQUIRED',reason,autoSubmit:false,compositorSuccess:false});
export function selectRoute({request,requestHash,capsule,validation,scenePresentationHash},authority=trusted){const trusted=authority;
 const product=trusted.inventory.products.find(p=>p.id===request?.productId);
 if(!product)return {route:'UNAVAILABLE',reason:'UNKNOWN_CATALOGUE_PRODUCT',compositorSuccess:false};
 if(!product.sizes.some(s=>s.id===request.sizeId))return {route:'REJECT',reason:'UNKNOWN_SIZE',compositorSuccess:false};
 if(!requestHash||validation?.requestHash!==requestHash)return {route:'REJECT',reason:'CANONICAL_REQUEST_BINDING_REQUIRED',compositorSuccess:false};
 const g=capsule?.geometry,c=capsule?.configuration;
 if(!validation?.valid||!g||!c||!g.geometryHash||validation.geometryHash!==g.geometryHash||!capsule.policyHash||validation.policyHash!==capsule.policyHash)return {route:'REJECT',reason:'CANONICAL_VALIDATION_REQUIRED',compositorSuccess:false};
 if(c.signMaterialId===c.detailMaterialId)return {route:'REJECT',reason:'IDENTICAL_FRONT_BACK_NOT_ALLOWED',compositorSuccess:false};
 if(g.coordinateUnit!=='MICROMETRE'||!Array.isArray(g.paths)||!g.paths.length)return {route:'REJECT',reason:'CANONICAL_GEOMETRY_REQUIRED',compositorSuccess:false};
 if(c.sizeId!==request.sizeId||g.sizeId!==request.sizeId||c.signMaterialId!==request.face||c.detailMaterialId!==request.back||c.mountingMethodId!==request.fixing)return {route:'REJECT',reason:'CANONICAL_SELECTION_MISMATCH',compositorSuccess:false};
 if(c.productVersionId&&c.productVersionId!==g.productVersionId)return {route:'REJECT',reason:'CANONICAL_PRODUCT_MISMATCH',compositorSuccess:false};
 if(scenePresentationHash!==trusted.approval.scenePresentationHash)return fallback('SCENE_PRESENTATION_MISMATCH');
 if(trusted.approval.status!=='OWNER_APPROVED_FOR_CATALOGUE_TEST')return fallback('METHOD_APPROVAL_MISSING');
 const matches=trusted.packages.filter(p=>{const s=p.scope;return p.qualification==='TECHNICALLY_QUALIFIED_UNDER_ACCEPTED_METHOD'&&p.methodApprovalId===trusted.approval.id&&s.productId===request.productId&&s.productVersionId===g.productVersionId&&s.sizeId===c.sizeId&&s.face===c.signMaterialId&&s.back===c.detailMaterialId&&s.mounting===c.mountingMethodId&&s.policyHash===capsule.policyHash&&s.compilerVersion===g.compilerVersion&&s.compilerHash===validation.compilerHash&&s.scenePresentationHash===scenePresentationHash;});
 if(matches.length!==1)return fallback(matches.length?'AMBIGUOUS_CALIBRATION':'NO_EXACT_QUALIFIED_PACKAGE');
 const p=matches[0];
 if(request.resolutionTier&&request.resolutionTier!==p.scope.resolutionTier)return fallback('NO_EXACT_RESOLUTION_TIER');
 if(capsule.constructionMode!=='CUT_THROUGH')return fallback('CONSTRUCTION_MISMATCH');
 if(stable(g.artboardUm)!==stable(p.geometryScope.artboardUm))return fallback('PHYSICAL_SIZE_MISMATCH');
 if(g.mountingMethodId&&g.mountingMethodId!==p.scope.mounting)return fallback('MOUNTING_MISMATCH');
 if(!g.mountingMethodId&&(!p.ownerSourceSha256||g.ownerSourceSha256!==p.ownerSourceSha256))return fallback('MOUNTING_AUTHORITY_MISSING');
 return {route:'COMPOSITE',packageId:p.id,methodApprovalId:trusted.approval.id,commercialPermissionUnchanged:true,compositorSuccess:false};
}
export async function resultCacheKey({request,capsule,packageId}){
 const p=trusted.packages.find(p=>p.id===packageId);if(!p)throw Error('Unknown qualified package');
 return digest(new TextEncoder().encode(stable({request,canonicalConfiguration:capsule.configuration,geometryHash:capsule.geometry.geometryHash,scope:p.scope,assetManifestHash:p.payload.sha256,rendererVersion:trusted.version,compositorSha256:trusted.approval.compositorSha256,methodApprovalSha256:trusted.approvalSha256})));
}
export function packageFor(id){return trusted.packages.find(p=>p.id===id);}
export const methodIdentity=Object.freeze({id:trusted.approval.id,sha256:trusted.approvalSha256,compositorSha256:trusted.approval.compositorSha256});
