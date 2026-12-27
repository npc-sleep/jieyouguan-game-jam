import clips from './voices.json'
// Absolute cues for the concurrent lanes. The rear conversation follows the exact recording lengths.
const starts=[0]
for(let i=1;i<9;i++)starts.push(starts[i-1]+clips[i-1].duration+.32)
starts.push(2,4.4,12.25,12.25,15.5,21,
 35,41.5,45.3,49.6,53.5,
 83,92,96.8,103,142,164,
 92,99,103.4,119,153.4,
 119,128.8,178,179.7,181,184.6,185.6,
 197.6,204,206.2,209,212.2,218.4,220.3)
clips.forEach((c,i)=>c.at=starts[i])
export const times=[0,...[1,4,8].map(i=>starts[i]),0,2,12.25,20,20.6,21,30,35,41.5,45.3,49.6,79.5,83,92,99,103.4,108.3,118,119,119,128.8,176.5,181,185.6,186.5,189.6,194.6,206.6,196,197.6,204,206.2,209,212.2,218.4,220.3,222.3,227.3,232.3,234]
export function soundtrack(beats){
 const ctx=new AudioContext({sampleRate:44100})
 const master=ctx.createGain(),meter=ctx.createAnalyser()
 master.gain.value=.76;master.connect(meter).connect(ctx.destination)
 const buses=Array.from({length:9},()=>{const g=ctx.createGain();g.gain.value=0;g.connect(master);return g})
 clips.find(c=>c.id==='V117-3').at=beats.find(b=>b.id==='6.5').t
 const ready=Promise.all(clips.filter(c=>c.wav).map(async c=>{
   const raw=atob(c.wav);delete c.wav
   const bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   c.buffer=await ctx.decodeAudioData(bytes.buffer)
   if(Math.abs(c.duration-c.buffer.duration)>.001)throw Error(c.id)
 }))
 let allowed=new Set(),base=0,anchor=0,rate=0,sources=[],revision=0
 function sync(t,speed){
   if(rate===speed&&Math.abs(base+(ctx.currentTime-anchor)*rate-t)<.001)return
   for(const node of sources)node.stop()
   sources=[];base=t;anchor=ctx.currentTime;rate=speed;revision++
   if(!rate)return
   for(const c of clips){
     if(!c.buffer||!allowed.has(c.id)||c.at+c.duration<=t)continue
     const node=ctx.createBufferSource()
     node.buffer=c.buffer;node.playbackRate.value=rate;node.connect(buses[c.n])
     node.start(anchor+Math.max(0,c.at-t)/rate,Math.max(0,t-c.at))
     sources.push(node)
   }
 }
 return {choose(ids){sync(0,0);allowed=new Set(ids);revision++},clips,meter,ready,buses,get revision(){return revision},unlock:()=>ctx.resume(),
 tick(t,speed){
   if(speed!==rate||Math.abs(t-base)>.001&&rate===0)sync(t,speed)
   return base+(ctx.currentTime-anchor)*rate
 },seek(){rate=-1},
 mix(weights){buses.forEach((b,i)=>{
   if(b.last!==weights[i]){b.last=weights[i];b.gain.setTargetAtTime(weights[i],ctx.currentTime,.009)}
 })}
 }
}
