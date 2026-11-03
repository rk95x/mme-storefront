import {pixels,train,assemble} from '../compositor/runtime/transfer.js';
import {registeredManifest} from './registration.mjs';

export const STYLE=Object.freeze({
  version:'mme-standalone-neutral-v3-display-fit',
  shadowFramingToleranceCodes:1,
  referenceSha256:
    'd6f913366c4f3bdf97b41ded472dd08d351f0dfafc103cbabc8f3289778deef0',
  neutralSRGB:[201,195,184],
  targetWidth:.80,
  targetHeight:.85,
  shadowMargin:.03,
  shadowThreshold:1/1024,
  framing:'uniform camera film crop; no bitmap enlargement',
  composition:'linear product-over-neutral with RGB receiver visibility',
  reflectionEnvironment:'unchanged',
  materials:'locked',
  wallPrimary:false
});

const fail=(condition,message)=>{
  if(!condition)throw Error(message);
};
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):
  Array.isArray(v)?'['+v.map(stable).join(',')+']':
  '{'+Object.keys(v).sort().map(
    k=>JSON.stringify(k)+':'+stable(v[k])
  ).join(',')+'}';
const hex=b=>[...new Uint8Array(b)].map(
  v=>v.toString(16).padStart(2,'0')
).join('');
const hash=async b=>hex(await crypto.subtle.digest('SHA-256',b));
export const styleHash=()=>hash(
  new TextEncoder().encode(stable(STYLE))
);
const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
const srgb=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;
const LUT=Float64Array.from({length:256},(_,i)=>linear(i/255));
const clamp=x=>Math.max(0,Math.min(1,x));

export async function decodeLayers(layer){
  const r=layer.receipt;
  fail(r?.schema==='mme-standalone-layers-v1','Wrong layer receipt');

  const pb=await layer.product.arrayBuffer();
  let sb=await layer.shadow.arrayBuffer();

  if(r.shadow.transport){
    fail(r.shadow.transport.compression==='gzip','Unknown compression');
    fail(
      await hash(sb)===r.shadow.transport.sha256,
      'Compressed shadow SHA mismatch'
    );
    sb=await new Response(
      new Blob([sb]).stream().pipeThrough(new DecompressionStream('gzip'))
    ).arrayBuffer();
  }

  fail(await hash(pb)===r.product.sha256,'Product SHA mismatch');
  fail(await hash(sb)===r.shadow.sha256,'Shadow SHA mismatch');
  fail(
    r.product.alpha==='straight'&&r.product.colourSpace==='sRGB',
    'Wrong product encoding'
  );
  fail(
    r.shadow.encoding==='RGB float32 LE'&&
    r.shadow.origin==='top-left'&&
    r.shadow.colourSpace==='linear',
    'Wrong shadow encoding'
  );

  const product=await pixels(layer.product);
  fail(
    product.width===r.width&&product.height===r.height,
    'Layer dimensions differ'
  );
  fail(sb.byteLength===r.width*r.height*12,'Shadow byte length differs');

  const view=new DataView(sb);
  const shadow=new Float32Array(r.width*r.height*3);
  for(let i=0;i<shadow.length;i++){
    const v=view.getFloat32(i*4,true);
    fail(Number.isFinite(v)&&v>=-.0001&&v<=1.0001,'Invalid visibility');
    shadow[i]=v;
  }

  return{
    product,shadow,receipt:r,
    bytes:pb.byteLength+sb.byteLength
  };
}

function bounds(image,predicate){
  const{width:w,height:h}=image;
  let l=w,t=h,r=0,b=0,count=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(!predicate(y*w+x))continue;
    l=Math.min(l,x);
    t=Math.min(t,y);
    r=Math.max(r,x+1);
    b=Math.max(b,y+1);
    count++;
  }
  return count?{left:l,top:t,right:r,bottom:b,count}:null;
}

export function shadowDisplayDelta(shadow,i){
  let delta=0;
  for(let c=0;c<3;c++){
    const v=shadow[i*3+c];
    fail(
      Number.isFinite(v)&&v>=-.0001&&v<=1.0001,
      'Invalid visibility'
    );
    const value=Math.round(
      255*srgb(LUT[STYLE.neutralSRGB[c]]*clamp(v))
    );
    delta=Math.max(
      delta,Math.abs(STYLE.neutralSRGB[c]-value)
    );
  }
  return delta;
}

export function planFraming(product,shadow){
  const w=product.width,h=product.height,a=product.data;
  fail(shadow.length===w*h*3,'Shadow dimensions differ');
  fail(STYLE.shadowFramingToleranceCodes===1,'Unknown display criterion');

  const p=bounds(product,i=>a[i*4+3]>0);
  fail(p,'Empty product');

  const raw=bounds(product,i=>
    a[i*4+3]<255&&
    1-Math.min(
      shadow[i*3],shadow[i*3+1],shadow[i*3+2]
    )>STYLE.shadowThreshold
  );
  const s=bounds(product,i=>
    a[i*4+3]<255&&
    shadowDisplayDelta(shadow,i)>STYLE.shadowFramingToleranceCodes
  );

  const clipped=b=>!!b&&(
    b.left===0||b.top===0||b.right===w||b.bottom===h
  );
  const required={
    left:Math.min(p.left,s?.left??p.left),
    top:Math.min(p.top,s?.top??p.top),
    right:Math.max(p.right,s?.right??p.right),
    bottom:Math.max(p.bottom,s?.bottom??p.bottom)
  };

  const aspect=w/h,margin=STYLE.shadowMargin;
  const preferredWidth=Math.max(
    (p.right-p.left)/STYLE.targetWidth,
    (p.bottom-p.top)*aspect/STYLE.targetHeight
  );
  const cw=Math.max(
    preferredWidth,
    (required.right-required.left)/(1-2*margin),
    (required.bottom-required.top)*aspect/(1-2*margin)
  );
  const ch=cw/aspect;

  const fit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const cx=fit(
    (p.left+p.right)/2,
    required.right-(.5-margin)*cw,
    required.left+(.5-margin)*cw
  );
  const cy=fit(
    (p.top+p.bottom)/2,
    required.bottom-(.5-margin)*ch,
    required.top+(.5-margin)*ch
  );

  const sourceClipped=clipped(p),shadowClipped=clipped(s);
  return{
    referenceWidth:w,
    referenceHeight:h,
    crop:[cx-cw/2,cy-ch/2,cw,ch],
    productBounds:p,
    shadowBounds:s,
    rawShadowBounds:raw,
    requiredBounds:required,
    cameraFilmScale:w/cw,
    bitmapUpscaleAllowed:false,
    sourceClipped,
    shadowAtSourceEdge:shadowClipped,
    rawShadowAtSourceEdge:clipped(raw),
    predictedProductWidthFraction:(p.right-p.left)/cw,
    predictedProductHeightFraction:(p.bottom-p.top)/ch,
    backoffForDisplayedShadow:cw>preferredWidth+1e-7,
    shadowPolicy:
      'Retain RGB receiver data; fit displayed shadow differences >=2 code values with 3% margin',
    readyForCameraRecapture:!sourceClipped&&!shadowClipped,
    requiredAction:sourceClipped||shadowClipped?
      'WIDER_UNCROPPED_REMOTE_PROBE_REQUIRED':
      'APPLY_CROP_AND_RECAPTURE_SOURCE_AND_HOLDOUT'
  };
}

export function inspectStandaloneBorder(product,shadow,band=2){
  const{width:w,height:h,data:a}=product;
  fail(shadow.length===w*h*3,'Shadow dimensions differ');
  fail(
    Number.isInteger(band)&&band>0&&2*band<Math.min(w,h),
    'Invalid border band'
  );

  let productPixels=0;
  let significantShadowPixels=0;
  let maxShadowDeltaCodes=0;

  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(x>=band&&x<w-band&&y>=band&&y<h-band)continue;
    const i=y*w+x;
    if(a[i*4+3]>0)productPixels++;
    if(a[i*4+3]<255){
      const d=shadowDisplayDelta(shadow,i);
      maxShadowDeltaCodes=Math.max(maxShadowDeltaCodes,d);
      if(d>STYLE.shadowFramingToleranceCodes)
        significantShadowPixels++;
    }
  }

  return{
    band,
    productPixels,
    significantShadowPixels,
    maxShadowDeltaCodes,
    passesPixelCriterion:
      productPixels===0&&significantShadowPixels===0,
    visualInspectionStillRequired:true,
    shadowDataAltered:false
  };
}


export function composeNeutral(product,shadow){
  const{width:w,height:h,data:p}=product;
  fail(shadow.length===w*h*3,'Visibility dimensions differ');

  const data=new Uint8ClampedArray(w*h*4);
  const bg=STYLE.neutralSRGB.map(v=>LUT[v]);
  for(let i=0;i<w*h;i++){
    const alpha=p[i*4+3]/255;
    for(let c=0;c<3;c++){
      const v=shadow[i*3+c];
      fail(
        Number.isFinite(v)&&v>=-.0001&&v<=1.0001,
        'Invalid visibility'
      );
      const value=
        LUT[p[i*4+c]]*alpha+bg[c]*clamp(v)*(1-alpha);
      data[i*4+c]=Math.round(255*srgb(clamp(value)));
    }
    data[i*4+3]=255;
  }
  return new ImageData(data,w,h);
}

function sameCamera(a,b){
  fail(stable(a.camera)===stable(b.camera),'Source/reference camera differs');
}
function validateScope(source,reference){
  for(const k of ['productId','sizeId','face','back','fixing'])
    fail(
      source.configuration[k]===reference.configuration[k],
      'Scope differs: '+k
    );
  sameCamera(source,reference);
}

export async function prepareStandalonePackage(extracted,sceneHash,framing,materialAuthority){
  fail(extracted.standalone,'Separated source layers missing');

  const source=await decodeLayers(extracted.standalone.reference);
  const base=await decodeLayers(extracted.standalone.base);
  const backing=await decodeLayers(extracted.standalone.backing);

  validateScope(source.receipt,base.receipt);
  validateScope(source.receipt,backing.receipt);
  fail(
    source.receipt.geometryHash===extracted.canonical.geometryHash,
    'Source geometry differs'
  );

  const m=registeredManifest(
    extracted.canonical,extracted.registration,sceneHash
  );
  fail(
    m.width===source.product.width&&m.height===source.product.height,
    'Registration differs'
  );

  m.configuration=extracted.receipt.configuration;
  fail(materialAuthority?.finishLockSha256&&materialAuthority?.mode,'Locked material authority required');
  const cameraHash=await hash(new TextEncoder().encode(stable(source.receipt.camera)));
  const materialHash=await hash(new TextEncoder().encode(stable(materialAuthority)));
  const identity={parentWallSceneHash:sceneHash,styleHash:await styleHash(),cameraHash,materialHash,width:m.width,height:m.height,sourceGeometryHash:extracted.canonical.geometryHash,scope:Object.fromEntries(['productId','sizeId','face','back','fixing'].map(k=>[k,source.receipt.configuration[k]]))};
  m.parentScenePresentationHash=sceneHash;
  m.scenePresentationHash=await hash(new TextEncoder().encode(stable(identity)));
  const border=inspectStandaloneBorder(source.product,source.shadow);fail(border.passesPixelCriterion,'Final source product or visible shadow clips border');
  m.presentation={style:STYLE,styleHash:await styleHash(),framing,cameraHash,materialHash,identity,standalonePresentationHash:m.scenePresentationHash,border};

  // Train only from this package's source, never the independent holdout.
  const lut={
    direct:train(extracted.canonical,m,source.product,1),
    reflected:train(extracted.canonical,m,source.product,3)
  };

  return{
    manifest:m,
    lut,
    sourceGeometryHash:extracted.canonical.geometryHash,
    sourceLayerReceipts:{
      reference:source.receipt,
      base:base.receipt,
      backing:backing.receipt
    },
    qualification:'AWAITING_INDEPENDENT_REMOTE_COMPARISON'
  };
}

function difference(a,b,mask){
  fail(
    a.width===b.width&&a.height===b.height,
    'Comparison size differs'
  );
  let sum=0,sq=0,max=0,n=0,alphaMax=0;
  const d=new Uint8ClampedArray(a.data.length);

  for(let i=0;i<a.width*a.height;i++){
    alphaMax=Math.max(
      alphaMax,Math.abs(a.data[i*4+3]-b.data[i*4+3])
    );
    for(let c=0;c<3;c++){
      const v=Math.abs(a.data[i*4+c]-b.data[i*4+c]);
      d[i*4+c]=Math.min(255,v*4);
      if(!mask||mask(i)){
        sum+=v;sq+=v*v;max=Math.max(max,v);n++;
      }
    }
    d[i*4+3]=255;
  }

  return{
    metrics:{
      MAE:n?sum/n:0,
      RMSE:n?Math.sqrt(sq/n):0,
      max,alphaMax,samples:n
    },
    image:new ImageData(d,a.width,a.height)
  };
}

export async function encodePNG(image){
  const c=new OffscreenCanvas(image.width,image.height);
  c.getContext('2d',{colorSpace:'srgb'}).putImageData(image,0,0);
  return c.convertToBlob({type:'image/png'});
}

async function thumbnail(image,width=384){
  fail(width<=image.width,'Thumbnail enlargement forbidden');
  const src=new OffscreenCanvas(image.width,image.height);
  src.getContext('2d',{colorSpace:'srgb'}).putImageData(image,0,0);

  const c=new OffscreenCanvas(
    width,Math.round(width*image.height/image.width)
  );
  const ctx=c.getContext('2d',{colorSpace:'srgb'});
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(src,0,0,c.width,c.height);
  return c.convertToBlob({type:'image/webp',quality:.92});
}

async function closeup(image,b){
  const c=new OffscreenCanvas(b.right-b.left,b.bottom-b.top);
  c.getContext('2d',{colorSpace:'srgb'}).putImageData(
    image,-b.left,-b.top
  );
  return c.convertToBlob({type:'image/png'});
}

export async function compareStandalone(
  g,pack,sourceLayers,independent,expectedRequest
){
  const start=performance.now();
  const base=await decodeLayers(sourceLayers.base);
  const backing=await decodeLayers(sourceLayers.backing);
  const full=await decodeLayers(independent);
  const border=inspectStandaloneBorder(full.product,full.shadow);fail(border.passesPixelCriterion,'Independent product or visible shadow clips border');

  validateScope(base.receipt,backing.receipt);
  validateScope(base.receipt,full.receipt);
  fail(
    stable(pack.sourceLayerReceipts.base)===stable(base.receipt),
    'Package base receipt differs'
  );
  fail(
    full.receipt.geometryHash===g.geometryHash,
    'Independent geometry differs'
  );

  for(const k of [
    'productId','sizeId','number','address','face','back','fixing'
  ])fail(
    full.receipt.configuration[k]===expectedRequest[k],
    'Independent request differs: '+k
  );

  fail(
    pack.manifest.presentation.styleHash===await styleHash(),
    'Presentation style differs'
  );

  const env={
    m:pack.manifest,
    a:{base:base.product,backing:backing.product},
    bytes:base.bytes+backing.bytes,
    hits:0
  };
  const composed=assemble(g,env,pack.lut);
  const warm=assemble(g,env,pack.lut);
  const main=composeNeutral(composed.image,base.shadow);
  const reference=composeNeutral(full.product,full.shadow);

  const signMask=i=>
    composed.image.data[i*4+3]>0||full.product.data[i*4+3]>0;
  const photographic=difference(main,reference);
  const productDifference=difference(
    composed.image,full.product,signMask
  );

  let shadowSum=0;
  for(let i=0;i<base.shadow.length;i++)
    shadowSum+=Math.abs(base.shadow[i]-full.shadow[i]);

  const b=bounds(full.product,signMask);
  fail(b,'Empty independent product');

  const results={
    composite:await encodePNG(main),
    reference:await encodePNG(reference),
    transparentComposite:await encodePNG(composed.image),
    difference:await encodePNG(photographic.image),
    compositeCloseup:await closeup(main,b),
    referenceCloseup:await closeup(reference,b),
    thumbnail:await thumbnail(main),
    stats:{
      ...composed.stats,
      cachedAssemblyMs:warm.stats.assemblyMs,
      totalMs:performance.now()-start,
      styleHash:await styleHash(),
      standalonePresentationHash:pack.manifest.scenePresentationHash,
      border,
      fullImageDifference:photographic.metrics,
      productDifference:productDifference.metrics,
      meanLinearShadowDifference:shadowSum/base.shadow.length,
      sourceShadowReused:true,
      wholeAddressPhotosUsed:0,
      comparison:'Independent complete approved browser render; NOT Cycles',
      device:'Remote Cloudflare browser; NOT Samsung',
      photographicParity:'UNQUALIFIED',
      ownerVisualApproval:false,
      warning:
        'Cut-wall and changed-wording shadow differences remain diagnostic evidence.'
    }
  };

  results.hashes={};
  for(const[k,v]of Object.entries(results)){
    if(!(v instanceof Blob))continue;
    results.hashes[k]={
      sha256:await hash(await v.arrayBuffer()),
      bytes:v.size,
      type:v.type
    };
  }
  return results;
}

export async function compressLayers(layer){
  if(layer.receipt.shadow.transport)return layer;

  const bytes=await layer.shadow.arrayBuffer();
  fail(
    await hash(bytes)===layer.receipt.shadow.sha256,
    'Raw shadow SHA mismatch'
  );
  const compressed=await new Response(
    layer.shadow.stream().pipeThrough(new CompressionStream('gzip'))
  ).blob();

  const receipt=structuredClone(layer.receipt);
  receipt.shadow.transport={
    compression:'gzip',
    sha256:await hash(await compressed.arrayBuffer()),
    bytes:compressed.size
  };
  return{product:layer.product,shadow:compressed,receipt};
}

export async function compressExtracted(extracted){
  for(const role of ['reference','base','backing'])
    extracted.standalone[role]=await compressLayers(
      extracted.standalone[role]
    );
  return extracted;
}
