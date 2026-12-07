// The simulation is independent of the browser and the rendered snapshot.
export function createFrameModel(speed=3) {
  if (!Number.isFinite(speed) || speed<0) throw RangeError('Invalid speed');
  let position=0, displayed=0, updates=0, renders=0, time=0, raw=0, dt=0;
  const snapshot=()=>({position,displayed,updates,renders,time,raw,dt,pending:updates!==renders});
  function update(seconds,maxDelta=.1){
    if (!Number.isFinite(seconds)||seconds<0||!Number.isFinite(maxDelta)||maxDelta<=0) throw RangeError('Invalid time');
    if(updates!==renders) throw Error('Render previous update first');
    raw=seconds; dt=Math.min(seconds,maxDelta);
    position+=speed*dt; time+=dt; updates++;
    return snapshot();
  }
  function render(){
    if(updates===renders) throw Error('Update first');
    displayed=position; renders++; return snapshot();
  }
  return {update,render,snapshot,frame(seconds,maxDelta=.1){update(seconds,maxDelta);return render();}};
}

// A single owner of requestAnimationFrame; injected scheduler for unit tests.
export function createLoop({request,cancel,onFrame,maxDelta=.1}) {
  if(!Number.isFinite(maxDelta)||maxDelta<=0) throw RangeError('Invalid maxDelta');
  let running=false, disposed=false, handle=null, previous=null, generation=0;
  function schedule(token){
    handle=request(timestamp=>{
      if(!running||token!==generation)return;
      handle=null;
      const raw=previous===null?0:Math.max(0,(timestamp-previous)/1000);
      previous=timestamp;
      try { onFrame(Math.min(raw,maxDelta),raw); }
      catch(error){pause();throw error;}
      if(running&&token===generation) schedule(token);
    });
  }
  function start(){if(running||disposed)return false;running=true;previous=null;schedule(++generation);return true;}
  function pause(){running=false;generation++;if(handle!==null)cancel(handle);handle=null;previous=null;}
  function dispose(){if(disposed)return;disposed=true;pause();}
  return {start,pause,dispose,isRunning:()=>running,hasPending:()=>handle!==null};
}
