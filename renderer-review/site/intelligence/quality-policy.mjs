// Recommendation-only prototype. No viewer mutation, device identity or network.
export const QUALITY_POLICY='mme.quality-policy/1';
export const profiles=Object.freeze({
 premium:{label:'Premium',approvedAppearance:true,automaticApplication:false},
 balanced:{label:'Balanced',approvedAppearance:false,automaticApplication:false,proposal:'Compare reduced pixel workload and resource scheduling with the approved baseline.'},
 lightweight:{label:'Lightweight',approvedAppearance:false,automaticApplication:false,proposal:'Keep the personalised photograph visible; make heavier 3D inspection optional.'}
});
export function classify(profile={},measurements={}){
 const rotation=measurements.rotation||{},samples=rotation.frames||0,measured=samples>=60&&Number.isFinite(rotation.p95FrameMs),reasons=[];
 let group='unknown',confidence='low';
 if(measured){group=rotation.p95FrameMs>50?'constrained':rotation.p95FrameMs>25?'moderate':'responsive';confidence=samples>=120?'medium':'low';reasons.push('Observed interaction callback frame times; not a GPU benchmark.');}
 if(profile.webglSupported===false){group='no-webgl';confidence='high';reasons.push('Browser reports WebGL unavailable.');}
 if(measurements.viewerStartupMs>8000)reasons.push('Long startup observed; network, caching and processing causes are not separated.');
 if(profile.deviceMemoryGiB!=null)reasons.push('Memory is an approximate browser indicator, not exact hardware capacity.');
 return {group,confidence,samples,reasons,exactModel:null,modelConfidence:'unresolved',classificationVersion:QUALITY_POLICY};
}
export function recommendQuality({classification,previous={profile:'premium',streak:0,at:0},now=Date.now(),ownerApprovedVariants=[]}={}){
 const desired=classification?.group==='no-webgl'||classification?.group==='constrained'?'lightweight':classification?.group==='moderate'?'balanced':'premium';
 const streak=previous.proposal===desired?(previous.streak||0)+1:1;
 const stable=streak>=3&&now-(previous.at||0)>=30000;
 return {schema:QUALITY_POLICY,mode:'SHADOW_ONLY',appliedProfile:'premium',proposal:desired,streak,at:stable?now:previous.at||0,stable,ownerApproved:ownerApprovedVariants.includes(desired),requiresVisualComparison:desired!=='premium',mayApplyAutomatically:false,preserve:['five-material-recipes','canonical-geometry','fonts','colourways','product-configuration','motion-default','personalised-photograph']};
}
