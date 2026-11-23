import {canonicalBrowserGeometry as strictCanonical,approvedLayoutTestApi as api} from './core/core-bridge.js';
import {reviewableTestResult} from './review-only-policy.mjs';
export async function canonicalBrowserGeometry(c){
 try{return await strictCanonical(c);}catch(error){
  if(!error.message.startsWith('Existing motif cut geometry requires review;'))throw error;
  const p=api.product(c.productId);if(!p)throw error;
  const r=reviewableTestResult(await api.compile(p,{sizeId:c.sizeId,number:c.number,address:c.address,signMaterialId:c.face,detailMaterialId:c.back,mountingMethodId:c.fixing,contentMode:!c.number&&c.address?'HOUSE_NAME_ONLY':c.number&&!c.address?'NUMBER_ONLY':'NUMBER_AND_ADDRESS'}));
  if(!r.policy.suitable||!r.policy.reviewRequired)throw error;
  return {geometry:r.policy.geometry,constructionMode:r.constructionMode,configuration:r.configuration,artifactHash:r.artifact.artifactHash,policyHash:r.policy.policySha256,reviewRequired:true};
 }
}
