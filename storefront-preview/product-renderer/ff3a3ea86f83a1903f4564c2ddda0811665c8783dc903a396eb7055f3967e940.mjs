// Scalar lifecycle evidence only. No wording, geometry payload, DOM nodes or error text.
export function createSelectedStartupSignal({win=window,readState}) {
 let sequence=0,token=null;
 let scope;try{scope=win.crypto.randomUUID();}catch{return {enter(){return null;},ready(){},failed(){},close(){}};}
 function emit(phase,extra={}){if(!token)return;try{win.dispatchEvent(new win.CustomEvent('mme-selected-startup',{detail:{token,phase,...extra}}));}catch{}}
 return {
  enter(productId){token=scope+':'+(++sequence);emit('enter',{productId});return token;},
  ready(expected,readiness){if(expected!==token)return;let state;try{state=readState();}catch{return;}if(state.phase!=='ready'||state.productId!==readiness?.productId)return;emit('ready',{controllerPhase:state.phase,geometryHash:readiness.geometryHash});},
  failed(expected){if(expected===token)emit('failed');},
  close(){emit('closed');token=null;}
 };
}
