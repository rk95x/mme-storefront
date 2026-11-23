// Shared validation only. The server authority is its own ASSETS binding, never client input.
export function acceptanceBuild(value){
 if(value?.type!=='INTEGRATED_ACCEPTANCE'||!/^premium-selected-[a-f0-9]{16}$/.test(value.candidateId||'')||!/^[a-f0-9]{64}$/.test(value.build||'')||value.candidateId!=='premium-selected-'+value.build.slice(0,16)||!/^0\.[0-9]+\.[0-9]+-[a-z0-9-]{1,64}$/.test(value.version||''))return null;
 return {build:value.build,candidateId:value.candidateId,version:value.version};
}
export function acceptanceOrigin(url){return url.protocol==='https:'&&(url.hostname==='mme-direct-acceptance.pages.dev'||/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.mme-direct-acceptance\.pages\.dev$/.test(url.hostname))&&!url.port;}
export async function deploymentBuild(req,env){
 if(!env.ASSETS?.fetch)return null;
 try{const source=new URL('/acceptance-release.json',req.url);const response=await env.ASSETS.fetch(new Request(source,{method:'GET',redirect:'error',signal:AbortSignal.timeout(5000)}));if(!response.ok)return null;const raw=await response.text();if(raw.length>16384)return null;return acceptanceBuild(JSON.parse(raw));}catch{return null;}
}
