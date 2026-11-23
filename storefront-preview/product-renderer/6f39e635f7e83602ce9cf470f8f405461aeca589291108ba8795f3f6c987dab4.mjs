// Candidate qualification scope only. Not a declaration of visual approval.
export const mrDesigns = Object.freeze(['botanical-bee','tree-of-life','motif-cat','motif-dog','motif-horse','motif-rose','garden-bloom','top-bottom-flower-border','highland-hawk-number-street','loyal-companion-number-street','english-oak-number-street']);
const dimensions = Object.freeze({'210':[210000,150000],'298':[298000,212857]});
const version = 'BRADLEYS-PHOTO-CUSTOMER-20261006-DATUM-CANONICAL-02';
export function supportsSelectedMR(c) {
  return !!c && mrDesigns.includes(c.productId) && c.family === 'MR' && !!dimensions[c.sizeId]
    && ['ADHESIVE','STANDOFF'].includes(c.fixing) && c.scene === 'buff-ashlar'
    && ['portal','baseline-native'].includes(c.profile) && c.version === version
    && ['SG/MG','AN/MS','SG/MRG'].includes(c.face+'/'+c.back);
}
export function assertSelectedMRModel(model, c) {
  if (!supportsSelectedMR(c)) throw Error('Outside selected MR candidate scope');
  const [width,height] = dimensions[c.sizeId], a = model?.artboard;
  if (!a || a.width !== width || a.height !== height || a.x !== 0 || a.y !== 0)
    throw Error('Selected MR artboard differs from the retained camera family');
  const productVersionId = c.productId + (c.productId === 'english-oak-number-street' ? '.v2' : '.v1');
  const expected = {productVersionId,sizeId:c.sizeId,number:c.number,address:c.address,signMaterialId:c.face,detailMaterialId:c.back,mountingMethodId:c.fixing};
  for (const [key,value] of Object.entries(expected)) if (model.configuration?.[key] !== value)
    throw Error('Selected MR canonical configuration mismatch: '+key);
  if (!/^[A-F0-9]{64}$/.test(model.geometryHash || '')) throw Error('Selected MR geometry identity missing');
  if (model.components?.length !== 2 || model.components[0].name !== 'Face' || model.components[1].name !== 'Backing')
    throw Error('Selected MR sheet construction mismatch');
  if (!Array.isArray(model.validation) || model.validation.length !== 2 || model.validation.some(v =>
    !['Face','Backing'].includes(v.part) || v.degenerate !== 0 || v.badNormals !== 0 || v.invalidEdges !== 0 || !Number.isFinite(v.volumeRelativeError) || v.volumeRelativeError > 1e-5))
    throw Error('Selected MR mesh validation failed');
  // Existing compiler, thickness/material and mounted-axis checks remain authoritative.
  // No remeshing, scaling, material substitution or silent fallback here.
  return model;
}
