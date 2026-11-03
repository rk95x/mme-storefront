import {mountCatalogueReveal} from './app.js?v=shopfront-1';
import {liveAdapter} from './adapter.js?v=browser-stills-test-1';
const root=document.querySelector('#app');
try{await mountCatalogueReveal(root,{adapter:liveAdapter,enabled:true});}
catch(error){console.error(error);root.innerHTML='<main class="shop-loading"><h1>We couldn’t open the shop.</h1><p>Please refresh to try again.</p><button type="button" onclick="location.reload()">Try again</button></main>';}
