import {
  STYLE, styleHash, decodeLayers, composeNeutral, encodePNG
} from './neutral-compositor.mjs';
import {pixels} from '../compositor/runtime/transfer.js';

const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
const srgb=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;
const lut=Float64Array.from({length:256},(_,i)=>linear(i/255));
const clamp=x=>Math.max(0,Math.min(1,x));
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):
  Array.isArray(v)?'['+v.map(stable).join(',')+']':
  '{'+Object.keys(v).sort().map(
    k=>JSON.stringify(k)+':'+stable(v[k])
  ).join(',')+'}';
const sha=async b=>[...new Uint8Array(
  await crypto.subtle.digest('SHA-256',b)
)].map(x=>x.toString(16).padStart(2,'0')).join('');
const jsonHash=v=>sha(new TextEncoder().encode(stable(v)));
const same=(a,b)=>stable(a)===stable(b);
const imageOK=p=>check(
  Number.isInteger(p.width)&&p.width>0&&
  Number.isInteger(p.height)&&p.height>0&&
  p.data instanceof Uint8ClampedArray&&
  p.data.length===p.width*p.height*4,
  'Invalid RGBA8 image'
);

export function composeDeliveryNeutral(product,background){
  imageOK(product);
  imageOK(background);
  check(
    product.width===background.width&&
    product.height===background.height,
    'Dimensions differ'
  );
  const out=new Uint8ClampedArray(product.data.length);
  for(let i=0;i<out.length;i+=4){
    check(background.data[i+3]===255,'Background must be opaque');
    const a=product.data[i+3]/255;
    for(let c=0;c<3;c++){
      out[i+c]=Math.round(255*srgb(clamp(
        lut[product.data[i+c]]*a+
        lut[background.data[i+c]]*(1-a)
      )));
    }
    out[i+3]=255;
  }
  return new ImageData(out,product.width,product.height);
}

function delta(a,b){
  imageOK(a);
  imageOK(b);
  check(
    a.width===b.width&&a.height===b.height,
    'Comparison dimensions differ'
  );
  let max=0,sum=0,square=0,overOne=0,n=0,alphaMax=0;
  for(let i=0;i<a.data.length;i+=4){
    alphaMax=Math.max(
      alphaMax,Math.abs(a.data[i+3]-b.data[i+3])
    );
    for(let c=0;c<3;c++){
      const d=Math.abs(a.data[i+c]-b.data[i+c]);
      max=Math.max(max,d);
      sum+=d;
      square+=d*d;
      overOne+=+(d>1);
      n++;
    }
  }
  return {
    max,MAE:sum/n,RMSE:Math.sqrt(square/n),
    channelsOverOne:overOne,alphaMax,samples:n
  };
}

// Run remotely. No scene preparation or fresh capture.
// cases contains source and unseen holdout assembled transparent products.
export async function bakeShadowDelivery(layer,pack,cases){
  const started=performance.now();
  check(
    cases?.some(c=>c.role==='source')&&
    cases.some(c=>c.role==='holdout'),
    'Source and holdout required'
  );
  const m=pack.manifest,p=m.presentation;
  check(
    p?.standalonePresentationHash===m.scenePresentationHash,
    'Presentation identity missing'
  );
  check(p.styleHash===await styleHash(),'Wrong style');
  check(
    same(pack.sourceLayerReceipts.base,layer.receipt),
    'Wrong base layer'
  );
  const decoded=await decodeLayers(layer),r=decoded.receipt;
  const w=r.width,h=r.height;
  check(m.width===w&&m.height===h,'Manifest dimensions differ');
  check(
    same(r.configuration,m.configuration),
    'Source configuration differs'
  );
  check(await jsonHash(r.camera)===p.cameraHash,'Camera differs');

  const bytes=new Uint8ClampedArray(w*h*4);
  for(let i=0;i<w*h;i++){
    for(let c=0;c<3;c++){
      const v=decoded.shadow[i*3+c];
      check(
        Number.isFinite(v)&&v>=-.0001&&v<=1.0001,
        'Invalid visibility'
      );
      bytes[i*4+c]=Math.round(
        255*srgb(lut[STYLE.neutralSRGB[c]]*clamp(v))
      );
    }
    bytes[i*4+3]=255;
  }
  const background=new ImageData(bytes,w,h);
  const blob=await encodePNG(background);
  const recovered=await pixels(blob);
  const roundTrip=delta(background,recovered);
  check(
    roundTrip.max===0&&roundTrip.alphaMax===0,
    'PNG decode changed pixels'
  );

  const comparisons=[];
  for(const c of cases){
    check(
      ['source','holdout'].includes(c.role)&&
      c.geometryHash&&c.configuration,
      'Case provenance missing'
    );
    for(const k of ['productId','sizeId','face','back','fixing']){
      check(
        c.configuration[k]===r.configuration[k],
        'Case scope differs: '+k
      );
    }
    imageOK(c.product);
    check(
      c.product.width===w&&c.product.height===h,
      'Case dimensions differ'
    );
    if(c.role==='source'){
      check(
        c.geometryHash===pack.sourceGeometryHash,
        'Source geometry differs'
      );
      check(
        same(c.configuration,r.configuration),
        'Source wording differs'
      );
    }else{
      check(
        c.configuration.number!==r.configuration.number||
        c.configuration.address!==r.configuration.address,
        'Holdout must use new wording'
      );
    }

    const expected=composeNeutral(c.product,decoded.shadow);
    const actual=composeDeliveryNeutral(c.product,recovered);
    const difference=delta(expected,actual);
    comparisons.push({
      role:c.role,
      geometryHash:c.geometryHash,
      configuration:c.configuration,
      productPixelsSha256:await sha(c.product.data),
      difference,
      passes:difference.max<=1&&difference.alphaMax===0
    });
  }

  const qualified=comparisons.every(c=>c.passes);
  const receipt={
    schema:'mme-neutral-shadow-delivery-v1',
    encoding:'opaque RGB8 sRGB PNG',
    transport:'lossless PNG of quantised background',
    floatMasterPreserved:true,
    neutralSRGB:[...STYLE.neutralSRGB],
    width:w,height:h,
    styleHash:p.styleHash,
    standalonePresentationHash:m.scenePresentationHash,
    cameraHash:p.cameraHash,
    materialHash:p.materialHash,
    baseLayerReceiptSha256:await jsonHash(r),
    floatShadowSha256:r.shadow.sha256,
    asset:{
      sha256:await sha(await blob.arrayBuffer()),
      bytes:blob.size,
      mime:'image/png'
    },
    previousShadowTransportBytes:
      r.shadow.transport?.bytes??w*h*12,
    qualification:{
      qualified,
      limitCodes:1,
      roundTrip,
      comparisons,
      comparison:
        'Same product and same base shadow; delivery quantisation only',
      photographicParityEstablished:false,
      independentPhotographicEvidencePreserved:true
    },
    processingMs:performance.now()-started,
    execution:
      'Remote Cloudflare image processing; no fresh scene or GPU job'
  };
  return {
    blob,receipt,
    receiptSha256:await jsonHash(receipt),
    qualified
  };
}

// Trusted manifest supplies the receipt hash.
// A fetched receipt alone is not authority.
export async function decodeShadowDelivery(blob,receipt,expected){
  check(
    await jsonHash(receipt)===expected.receiptSha256,
    'Delivery receipt differs'
  );
  check(
    receipt.schema==='mme-neutral-shadow-delivery-v1'&&
    receipt.qualification.qualified,
    'Unqualified delivery'
  );
  check(receipt.styleHash===await styleHash(),'Style mismatch');
  check(
    receipt.standalonePresentationHash===
      expected.standalonePresentationHash,
    'Presentation mismatch'
  );
  check(
    same(receipt.neutralSRGB,STYLE.neutralSRGB),
    'Neutral mismatch'
  );
  check(
    blob.size===receipt.asset.bytes&&
    await sha(await blob.arrayBuffer())===receipt.asset.sha256,
    'PNG identity mismatch'
  );
  const image=await pixels(blob);
  check(
    image.width===receipt.width&&image.height===receipt.height,
    'PNG dimensions differ'
  );
  for(let i=3;i<image.data.length;i+=4){
    check(image.data[i]===255,'PNG alpha differs');
  }
  return image;
}

