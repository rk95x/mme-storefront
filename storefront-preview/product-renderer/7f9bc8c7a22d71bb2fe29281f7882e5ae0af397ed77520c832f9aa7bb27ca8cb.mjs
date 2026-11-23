// Geometry preparation only. This does not admit a family to a visual renderer.
// The existing worker owns canonical compilation, policy validation and hash validation.
export function createCanonicalPreparation(bindings, geometryCall) {
  return async function prepare(config, {current=()=>true}={}) {
    const requested={...config};
    const binding=bindings.find(b=>['productId','family','profile','version','scene','sizeId','fixing','face','back'].every(k=>b[k]===requested[k]));
    if(!binding)throw Error('Selection has no source-qualified canonical binding');
    if(typeof requested.number!=='string'||typeof requested.address!=='string'||requested.number.length>20||requested.address.length>100||/[<>\x00-\x1f]/.test(requested.number+requested.address))throw Error('Invalid selected wording');
    const cancelled=()=>{if(!current()){const e=Error('Selected canonical preparation cancelled');e.name='AbortError';throw e;}};
    cancelled();
    const capsule=await geometryCall('canonical',requested,{priority:-5});
    cancelled();
    const normalize=v=>/^(MONOLITH_|DATUM_)/.test(requested.productId)?v.toUpperCase():v;
    const expected={productVersionId:binding.productVersionId,sizeId:requested.sizeId,number:normalize(requested.number),address:normalize(requested.address),signMaterialId:requested.face,detailMaterialId:requested.back,mountingMethodId:requested.fixing};
    for(const [key,value] of Object.entries(expected))if(capsule?.configuration?.[key]!==value)throw Error('Selected canonical configuration mismatch: '+key);
    const geometry=capsule.geometry;
    if(!/^[a-f0-9]{64}$/i.test(geometry?.geometryHash||''))throw Error('Canonical geometry identity missing');
    if(geometry.productVersionId!==binding.productVersionId)throw Error('Canonical product version mismatch');
    for(const k of ['x','y','width','height'])if(geometry.artboardUm?.[k]!==binding.artboard[k])throw Error('Canonical family artboard mismatch');
    // Return the controller receipt after checking the full canonical packet, without
    // remeshing, rescaling, material substitution, graphics or a new geometry cache.
    return {geometryHash:geometry.geometryHash};
  };
}
