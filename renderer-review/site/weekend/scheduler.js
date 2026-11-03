import {showroomRank} from './clean-showroom.js';
// Selection rules ported from the approved sandbox queue_prototype.py.
// Up to four outstanding requests per browser (two rendering plus look-ahead) join the durable server queue.
// The server rotates between customer sessions; visual reveal order is separate.
export class RevealSchedule {
 constructor(){this.waiting=new Map();this.urgent=0;}
 put(product,revision,interactive=false,initialWave=false){this.waiting.set(product,{product,revision,interactive,initialWave});}
 next({interactiveOnly=false}={}){const jobs=[...this.waiting.values()],urgent=jobs.filter(x=>x.interactive),background=interactiveOnly?[]:jobs.filter(x=>!x.interactive).sort((a,b)=>showroomRank(a.product)-showroomRank(b.product));const first=background[0];const job=urgent.length&&(!first||this.urgent<3)?urgent[0]:first;if(!job)return null;this.waiting.delete(job.product);this.urgent=job.interactive?this.urgent+1:0;return job;}
 clear(){this.waiting.clear();}
}
