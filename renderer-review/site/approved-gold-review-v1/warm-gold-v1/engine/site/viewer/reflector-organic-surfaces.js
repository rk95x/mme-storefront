import {createReflectionControlSurfaces as createOriginal} from './reflector-control-surfaces.js';
// Original geometry, position and A materials stay intact. B changes only card appearance.
export function createReflectionControlSurfaces(options){
 const base=createOriginal(options),original=base.group.children.map(m=>m.material);
 const organic=original.map(material=>{
  const m=material.clone();m.fragmentShader=`
   uniform float radiance;varying vec2 cardUv;
   float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float softNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);}
   void main(){
    vec2 p=cardUv*vec2(14.0,4.0)+vec2(2.7,5.1);
    float n=.72*softNoise(p)+.28*softNoise(p*2.03+vec2(7.3,1.9));
    float bend=(softNoise(vec2(cardUv.x*9.0,2.1))-.5)*.22;
    vec2 edgeUv=vec2(cardUv.x,cardUv.y+bend);
    float edgeX=smoothstep(0.0,0.18,min(edgeUv.x,1.0-edgeUv.x));
    float edgeY=smoothstep(0.0,0.35,min(edgeUv.y,1.0-edgeUv.y));
    float openness=.45+.55*smoothstep(.28,.66,n);
    float variedRadiance=radiance*(.84+.36*n);
    gl_FragColor=vec4(vec3(variedRadiance),edgeX*edgeY*openness);
   }
  `;return m;
 });
 let mode='A';return{...base,setMode(next){if(!['A','B'].includes(next))throw Error('Unknown surface variant');mode=next;base.group.children.forEach((mesh,i)=>{mesh.material=next==='A'?original[i]:organic[i];});},stats:()=>({...base.stats(),surfaceVariant:mode==='A'?'original uniform curved surfaces':'soft irregular curved surfaces',extraTextures:0})};
}
