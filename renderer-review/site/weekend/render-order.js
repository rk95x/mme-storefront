// Protect first-visible work, then admit one specialist design while Worker 1
// renders the opening set. The display order remains frozen independently.
const heavy=['english-oak-number-street','top-bottom-flower-border'];
const specialist=p=>p.id==='coastal-lighthouse'||/^(MONOLITH|DATUM)/.test(p.id);
export function preparationOrder(products){const first=products.slice(0,6),rest=products.slice(6),costly=rest.filter(p=>heavy.includes(p.id)),special=rest.filter(specialist),normal=rest.filter(p=>!heavy.includes(p.id)&&!specialist(p));const earlySpecial=special.splice(0,1);const tail=[];while(normal.length||special.length){tail.push(...normal.splice(0,2),...special.splice(0,1));}return [...first,...earlySpecial,...costly.slice(0,1),...tail,...costly.slice(1)];}
