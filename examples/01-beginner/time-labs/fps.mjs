// A controlled experiment: one simulated frame per step, not the monitor's FPS.
export function createComparison({fps=60,speed=3,duration=2}={}) {
  if (![30,60,144].includes(fps) || !Number.isFinite(speed) || speed<0 || !Number.isInteger(duration) || duration<1 || duration>10) throw RangeError('Invalid experiment settings');
  const totalFrames=fps*duration, dt=1/fps;
  let frame=0, perFrame=0, perSecond=0;
  return {
    step(){
      if(frame<totalFrames){
        perFrame += speed/60; // incorrect: assumes exactly 60 frames per second
        perSecond += speed*dt; // correct for constant velocity
        frame++;
      }
      return this.snapshot();
    },
    snapshot(){return {fps,speed,duration,dt,frame,totalFrames,elapsed:frame/fps,perFrame,perSecond,done:frame===totalFrames};}
  };
}
