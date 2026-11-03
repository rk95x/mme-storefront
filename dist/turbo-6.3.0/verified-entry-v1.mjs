// Entry verification only. Renderer, measurements, collector and saved reports are unchanged.
const EXPECTED=[{"path":"/turbo-6.3.0/app.mjs","sha256":"a8c1c56ae28e002438f7bb6c7218df1948d2026cd4bd6cba300d43b954a8f6cb"},{"path":"/turbo-6.3.0/release.mjs","sha256":"6336727e36978e10d743b483820c5e92015d4c31b6076d8ca9472691a917a7f9"},{"path":"/turbo-6.3.0/preflight.mjs","sha256":"71274522cd160d1c40d2d07a329315858ac0a8be30035e2b527b955ded36b9c4"},{"path":"/startup-6.3.0/float-shadow-sampling.js","sha256":"10936854cd8f56c4a5c4f67b2f9442687b18643e8ec61f461dad519bdc172d57"}],BUILD="f98eae48fa040d04ec235c8b09e5d836c0aaea0dbdab25723bdd1dad25629dde",INTEGRITY="sha256-qMHFauKOACQ497tschjfGUjSAmzUvWy6MA1DuVSo9ss=";
const banner=document.getElementById('build-check'),consent=document.getElementById('consent'),start=document.getElementById('start'),controller=new AbortController();
let settled=false;const timer=setTimeout(()=>{controller.abort();failure(Error('Build verification timed out. Keep this page open and reload to retry.'));},12000);
function failure(e){if(settled)return;settled=true;clearTimeout(timer);consent.disabled=true;start.disabled=true;banner.textContent='Version verification failed — 3D has not started. '+e.message;banner.dataset.state='failed';}
const digest=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
try{
 if(!location.pathname.startsWith('/turbo-6.3.0/'))throw Error('Unexpected viewer path.');
 await Promise.all(EXPECTED.map(async file=>{const r=await fetch(file.path+'?verify='+file.sha256,{cache:'no-store',redirect:'error',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status+' loading '+file.path);if(await digest(await r.arrayBuffer())!==file.sha256)throw Error('Build mismatch in '+file.path);}));
 const raw=sessionStorage.getItem('mme-fast-bee-report-v6.3.0');let saved=null;try{saved=JSON.parse(raw||'null');}catch{}
 if(saved&&(saved.testVersion!=='6.3.0'||saved.release?.guidedCodeSHA256!==BUILD))throw Error('A different-version report is stored under this test key. It has been preserved; use a new browser tab for this test.');
 if(settled)throw Error('Verification cancelled');
 const script=document.createElement('script');script.type='module';script.src='/turbo-6.3.0/app.mjs?verified='+BUILD;script.integrity=INTEGRITY;script.crossOrigin='anonymous';
 await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>reject(Error('Verified application could not load.'));document.head.append(script);});
 if(settled){consent.disabled=true;start.disabled=true;}else{
 if(document.getElementById('version').textContent!=='6.3.0 · '+BUILD.slice(0,12))throw Error('Running version does not match this page.');
 settled=true;clearTimeout(timer);banner.textContent='Verified running version: Turbo Bee 6.3.0 · Build '+BUILD.slice(0,12);banner.dataset.state='verified';consent.disabled=false;start.disabled=!consent.checked;
 if(saved)document.getElementById('retained-note').textContent='A saved 6.3.0 report is shown below. It does not start or restore a 3D scene. Press Start for a new run.';
 }
}catch(e){failure(e);}
