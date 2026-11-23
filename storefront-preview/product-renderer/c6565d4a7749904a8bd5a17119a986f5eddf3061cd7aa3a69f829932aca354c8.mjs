// Pure identity protocol; integrating renderer supplies actual compile/frame/capture results.
const fields=['productId','sizeId','fixing','number','address','family','scene','profile','version'];
const need=(v,c)=>{if(!v)throw Error(c);};
export function materialCommand({jobId,commandId,revision,geometryHash,current,next,plan}){
 need(typeof jobId==='string'&&jobId.length>0&&typeof commandId==='string'&&commandId.length>0&&Number.isSafeInteger(revision)&&revision>0,'COMMAND_IDENTITY_REQUIRED');need(/^[a-f0-9]{64}$/i.test(geometryHash),'CANONICAL_GEOMETRY_HASH_REQUIRED');
 for(const key of fields)need(current[key]===next[key],'MATERIAL_COMMAND_MUST_NOT_CHANGE_'+key);
 const approved=plan(next);need(approved.catalogueOfferRemainsValid,'EXACT_CATALOGUE_OFFER_REQUIRED');
 // Do not transport wording/address; same scene/job and geometry are already bound at entry.
 return {type:'material-pair',jobId,commandId,revision,geometryHash,productId:current.productId,sizeId:current.sizeId,fixing:current.fixing,face:next.face,back:next.back};
}
export function acceptMaterialAck(command,message,{origin,expectedOrigin,source,expectedSource,closed=false}){
 need(!closed&&origin===expectedOrigin&&source===expectedSource,'ACTIVE_SAME_ORIGIN_FRAME_REQUIRED');need(message?.type==='material-pair-applied','PAIR_ACK_REQUIRED');
 for(const key of ['jobId','commandId','revision','geometryHash','productId','sizeId','fixing','face','back'])need(message[key]===command[key],'STALE_OR_WRONG_MATERIAL_ACK');
 need(message.drawn===true&&message.geometryUnchanged===true&&message.cameraPreserved===true&&message.targetPreserved===true,'DRAWN_PAIR_PROOF_REQUIRED');
 need(message.roles?.face?.id===command.face&&message.roles?.face?.placement==='face'&&message.roles?.back?.id===command.back&&message.roles?.back?.placement==='back','ROLE_ACK_REQUIRED');
 return {face:command.face,back:command.back,materialRevision:command.revision};
}
