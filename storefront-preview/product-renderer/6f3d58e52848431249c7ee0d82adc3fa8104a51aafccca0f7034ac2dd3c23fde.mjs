export function rankNativeChoices(choices,font,size,tracking,spaceScale,lineCount){
 const width=line=>{let w=0,n=0;for(const c of line){if(c===' '){w+=size*spaceScale;continue;}const g=font.charToGlyph(c).getBoundingBox();w+=(g.x2-g.x1)*size/font.unitsPerEm+(n++?tracking:0)}return w};
 return choices.filter(lines=>(lineCount===undefined||lines.length===lineCount)&&lines.slice(0,-1).every(line=>!/\b(the|a|an|of|and|at)$/i.test(line))).map(lines=>({lines,w:lines.map(width)})).sort((a,b)=>a.lines.length-b.lines.length || Number(b.w[0]>=b.w.at(-1))-Number(a.w[0]>=a.w.at(-1)) || (Math.max(...a.w)-Math.min(...a.w))-(Math.max(...b.w)-Math.min(...b.w))).map(x=>x.lines);
}
export function chooseNativeFits(fit,counts){
 const results=[];let error;
 for(const count of counts){try{const result=fit(count);results.push({count,result,fontSizeUm:result.fontSize,lines:result.lines})}catch(e){error??=e;results.push({count,error:e.message})}}
 const valid=results.filter(r=>r.result).sort((a,b)=>b.fontSizeUm-a.fontSizeUm||a.count-b.count);
 if(!valid.length)throw error||Error('NO_SAFE_NATIVE_LAYOUT');
 return {...valid[0].result,layoutAlternatives:results.map(({result,...r})=>r),layoutSelectionReason:'MAXIMUM_SAFE_FONT_SIZE_WITHIN_APPROVED_LIMITS'};
}
