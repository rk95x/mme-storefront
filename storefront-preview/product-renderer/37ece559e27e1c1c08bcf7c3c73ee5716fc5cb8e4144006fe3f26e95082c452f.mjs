// Projection of the currently deployed acceptance price authority; no new prices.
const r=await fetch(new URL('./test-commercial-terms.json',import.meta.url));
if(!r.ok)throw Error('Price information is unavailable. Please try again.');
export const priceAuthority=Object.freeze(await r.json());
export const priceFor=()=>({amountMinor:priceAuthority.amountMinor,currency:priceAuthority.currency,authority:priceAuthority.authority});
export const formatPrice=p=>new Intl.NumberFormat('en-GB',{style:'currency',currency:p.currency}).format(p.amountMinor/100);
export const customerPrice=()=>formatPrice(priceFor());
