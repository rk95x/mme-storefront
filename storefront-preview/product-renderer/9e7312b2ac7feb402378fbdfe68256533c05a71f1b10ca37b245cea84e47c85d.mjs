// Supply approved material colours to the retained illustration's existing
// gradient slots. Timing, laser paths, highlights and finishing sweep stay intact.
const faces={
 SG:[[0,'#a9b491'],[.45,'#7a8966'],[1,'#8e9b76']],
 AN:[[0,'#52595c'],[.45,'#292f32'],[1,'#3d4448']]
};
const metals={
 MG:[[0,'#79551e'],[.18,'#edcf80'],[.34,'#fff4d6'],[.51,'#ae7c27'],[.67,'#f7de96'],[.83,'#7e5821'],[1,'#dcb762']],
 MS:[[0,'#5c6064'],[.18,'#d6d9dc'],[.34,'#ffffff'],[.51,'#8d949b'],[.67,'#edf0f2'],[.83,'#626a72'],[1,'#d3d7dc']]
};
function tint(hex,amount){
 if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('Approved cinematic material colour unavailable');
 return '#'+hex.slice(1).match(/../g).map(v=>{const c=parseInt(v,16);return Math.round(c+(amount>=0?255-c:c)*amount).toString(16).padStart(2,'0');}).join('');
}
function stops(m){
 if(!m)throw Error('Selected cinematic material unavailable');
 if(m.type==='mirror-acrylic')return metals[m.id]||[[0,tint(m.colour,-.5)],[.18,tint(m.colour,.08)],[.34,tint(m.colour,.7)],[.51,tint(m.colour,-.25)],[.67,tint(m.colour,.3)],[.83,tint(m.colour,-.45)],[1,m.colour]];
 return faces[m.id]||[[0,tint(m.colour,.10)],[.45,m.colour],[1,tint(m.colour,-.06)]];
}
export function cinematicColours(product,config){
 const face=product.face.find(m=>m.id===config.face),back=product.back.find(m=>m.id===config.back);
 if(!face||!back||face.id===back.id||!product.pairs[face.id]?.includes(back.id))throw Error('Selected cinematic colour combination unavailable');
 return {face:stops(face),back:stops(back),selection:{face:face.id,back:back.id,frontName:face.name,backName:back.name}};
}
