export const starterColourways=[{id:'sage-gold',face:'SG',back:'MG',label:'Sage Green + Mirror Gold'},{id:'anthracite-silver',face:'AN',back:'MS',label:'Anthracite + Mirror Silver'}];
export function starterConfiguration(product,{number,address},choice='sage-gold'){
 const colour=starterColourways.find(c=>c.id===choice);if(!colour)throw Error('Unknown starter colourway');
 const c={...product.defaultConfig,number,address,face:colour.face,back:colour.back};
 if(product.modes.length===1&&product.modes[0]==='NUMBER_ONLY')c.address='';
 if(product.modes.length===1&&product.modes[0]==='HOUSE_NAME_ONLY')c.number='';
 const r=product.routing;if(r?.appearanceFamily&&(!r.onlyBackings||r.onlyBackings.includes(c.back)))c.family=r.appearanceFamily;
 return c;
}
export function qualifiedStarterImages(manifest,products,choice){
 const colour=starterColourways.find(c=>c.id===choice);if(!colour)throw Error('Unknown starter colourway');
 const selected=products.map(p=>manifest.images.find(i=>i.configuration.productId===p.id&&i.configuration.face===colour.face&&i.configuration.back===colour.back));
 if(selected.some(x=>!x?.retrieved||!x.receipt||x.resolution[0]!==1024||x.resolution[1]!==1280))throw Error('The complete starting catalogue is not yet qualified.');
 return selected;
}
export function starterMarkup(photos){
 return `<main class="save-showroom"><section class="save-showroom-card"><p class="eyebrow">YOUR STARTING FINISH</p><h1>Choose your first look.</h1><p>You can explore every approved colour in Make It Yours.</p><form id="starter-form"><div class="starter-options">${starterColourways.map((c,i)=>`<label class="starter-option"><input type="radio" name="starter" value="${c.id}" ${i===0?'checked':''}><img src="${photos[c.id]}" alt="57 Cedar Lane in ${c.label}"><span>${c.label}</span></label>`).join('')}</div><button class="primary" type="submit">Create my showroom <span>↗</span></button></form></section></main>`;
}

// Recovery uses the retained configurations, never a guessed Sage fallback.
export function starterFromRecord(record){
 if(record.starterColourway!=null){if(!starterColourways.some(c=>c.id===record.starterColourway))throw Error('Unknown starter colourway');return record.starterColourway;}
 const items=Array.isArray(record.items)?record.items:Object.values(record.items||{});
 const counts=starterColourways.map(c=>({...c,count:items.filter(i=>i.config?.face===c.face&&i.config?.back===c.back).length})).sort((a,b)=>b.count-a.count);
 return counts[0].count>counts[1].count?counts[0].id:null;
}
export function requireStarter(choice){const colour=starterColourways.find(c=>c.id===choice);if(!colour)throw Error('Choose a starting finish.');return colour;}
