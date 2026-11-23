import {renderLog} from '../render-log.mjs';
import {canonicalBrowserGeometry} from './canonical/core-bridge.js';
import {compilerHash} from './portal-manifest.mjs';
import {requestIdentity} from './contract.mjs';
self.onmessage=async({data})=>{try{if(data.request.productId==='arch-house')throw Error('ARCH_HOSTED_CANONICAL_PROVIDER_UNAVAILABLE');const requestHash=await requestIdentity(data.request);if(requestHash!==data.requestHash)throw Error("CANONICAL_REQUEST_MISMATCH");const capsule=await renderLog.span('photograph.canonical.compile-and-validate',()=>canonicalBrowserGeometry(data.request));if(!capsule.geometry?.geometryHash||!capsule.policyHash)throw Error('CANONICAL_VALIDATION_REQUIRED');self.postMessage({id:data.id,result:{capsule,validation:{valid:true,geometryHash:capsule.geometry.geometryHash,policyHash:capsule.policyHash,compilerHash,requestHash}}});}catch(e){self.postMessage({id:data.id,error:e.message});}};
