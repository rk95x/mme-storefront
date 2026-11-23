// Compare complete compiled candidates. A box fit alone is not a manufacturing pass.
export async function chooseAddressLayout(compile,fonts){
 const candidates=[];
 for(const layout of ['SINGLE_LINE','TWO_LINE']){
  try{
   const result=await compile(layout),g=result.policy?.geometry;
   if(result.policy?.selectedAddressLayout!==layout){candidates.push({layout,accepted:false,reason:'NO_SENSIBLE_APPROVED_WORD_SPLIT'});continue;}
   if(!result.policy?.suitable||!g||!result.artifact){candidates.push({layout,accepted:false,reason:result.policy?.reason||'COMPILE_FAILED'});continue;}
   const text=g.paths.filter(p=>p.text?.role==='ADDRESS');
   const capHeights=text.map(p=>{const font=[...fonts.values()].find(f=>f.assetSha256===p.text.fontAssetSha256)?.font;if(!font)throw Error('ADDRESS_COMPARISON_FONT_UNAVAILABLE');const b=font.getPath('H',0,0,1000,{kerning:false}).getBoundingBox();return p.text.nominalFontSizeUm*(b.y2-b.y1)/1000});
   if(!capHeights.length||capHeights.some(x=>!Number.isFinite(x)||x<=0))throw Error('ADDRESS_COMPARISON_SIZE_UNAVAILABLE');
   candidates.push({layout,accepted:true,capHeightUm:Math.min(...capHeights),lines:result.policy.selectedAddressLines,result});
  }catch(error){candidates.push({layout,accepted:false,reason:error.message})}
 }
 const passed=candidates.filter(c=>c.accepted).sort((a,b)=>b.capHeightUm-a.capHeightUm);
 if(!passed.length)throw Error('NO_MANUFACTURABLE_ADDRESS_LAYOUT: '+candidates.map(c=>c.layout+': '+c.reason).join('; '));
 const chosen=passed[0];return {...chosen.result,policy:{...chosen.result.policy,addressLayoutDecision:{authority:'OWNER-MAXIMUM-SAFE-ADDRESS-20261105',selected:chosen.layout,reason:passed.length===1?'ONLY_VALIDATED_LAYOUT':'MAXIMUM_VALIDATED_CAP_HEIGHT',alternatives:candidates.map(({result,...c})=>c)}}};
}
