import './startup-check.mjs';
import {welcomeGate} from './welcome.mjs';
await welcomeGate();
const root=document.querySelector('#app');
Promise.all([import('./app.js?v=browser-stills-test-1'),import('./adapter.js?v=browser-stills-test-1')]).then(([{mountCatalogueReveal},{liveAdapter}])=>mountCatalogueReveal(root,{adapter:liveAdapter,enabled:true})).catch(()=>{root.innerHTML='<main style="padding:10vw;font-family:Georgia;color:#173e35"><h1>A welcome worth making.</h1><p>We couldn’t open your collection just now. Please try again.</p><button onclick="location.reload()">Try again</button></main>'});
