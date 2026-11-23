import {createCollector} from './collector.mjs';
import {feedbackFields,feedbackStyle,wireFeedback} from './feedback-panel.mjs';

// This marker is emitted only by the authenticated server receipt. Recheck the
// order before rendering; neither URL flags nor a browser event enables feedback.
export async function mountCheckoutFeedback(){
 const target=document.getElementById('checkout-feedback'),id=target?.dataset.order;
 if(!target||!/^CO-[a-f0-9-]{36}$/i.test(id||''))return;
 const config=await fetch('/product-renderer/testing/release.json',{cache:'no-store'}).then(r=>r.ok?r.json():null);
 if(!config||config.checkoutBlocked!==false)return;
 const response=await fetch('/api/sandbox/order-status/'+encodeURIComponent(id),{credentials:'same-origin',cache:'no-store'});
 if(!response.ok)return;const state=await response.json();
 if(state.schema!=='mme.acceptance-checkout-status/1.0'||state.confirmed!==true||state.feedbackEligible!==true)return;
 const c=await createCollector(config),host=document.createElement('mme-checkout-feedback'),root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>${feedbackStyle}</style><h2>How was your experience?</h2><p>A short, optional review of your TEST visit. Nothing is submitted without your consent.</p>${feedbackFields({compact:true})}`;
 target.replaceChildren(host);wireFeedback(root,c,{stage:()=> 'feedback'}).review();
}
mountCheckoutFeedback().catch(()=>{}); // Optional feedback never breaks an order receipt.
