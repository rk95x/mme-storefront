export const geometryHash="A6F014791D428CD4BDB5985AE786231BD7B91DCA69CCFF8F459C283A22387B95";
export const configuration={"family":"MR","productId":"botanical-bee","sizeId":"298","number":"57","address":"CEDAR LANE","face":"SG","back":"MG","fixing":"ADHESIVE","scene":"buff-ashlar","profile":"portal","version":"BRADLEYS-PHOTO-CUSTOMER-20261006-DATUM-CANONICAL-02"};
export const route="/product-renderer/turbo-customer-6.3.0/startup-6.3.0/owner-scene.html";
export function turboScope(c,hash){return hash===geometryHash&&Object.entries(configuration).every(([k,v])=>['face','back'].includes(k)||c?.[k]===v)&&[['SG','MG'],['AN','MS'],['SG','MRG']].some(([f,b])=>c.face===f&&c.back===b);}
