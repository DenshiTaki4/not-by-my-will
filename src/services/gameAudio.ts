let context: AudioContext | undefined;
export async function unlockAudio(){
 try {context??=new AudioContext();await context.resume();return context.state==='running';}catch{return false;}
}
export function playCue(kind:'start'|'beat'|'end'|'twist',volume:number){
 const ctx=context;if(!ctx||ctx.state!=='running'||volume<=0)return;
 const level=Math.min(1,Math.max(0,volume/100));
 const master=ctx.createGain();master.gain.value=level*.65;
 const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-8;limiter.knee.value=12;limiter.ratio.value=8;master.connect(limiter);limiter.connect(ctx.destination);
 const now=ctx.currentTime;let active=0;
 function tone(freq:number,delay:number,length:number,amp:number,type:OscillatorType='sine'){
  const osc=ctx!.createOscillator(),gain=ctx!.createGain(),t=now+delay;active++;
  osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amp,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+length);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+length+.02);osc.onended=()=>{osc.disconnect();gain.disconnect();if(--active===0){master.disconnect();limiter.disconnect();}};
 }
 if(kind==='twist'){
  tone(220,0,1.2,.32,'triangle');tone(329.6,.08,1.1,.22);tone(523.25,.18,.9,.19);tone(659.25,.28,.7,.14);
 }else if(kind==='beat'){
  for(const [delay,amp] of [[0,.55],[.19,.38]]){tone(85,delay,.14,amp,'triangle');tone(170,delay,.09,amp*.35);}
 }else{
  const base=kind==='start'?165:110;const length=kind==='start'?1.4:2.4;
  tone(base,0,length,.42,'triangle');tone(base*2,.015,length*.8,.22);tone(base*3.01,.025,length*.55,.14);tone(base*4.16,.035,length*.35,.09);
 }
}
