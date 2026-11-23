// No arbitrary exception text leaves this observer. The original exception is
// retained non-enumerably, in memory only, for authorised browser diagnostics.
export function createBootObserver(host,{now=()=>performance.now()}={}){
 const state={revision:'bootstrap-observation-32',status:'STARTING',stage:'bootstrap',events:[],failure:null};
 const record=(stage,event)=>{if(state.events.length<64)state.events.push({stage,event,at:now()});};
 const step=stage=>{if(state.status==='FAILED')return;state.stage=stage;record(stage,'START');};
 const fail=(stage,error)=>{
  if(state.failure)return;
  const name=['Error','TypeError','SyntaxError','ReferenceError','RangeError','SecurityError','QuotaExceededError','AbortError','NetworkError'].includes(error?.name)?error.name:'UnexpectedError';
  state.status='FAILED';state.stage=stage;state.failure={stage,name,at:now()};record(stage,'ERROR');
  Object.defineProperty(host,'__mmeBootFailure',{value:error,enumerable:false,configurable:true});
 };
 const monitor=async(stage,task)=>{step(stage);try{const result=await task();record(stage,'END');return result;}catch(error){fail(stage==='mount'&&state.stage.startsWith('mount.')?state.stage:stage,error);throw error;}};
 const ready=()=>{if(state.failure)return;state.status='READY';state.stage='ready';record('ready','END');};
 const observer={state,step,fail,monitor,ready};Object.defineProperty(host,'__mmeBootTrace',{value:observer,configurable:true});return observer;
}
