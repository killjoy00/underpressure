// Actual recorded CC0 nylon guitar and upright piano. Four short original foley clips.
// No continuous noise, waves, air loops, periodic splash effects, synth pings or alarm oscillators.
const bank={ "guitar-low":[48,"mp3"],"guitar-mid":[60,"mp3"],"guitar-high":[67,"mp3"],"piano-low":[48,"mp3"],"piano-mid":[60,"mp3"],"piano-high":[72,"mp3"],wood:[0,"wav"],bubble:[0,"wav"],creak:[0,"wav"],thump:[0,"wav"]};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const scores={
 explore:{beat:.39,melody:[60,64,67,0,69,67,64,0,62,65,69,0,67,65,62,0,60,64,67,0,71,69,67,0,65,64,62,0,64,67,60,0],chords:[[48,55,64],[50,57,65],[48,55,64],[43,50,62]]},
 few:{beat:.32,melody:[57,60,64,0,65,64,60,0,55,59,62,0,64,62,59,0,57,60,64,0,67,65,64,0,62,60,57,0,59,62,55,0],chords:[[45,52,60],[43,50,59],[45,52,60],[43,50,62]]},
 solo:{beat:.29,melody:[57,0,60,64,0,60,55,0,59,62,0,59,53,0,57,60,0,57,55,0,59,62,0,59,57,0,60,64,0,62,57,0],chords:[[45,52,60],[43,50,59],[41,48,57],[43,50,59]]},
 party:{beat:.43,melody:[60,64,67,0,72,69,67,0,65,69,72,0,67,65,64,0,60,64,67,0,74,72,69,0,67,64,62,0,64,67,60,0],chords:[[48,55,64],[53,60,69],[48,55,64],[43,50,62]]}
};
export class DiveAudio{
 constructor(){this.muted=localStorage.getItem("up-muted")==="1";this.haptics=localStorage.getItem("up-haptics")!=="0";this.samples={};this.voices=new Set();this.reset()}
 reset(){this.step=0;this.noteAt=0;this.dive="";this.lastEvent="";this.phase="";this.few="";this.damage=-1;this.lastClock=-1;this.message=0;this.mode="";this.nextBubble=0;this.nextCreak=0;this.stopVoices()}
 stopVoices(){for(const v of this.voices||[])try{v.stop()}catch{}this.voices?.clear()}
 unlock(){if(this.muted)return;try{const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;if(!this.ctx){
  this.ctx=new A();this.bus=this.ctx.createGain();this.bus.gain.value=.68;
  this.music=this.ctx.createGain();this.music.gain.value=.56;this.fx=this.ctx.createGain();this.fx.gain.value=.63;this.music.connect(this.bus);this.fx.connect(this.bus);
  const filter=this.ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=2400;filter.Q.value=.5;this.bus.connect(filter);
  const compressor=this.ctx.createDynamicsCompressor();compressor.threshold.value=-17;compressor.ratio.value=2.4;compressor.attack.value=.035;compressor.release.value=.25;filter.connect(compressor);compressor.connect(this.ctx.destination);
  this.loading=Promise.all(Object.entries(bank).map(async([key,[root,ext]])=>{try{const r=await fetch(new URL("./sounds/"+key+"."+ext,import.meta.url));if(!r.ok)throw Error(r.status);const data=await this.ctx.decodeAudioData(await r.arrayBuffer());let peak=.02;for(let ch=0;ch<data.numberOfChannels;ch++){const d=data.getChannelData(ch);for(let i=0;i<Math.min(d.length,data.sampleRate*1.5);i++)peak=Math.max(peak,Math.abs(d[i]))}this.samples[key]={data,root,normal:Math.min(6,.72/peak)}}catch(e){console.warn("Sound asset unavailable:",key,String(e))}})).then(()=>{this.loaded=Object.keys(this.samples).length;document.documentElement.dataset.audioSamples=String(this.loaded)})
 }if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{})}catch{}}
 ready(){return !this.muted&&this.ctx?.state==="running"}
 mute(){this.muted=!this.muted;localStorage.setItem("up-muted",this.muted?"1":"0");if(this.bus)this.bus.gain.setTargetAtTime(this.muted?0:.68,this.ctx.currentTime,.035);if(this.muted)this.stopVoices();else this.unlock()}
 vibration(){this.haptics=!this.haptics;localStorage.setItem("up-haptics",this.haptics?"1":"0")}
 buzz(p){if(this.haptics&&!document.hidden)try{navigator.vibrate?.(p)}catch{}}
 play(key,pitch=1,volume=.15,delay=0,length=.9){
  const q=this.samples[key];if(!this.ready()||!q||this.voices.size>48)return;
  const at=this.ctx.currentTime+Math.max(0,delay),source=this.ctx.createBufferSource(),gain=this.ctx.createGain(),instrument=q.root>0;
  source.buffer=q.data;source.playbackRate.value=clamp(pitch,.55,1.85);const dur=Math.min(q.data.duration/source.playbackRate.value,instrument?length:2),release=Math.min(.23,dur*.36),amp=q.normal*volume;
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(amp,at+Math.min(.016,dur*.12));gain.gain.setValueAtTime(amp*.88,at+Math.max(.018,dur-release));gain.gain.exponentialRampToValueAtTime(.0001,at+dur);
  source.connect(gain);gain.connect(instrument?this.music:this.fx);this.voices.add(source);source.start(at);source.stop(at+dur+.015);source.onended=()=>{this.voices.delete(source);source.disconnect();gain.disconnect()}
 }
 note(n,vol=.22,delay=0,kind="guitar",length=.8){const names=Object.keys(bank).filter(k=>k.startsWith(kind+"-")),key=names.reduce((best,k)=>Math.abs(bank[k][0]-n)<Math.abs(bank[best][0]-n)?k:best,names[0]);this.play(key,2**((n-bank[key][0])/12),vol,delay,length)}
 phrase(notes,beat=.15,vol=.25,kind="piano"){notes.forEach((n,i)=>this.note(n,vol*(i===0?1:.84),i*beat,kind,.74))}
 bubble(pitch=1,delay=0,v=.18){this.play("bubble",pitch,v,delay)}
 creak(stage){this.play("creak",.80+stage*.055,.12+stage*.023);if(stage>=2)this.play("wood",.78,.09,.14);if(stage>=3)this.bubble(.77,.23,.11)}
 cue(k){switch(k){
 case "boom":this.play("thump",.94,.48);this.bubble(.66,.19,.20);this.note(45,.25,.09,"piano",.78);this.note(53,.18,.37,"guitar",.48);this.buzz([75,55,100]);break;
 case "escape":this.bubble(1.09,0,.28);this.phrase([64,67,72],.105,.28,"piano");this.buzz(25);break;
 case "bonus":this.phrase([72,76,79],.14,.28,"guitar");break;
 case "few":this.phrase([64,67,69],.16,.23,"guitar");break;
 case "duel":this.phrase([60,63,67],.18,.23,"piano");break;
 case "solo":this.phrase([67,65,64,60],.20,.25,"guitar");this.buzz([20,35,45]);break;
 case "win":this.phrase([60,64,67,72,76,79],.14,.34,"piano");this.note(48,.29,0,"guitar",1.3);this.note(55,.23,.44,"guitar",1.05);this.buzz([30,50,30]);break;
 case "escapeChoice":this.bubble(1.07,0,.19);break;
 case "stayChoice":case "choice":this.play("wood",.94,.18);this.note(57,.20,.04,"guitar",.4);break;
 case "react":this.bubble(1.19,0,.12);break;
 case "dive":this.phrase([55,60,64,67],.15,.24,"guitar");this.note(48,.21,0,"piano",1.05);break;
 }}
 update(s,id){const dive=s.match+":"+s.round;if(dive!==this.dive){this.dive=dive;this.step=0;this.few="";this.damage=-1;this.lastClock=-1;this.lastEvent="";this.mode="";this.nextCreak=performance.now()+5000}
 const event=s.last?[dive,s.last.depth,s.last.at,s.last.imploded].join(":"):"";if(event&&event!==this.lastEvent){if(s.last.imploded)this.cue("boom");else if(s.last.escaped?.length)this.cue("escape");if(s.last.bonuses?.some(b=>b.id===id))this.cue("bonus");this.lastEvent=event}
 if(s.phase!==this.phase||s.phase==="dive"&&s.turn===0&&this.mode===""){if(s.phase==="dive"&&s.turn===0&&this.phase!=="dive")this.cue("dive");if(s.phase==="finished"&&this.phase!=="finished")this.cue("win");this.phase=s.phase}
 const n=s.players.filter(p=>p.status==="aboard").length,party=s.players.some(p=>p.id===id&&p.status==="escaped"),few=s.phase==="dive"&&!party&&n>0&&n<=4?dive+":"+n:"";if(few&&few!==this.few)this.cue(n===1?"solo":n===2?"duel":"few");this.few=few;
 const m=s.messages?.at(-1);if(m&&m.id!==this.message){this.message=m.id;if(m.player!==id&&["wave","dance","heart","laugh","cheer"].includes(m.code))this.bubble(1.12,0,.09)}
 }
 tick(s,remain,id){if(!this.ready()||s.phase!=="dive"||document.hidden)return;const now=performance.now(),live=s.depth+clamp(1-remain/(s.deadline-s.started||6500),0,1)*100,level=live>=650?4:live>=500?3:live>=350?2:live>=200?1:0,n=s.players.filter(p=>p.status==="aboard").length,party=s.players.some(p=>p.id===id&&p.status==="escaped");
 const mode=party?"party":n===1?"solo":n<=4||level>=3?"few":"explore",score=scores[mode];
 if(mode!==this.mode){this.mode=mode;this.step=0;this.noteAt=now+75}
 if(!party){
  // Depth transitions only. No periodic wind, waves, splashes, or noise textures.
  if(level!==this.damage){this.damage=level;if(level)this.creak(level)}
  const clock=remain<1450?Math.ceil(remain/520):-1;if(clock>=0&&clock!==this.lastClock){this.lastClock=clock;this.play("wood",clock===1?1.08:.95,.17)}else if(clock<0)this.lastClock=-1
 }
 if(now<this.noteAt)return;
 const i=this.step++%score.melody.length,bar=Math.floor(i/8),beat=i%8,chord=score.chords[bar];this.noteAt=now+score.beat*1000*(beat%2===0?1.08:.92);
 // Warm little chamber-music arrangement, gently swung: plucked guitar bass, piano melody,
 // an occasional offbeat guitar chord; never a ticking electronic ostinato.
 if(score.melody[i])this.note(score.melody[i],beat===0?.32:beat===4?.27:.23,0,beat===2||beat===6?"guitar":"piano",beat===4?.96:.67);
 if(beat===0)this.note(chord[0],.30,0,"guitar",1.36);
 if(beat===3||beat===6){this.note(chord[1],.18,.025,"guitar",.78);this.note(chord[2],.12,.073,"guitar",.70)}
 if(beat===4)this.note(chord[0]+7,.20,0,"guitar",.85);
 }
}
