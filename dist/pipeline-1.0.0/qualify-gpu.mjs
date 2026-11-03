// Numerical qualification is outside sustained FPS. No image data is uploaded.
export async function qualifyGPU({win,api,check,progress}){
 const begun=win.performance.now(),rows=[],copy=win.document.createElement('canvas');copy.width=1024;copy.height=1280;const ctx=copy.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});
 const pixels=()=>{ctx.clearRect(0,0,1024,1280);ctx.drawImage(api.outputCanvas,0,0);return ctx.getImageData(0,0,1024,1280).data;};
 try{for(const metal of ['GOLD','SILVER','ROSE']){check();win.mmePipeline.setMode('baseline');await api.updateFinish(metal);for(const pose of [{name:'front',yaw:0,pitch:0,zoom:1},{name:'rotated',yaw:12,pitch:-6,zoom:1}]){
 check();progress('Checking GPU image · '+metal+' · '+pose.name);if(win.performance.now()-begun>90000)throw Error('GPU image qualification exceeded90seconds');win.mmePipeline.setMode('baseline');await api.setView(pose);const a=pixels();win.mmePipeline.setMode('gpu-resident');await api.setView(pose);const b=pixels();let changedPixels=0,maxChannelError=0,total=0;
 for(let i=0;i<a.length;i+=4){let changed=false;for(let j=0;j<4;j++){const d=Math.abs(a[i+j]-b[i+j]);changed||=d!==0;maxChannelError=Math.max(maxChannelError,d);total+=d;}if(changed)changedPixels++;}
 const row={name:metal+'/'+pose.name,metal,pose:pose.name,changedPixels,maxChannelError,meanChannelError:total/a.length,pixelExact:changedPixels===0,acceptable:maxChannelError<=1&&changedPixels<=1310};rows.push(row);if(!row.acceptable)break;
 }if(rows.some(r=>!r.acceptable))break;}
 }finally{win.mmePipeline.setMode('baseline');check();await api.updateFinish('GOLD');await api.setView({yaw:0,pitch:0,zoom:1});copy.width=copy.height=1;}
 return{status:rows.length===6&&rows.every(r=>r.acceptable)?'WITHIN_EXPERIMENT_LIMIT':'FAILED',acceptable:rows.length===6&&rows.every(r=>r.acceptable),pixelExact:rows.length===6&&rows.every(r=>r.pixelExact),durationMs:win.performance.now()-begun,rows,method:'All1024x1280 RGBA pixels; all3metals at front and rotated poses. Source output canvas is never read back directly, avoiding readback-driven demotion of its normal presentation surface. Experiment gate: no channel differs by more than1/255 and at most0.1percent pixels differ. This is NOT owner visual approval or proof of bit identity. Qualification exercises both paths before untouched10second intervals; no idle-settling claim.'};
}
