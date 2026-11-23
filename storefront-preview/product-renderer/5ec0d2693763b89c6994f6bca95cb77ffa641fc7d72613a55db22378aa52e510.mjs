// Lifecycle only: the existing renderer remains the sole authority for readiness.
export function createCinematicHandoff({reveal,update,releaseDrawing,disposeSurface}) {
 let state='playing',interactive=false,finished=false;
 function emit(){update({state,interactive,finished});}
 function handoff(){if(!interactive||!['playing','waiting'].includes(state))return false;state='revealed';disposeSurface();reveal();return true;}
 emit();
 return {
  ready(){if(!['playing','waiting'].includes(state))return;interactive=true;emit();if(finished)handoff();},
  finish(){if(state!=='playing')return;finished=true;state='waiting';releaseDrawing();emit();if(interactive)handoff();},
  skip:handoff,
  fail(){if(!['playing','waiting'].includes(state))return;state='failed';interactive=false;releaseDrawing();emit();},
  dispose(){if(state==='disposed')return;state='disposed';disposeSurface();},
  snapshot:()=>({state,interactive,finished})
 };
}
