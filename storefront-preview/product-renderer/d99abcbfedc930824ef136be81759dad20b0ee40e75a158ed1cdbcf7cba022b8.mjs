// The retained right-fixing correction is deliberately restricted to MG.
// A guarded no-op for another backing is not a missing hardware resource.
export function requireHardwareFinish(configuration,receipt){
 if(receipt?.applied===true)return receipt;
 if(configuration?.back&&configuration.back!=='MG'&&receipt?.applied===false&&receipt.reason==='Gold-only correction; silver hardware untouched')return receipt;
 throw Error('Hardware finish unavailable');
}
