const key='mme-browse-v1';
export function readBrowseState(){try{const state=JSON.parse(sessionStorage.getItem(key)||'{}');return state&&typeof state==='object'&&!Array.isArray(state)?state:{};}catch{return {};}}
export function saveBrowseState(patch){try{sessionStorage.setItem(key,JSON.stringify({...readBrowseState(),...patch}));}catch{}}
export function rememberFinish(productId,finish){const finishes={...readBrowseState().finishes,[productId]:finish};saveBrowseState({finishes});}
