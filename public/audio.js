// Actual recorded CC0 nylon guitar and upright piano. Four short original foley clips.
// Quiet low-frequency motor/ballast ambience while descending; recorded cues remain primary.
const bank={ "guitar-low":[48,"mp3"],"guitar-mid":[60,"mp3"],"guitar-high":[67,"mp3"],"piano-low":[48,"mp3"],"piano-mid":[60,"mp3"],"piano-high":[72,"mp3"],wood:[0,"wav"],bubble:[0,"wav"],creak:[0,"wav"],thump:[0,"wav"]};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Sparse single-instrument phrases, intentionally including long rests.
const scores={
 explore:{beat:.76,notes:[60,0,64,67,0,0,64,0,62,0,65,69,0,0,67,0,60,0,64,67,0,0,62,0,55,0,59,62,0,0,60,0]},
 few:{beat:.68,notes:[57,0,60,64,0,0,60,0,55,0,59,62,0,0,57,0]},
 solo:{beat:.83,notes:[53,0,0,57,0,60,0,0,55,0,0,59,0,57,0,0]},
 party:{beat:.78,notes:[60,0,64,67,0,0,72,0,65,0,69,67,0,0,64,0]}
};
export class DiveAudio{
 constructor(){this.muted=localStorage.getItem("up-muted")==="1";this.haptics=localStorage.getItem("up-haptics")!=="0";this.samples={};this.voices=new Map();this.reset()}
 reset(){this.step=0;this.noteAt=0;this.dive="";this.lastEvent="";this.phase="";this.damage=-1;this.clockKey="";this.mode="";this.quietUntil=0;this.priorityUntil=0;this.lastInput=-Infinity;this.motionTurn="";this.setMotor(0,100);this.stopVoices()}
 stopVoices(fade=0){for(const [v,g] of this.voices||[])try{if(fade&&this.ctx){const t=this.ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.012);v.stop(t+fade)}else v.stop()}catch{}this.voices?.clear()}
 unlock(){if(this.muted)return;try{const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;if(!this.ctx){
  this.ctx=new A();this.bus=this.ctx.createGain();this.bus.gain.value=.58;
  this.music=this.ctx.createGain();this.music.gain.value=.42;this.fx=this.ctx.createGain();this.fx.gain.value=.46;this.music.connect(this.bus);this.fx.connect(this.bus);
  const filter=this.ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=2400;filter.Q.value=.5;this.bus.connect(filter);
  this.motorGain=this.ctx.createGain();this.motorGain.gain.value=0;this.motorGain.connect(this.bus);this.motor=this.ctx.createOscillator();this.motor.type="sine";this.motor.frequency.value=47;this.motor.connect(this.motorGain);this.motor.start();
  const compressor=this.ctx.createDynamicsCompressor();compressor.threshold.value=-17;compressor.ratio.value=2.4;compressor.attack.value=.035;compressor.release.value=.25;filter.connect(compressor);compressor.connect(this.ctx.destination);
  this.loading=Promise.all(Object.entries(bank).map(async([key,[root,ext]])=>{try{const r=await fetch(new URL("./sounds/"+key+"."+ext,import.meta.url));if(!r.ok)throw Error(r.status);const data=await this.ctx.decodeAudioData(await r.arrayBuffer());let peak=.02;for(let ch=0;ch<data.numberOfChannels;ch++){const d=data.getChannelData(ch);for(let i=0;i<Math.min(d.length,data.sampleRate*1.5);i++)peak=Math.max(peak,Math.abs(d[i]))}this.samples[key]={data,root,normal:Math.min(6,.72/peak)}}catch(e){console.warn("Sound asset unavailable:",key,String(e))}})).then(()=>{this.loaded=Object.keys(this.samples).length;document.documentElement.dataset.audioSamples=String(this.loaded)})
 }if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{})}catch{}}
 setMotor(level,depth){if(!this.motorGain||!this.ctx)return;const t=this.ctx.currentTime;if(level===0&&this.lastMotorLevel===0)return;if(level!==0&&this.lastMotorLevel>0&&t-(this.lastMotorAt||0)<.08)return;this.lastMotorAt=t;this.lastMotorLevel=level;this.motorGain.gain.setTargetAtTime(this.muted?0:level,t,.22);this.motor.frequency.setTargetAtTime(49-clamp((depth-100)/700,0,1)*17,t,.28)}
 ready(){return !this.muted&&this.ctx?.state==="running"}
 mute(){this.muted=!this.muted;localStorage.setItem("up-muted",this.muted?"1":"0");if(this.bus)this.bus.gain.setTargetAtTime(this.muted?0:.58,this.ctx.currentTime,.035);if(this.muted){this.setMotor(0,100);this.stopVoices()}else this.unlock()}
 vibration(){this.haptics=!this.haptics;localStorage.setItem("up-haptics",this.haptics?"1":"0")}
 buzz(p){if(this.haptics&&!document.hidden)try{navigator.vibrate?.(p)}catch{}}
 play(key,pitch=1,volume=.15,delay=0,length=.9){
  const q=this.samples[key];if(!this.ready()||!q||this.voices.size>=4)return;
  const at=this.ctx.currentTime+Math.max(0,delay),source=this.ctx.createBufferSource(),gain=this.ctx.createGain(),instrument=q.root>0;
  source.buffer=q.data;source.playbackRate.value=clamp(pitch,.55,1.85);const dur=Math.min(q.data.duration/source.playbackRate.value,instrument?length:2),release=Math.min(.23,dur*.36),amp=q.normal*volume;
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(amp,at+Math.min(.016,dur*.12));gain.gain.setValueAtTime(amp*.88,at+Math.max(.018,dur-release));gain.gain.exponentialRampToValueAtTime(.0001,at+dur);
  source.connect(gain);gain.connect(instrument?this.music:this.fx);this.voices.set(source,gain);source.start(at);source.stop(at+dur+.015);source.onended=()=>{this.voices.delete(source);source.disconnect();gain.disconnect()}
 }
 note(n,vol=.22,delay=0,kind="guitar",length=.8){const names=Object.keys(bank).filter(k=>k.startsWith(kind+"-")),key=names.reduce((best,k)=>Math.abs(bank[k][0]-n)<Math.abs(bank[best][0]-n)?k:best,names[0]);this.play(key,2**((n-bank[key][0])/12),vol,delay,length)}
 // Only one audible phrase at a time. A decision/result interrupts the music;
 // smaller visual events and remote emotes cannot pile up on top of it.
 beginCue(ms,priority=false){const now=performance.now();if(!priority&&now<this.priorityUntil)return false;this.stopVoices(.055);this.quietUntil=now+ms;this.noteAt=Math.max(this.noteAt,this.quietUntil);if(priority)this.priorityUntil=this.quietUntil;return true}
 phrase(notes,beat=.38,vol=.28,kind="guitar"){notes.forEach((n,i)=>this.note(n,vol*(i===0?1:.84),.065+i*beat,kind,beat-.045))}
 cue(k){
  const now=performance.now();
  // Reactions are visual only, including the local player's reaction button.
  if(k==="react"||k==="few"||k==="duel"||k==="solo"||k==="dive")return;
  if(k==="stayChoice"||k==="escapeChoice"||k==="choice"){
   if(now-this.lastInput<350||!this.beginCue(390))return;
   this.lastInput=now;this.play("wood",.88,.19,.06);return;
  }
  if(k==="clock"){if(this.beginCue(420))this.play("wood",.94,.19,.06);return}
  if(k==="creak"){if(this.beginCue(680))this.play("creak",.80,.15,.06);return}
  if(k==="boom"){this.beginCue(1180,true);this.play("thump",.94,.42,.06);this.buzz([75,55,100]);return}
  if(k==="escape"){this.beginCue(820,true);this.play("bubble",1.04,.25,.06);this.buzz(25);return}
  if(k==="bonus"){this.beginCue(1250,true);this.phrase([64,72],.40,.30,"guitar");return}
  if(k==="win"){this.beginCue(2100,true);this.phrase([60,64,67,72],.39,.31,"piano");this.buzz([30,50,30]);return}
  if(k==="otherEscape"){if(now>=this.quietUntil&&this.beginCue(560))this.play("bubble",.85,.12,.06)}
 }
 update(s,id){
  const dive=s.match+":"+s.round,now=performance.now();if(dive!==this.dive){this.dive=dive;this.step=0;this.damage=-1;this.clockKey="";this.lastEvent="";this.mode="";this.stopVoices(.055);this.quietUntil=now+380;this.priorityUntil=0}
  const event=s.last?[dive,s.last.depth,s.last.at,s.last.imploded].join(":"):"",isNew=event&&event!==this.lastEvent;
  // Select exactly one outcome sound, not escape + bonus + implosion + survivor sting.
  // On the final result use the single victory flourish; gameplay visuals show every outcome.
  if(s.phase==="finished"&&this.phase!=="finished")this.cue("win");
  else if(isNew){if(s.last.bonuses?.some(b=>b.id===id))this.cue("bonus");else if(s.last.escaped?.includes(id))this.cue("escape");else if(s.last.imploded)this.cue("boom");else if(s.last.escaped?.length)this.cue("otherEscape")}
  if(event)this.lastEvent=event;
  if(this.phase==="dive"&&s.phase!=="dive"&&!isNew&&s.phase!=="finished")this.stopVoices(.055);
  if(s.phase!=="dive")this.setMotor(0,100);
  this.phase=s.phase;
 }
 tick(s,remain,id){
  if(!this.ready()||s.phase!=="dive"||document.hidden){this.setMotor(0,100);return;}
  const now=performance.now(),me=s.players.find(p=>p.id===id),aboard=s.players.filter(p=>p.status==="aboard").length,party=me?.status==="escaped";
  const live=s.depth+clamp(1-remain/(s.deadline-s.started||6500),0,1)*100,level=live>=650?4:live>=500?3:live>=350?2:live>=200?1:0;
  const moving=me?.status==="aboard";const f=clamp(1-remain/(s.deadline-s.started||6500),0,1);this.setMotor(moving?.018+.024*Math.sin(Math.PI*clamp(f/.30,0,1)):0,live);
  const mode=party?"party":aboard===1?"solo":aboard<=4||level>=3?"few":"explore",score=scores[mode];
  if(mode!==this.mode){this.mode=mode;this.step=0;this.noteAt=Math.max(this.quietUntil,now+400)}
  // One gentle knock in the last second, only if the local diver has not chosen.
  // Mark all transitions even while a result cue owns the audio, so nothing queues up.
  const clockKey=this.dive+":"+s.turn;
  // A quiet approach cue once per checkpoint; never interrupt a resolved outcome.
  if(moving&&this.motionTurn!==clockKey){this.motionTurn=clockKey;if(f<.25&&now>=this.priorityUntil&&now>=this.quietUntil&&this.beginCue(300))this.play("bubble",.72,.11,.02);}
  if(me?.status==="aboard"&&remain<=1100&&this.clockKey!==clockKey){this.clockKey=clockKey;if(!s.ownChoice?.choice&&now>=this.quietUntil)this.cue("clock")}
  if(level!==this.damage){const prior=this.damage;this.damage=level;if(me?.status==="aboard"&&prior>=0&&level>=2&&level>prior&&remain>1600&&now>=this.quietUntil)this.cue("creak")}
  if(now<this.quietUntil||now<this.noteAt)return;
  const i=this.step++%score.notes.length,n=score.notes[i];this.noteAt=now+score.beat*1000;
  // One plucked note; no accompaniment, percussion bed, stacked chord, or ambient layer.
  if(n)this.note(n-(party?0:level>=3?12:level>=1?5:0),i%8===0?.24:.19,0,"guitar",score.beat*.76);
 }
}
