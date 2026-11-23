import {geometryCall} from './browser-stills/renderer/geometry-client.mjs';
import {selectedFamilyBinding} from '/product-renderer/mobile-adaptive-v032/selected-family-scope.mjs';
import {createCanonicalPreparation} from './selected-canonical-connection.mjs';
export async function prepareSelectedFamilyCanonical(config,options){
 const binding=selectedFamilyBinding(config);if(!binding)throw Error('Exact selected binding unavailable');
 if(binding.remoteCanonical){
  const packet=await geometryCall('canonical',config,{priority:-5});if(!options.current())throw Error('Arch preparation cancelled');
  if(packet.geometry?.productVersionId!==binding.productVersionId||!packet.remoteModel||packet.geometry.geometryHash!==packet.remoteModel.geometryHash)throw Error('Remote Arch canonical/model identity mismatch');
  // Existing worker verifies request fields and canonical digest before returning.
  return {geometryHash:packet.geometry.geometryHash};
 }
 return createCanonicalPreparation([{...binding,face:config.face,back:config.back}],geometryCall)(config,options);
}
