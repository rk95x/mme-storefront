export const configurationFields=['productId','sizeId','face','back','fixing','number','address','scene','profile','version'];
export const configurationKey=c=>JSON.stringify(configurationFields.map(k=>[k,String(c?.[k]??'')]));
const hash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/i.test(s);

export function qualifiedPrimary(asset,styleHash){
  return !!asset && asset.presentation==='standalone-studio' && asset.styleHash===styleHash && hash(styleHash)
    && asset.qualification==='REMOTE_VERIFIED' && asset.remoteEvidence?.cleanupVerified===true
    && asset.remoteEvidence?.visualPassed===true && hash(asset.geometryHash) && hash(asset.materialHash)
    && hash(asset.cameraHash) && hash(asset.sha256) && typeof asset.url==='string'
    && asset.url.startsWith('/product-renderer/weekend/standalone/') && !asset.url.includes('..')
    && !/[?#\\]/.test(asset.url) && asset.configuration && asset.frame?.completeProduct===true
    && asset.frame?.completeHardware===true && asset.frame?.shadowPreserved===true
    && asset.frame?.wallResidue===false && asset.frame?.upscaled===false;
}

// Missing or unqualified assets never select an unrelated photo or a wall fallback.
export function primaryFor({assets,configuration,styleHash,example=false}){
  const key=configurationKey(configuration);
  return assets.find(a=>qualifiedPrimary(a,styleHash)&&configurationKey(a.configuration)===key&&(!example||a.generic===true))??null;
}

export function currentStandalonePreview(item,styleHash){
  const p=item?.browserPreview,r=item?.browserReceipt??item?.receipt;
  return item?.status==='READY' && typeof item.asset==='string' && !!p && !!r
    && p.presentation==='standalone-studio' && r.presentation==='standalone-studio'
    && p.styleHash===styleHash && r.styleHash===styleHash && hash(styleHash)
    && hash(p.geometryHash) && p.geometryHash===r.geometryHash
    && configurationKey(item.config)===configurationKey(p.configuration);
}

// Historical saved previews remain evidence for their saved record. They are not
// silently upgraded or reused as the new catalogue's primary presentation.
export function primaryDisplay({item,generic,styleHash}){
  if(currentStandalonePreview(item,styleHash))return {url:item.asset,matching:true,kind:'personalised'};
  if(qualifiedPrimary(generic,styleHash))return {url:generic.url,matching:false,kind:'labelled-example',legacySavedPreview:item?.recovered?item.asset:null};
  return {url:null,matching:false,kind:'unavailable',legacySavedPreview:item?.recovered?item.asset:null};
}

export function catalogueGate({assets,styleHash,products,startingFinishes}){
  const errors=[];
  if(products.length!==35||new Set(products.map(p=>p.id)).size!==35)errors.push('Expected 35 distinct catalogue designs');
  if(!startingFinishes.length)errors.push('Starting finishes cannot be empty');
  const seen=new Set();
  for(const a of assets){if(!qualifiedPrimary(a,styleHash))errors.push('Unqualified or inconsistent primary: '+(a.id||'unnamed'));const key=configurationKey(a.configuration);if(seen.has(key))errors.push('Duplicate primary scope: '+(a.id||'unnamed'));seen.add(key);}
  for(const p of products)for(const f of startingFinishes){
    if(!assets.some(a=>qualifiedPrimary(a,styleHash)&&a.generic&&a.configuration.productId===p.id&&a.configuration.face===f.face&&a.configuration.back===f.back&&p.sizes.some(s=>s.id===a.configuration.sizeId)))errors.push('Missing standalone starting image: '+p.id+'/'+f.face+'/'+f.back);
  }
  return {passed:errors.length===0,errors,designs:products.length,assets:assets.length,styleHash,wallFallbackAllowed:false};
}
