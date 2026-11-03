import {frames} from './thumbnail-frames.mjs';
const key=c=>[c.productId,c.sizeId,c.face,c.back,c.fixing].join('|');
export function cropFor(config,aspect){
 const f=frames[key(config||{})];if(!f)return null;
 const [left,top,right,bottom]=f.bounds;
 const ratio=aspect||Math.max(.62,Math.min(1.5,(right-left)/(bottom-top)));
 let w=right-left,h=bottom-top;if(w/h<ratio)w=h*ratio;else h=w/ratio;
 if(w>f.width||h>f.height)return null;
 const x=Math.max(0,Math.min(f.width-w,(left+right-w)/2)),y=Math.max(0,Math.min(f.height-h,(top+bottom-h)/2));
 const epsilon=1e-6;if(x>left+epsilon||y>top+epsilon||x+w+epsilon<right||y+h+epsilon<bottom)return null;
 return {x,y,w,h,aspect:ratio,width:f.width,height:f.height,bounds:f.bounds,cameraHash:f.cameraHash};
}
export function frameThumbnail(image,config,aspect){
 const crop=cropFor(config,aspect);image.classList.toggle('product-crop',!!crop);
 if(!crop){image.style.cssText='';return null;}
 image.style.cssText=`--crop-width:${100*crop.width/crop.w}%;--crop-height:${100*crop.height/crop.h}%;--crop-left:${-100*crop.x/crop.w}%;--crop-top:${-100*crop.y/crop.h}%;`;
 return crop;
}
