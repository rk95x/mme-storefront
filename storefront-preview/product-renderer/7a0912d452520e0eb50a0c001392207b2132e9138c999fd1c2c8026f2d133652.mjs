// A document without a terminal hook can only be cancelled this way before
// this parent has granted its mandatory graphics-admission handshake.
// Allocated renderers and legacy routes must use the full terminal barrier.
export function retireUnadmittedFrame(owner,origin){
 const frame=owner.frame,url=new URL(frame.src,origin),win=frame.contentWindow;
 if(url.origin!==origin||url.pathname!=='/product-renderer/mobile-adaptive-v032/scene.html'||url.searchParams.get('awaitGraphicsAdmission')!=='1')return false;
 if(owner.admissionStarted||owner.graphicsAdmitted||owner.ready||owner.composed)return false;
 if(typeof win?.__mmeQuiesceRenderer==='function'||typeof win?.mmeLive?.quiesceDestroyed==='function')return false;
 // Removal destroys the child browsing context, cancelling its not-yet-admitted
 // imports and callbacks. It does not claim that native GPU memory was measured.
 frame.remove();
 if(frame.isConnected)throw Error('Unadmitted frame remains attached');
 return true;
}
