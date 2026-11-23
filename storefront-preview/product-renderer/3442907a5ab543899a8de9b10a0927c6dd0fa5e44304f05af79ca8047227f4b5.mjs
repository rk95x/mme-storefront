// Match the retained custom compilers; ordinary motif wording preserves case.
export const canonicalValue=(config,key,value)=>['number','address'].includes(key)&&/^(MONOLITH_|DATUM_)/.test(config.productId)?value.toUpperCase():value;
export const sameCanonicalWording=(geometry,config)=>geometry.productId===config.productId&&geometry.number===canonicalValue(config,'number',config.number)&&geometry.address===canonicalValue(config,'address',config.address);
