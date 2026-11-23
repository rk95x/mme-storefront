import {welcomeGate} from '/product-renderer/weekend/welcome.mjs';
await welcomeGate();
import {startIntelligence} from '/intelligence/client.mjs';
import {createCollector} from './collector.mjs';
// Normal browsing has no testing UI, modal, redirect, checkout inference or upload.
// Collection resumes only with explicit, same-tab, exact-build consent.
if(window.top===window)createCollector().then(c=>{
 startIntelligence(c).catch(()=>{});
 const link=document.querySelector('[data-testing-link]');
 if(link&&c.active)link.textContent='Diagnostics active · manage optional testing';
}).catch(()=>{}); // Reporting failure must never prevent the customer journey.
