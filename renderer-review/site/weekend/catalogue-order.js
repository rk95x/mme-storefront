// Published catalogue order, independent of render speed and completion timing.
export function catalogueOrder(products){return [...products];}
export function sessionProducts(products,state){const ids=new Set(state.catalogueIds||products.map(p=>p.id));return products.filter(p=>ids.has(p.id));}
