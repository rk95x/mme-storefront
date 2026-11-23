// TEST customer preparation is independent of owner manufacturing approval.
// This accepts only an existing compiled geometry/artifact with retained motif
// review findings. No geometry, dimensions, text rules or motif rules are edited.
export function reviewableTestResult(result){
 const p=result?.policy,g=p?.geometry;
 if(p?.suitable)return result;
 if(!result?.artifact||!g?.geometryHash||g.houseNonTextValidation?.status!=='HOLD'||!g.houseTextValidation||!p.reason?.startsWith('Existing motif cut geometry requires review;'))return result;
 return {...result,policy:{...p,suitable:true,status:'REVIEW_REQUIRED',originalSuitability:{suitable:p.suitable,status:p.status,reason:p.reason},reviewRequired:true,manufacturingAuthorised:false}};
}
