const key=c=>'mme-render-evidence:'+c.config.release+':'+c.config.build;
export function bindRenderEvidence(c){const clear=()=>{try{sessionStorage.removeItem(key(c));}catch{}};c.subscribe(()=>{if(!c.active)clear();});addEventListener('mme-catalogue-render',e=>{if(!c.active)return;try{const rows=JSON.parse(sessionStorage.getItem(key(c))||'[]');rows.push(e.detail);sessionStorage.setItem(key(c),JSON.stringify(rows.slice(-20)));}catch{}});}
export function readRenderEvidence(c){if(!c.active)return [];try{return JSON.parse(sessionStorage.getItem(key(c))||'[]');}catch{return [];}}
