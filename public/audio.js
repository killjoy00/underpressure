// Original whimsical score: pizzicato-like plucks, marimba, cartoon bubbles, creaks and a soft implosion.
// Only visible depth and resolved events drive the sound. No information about hidden failure.
export class DiveAudio{
 constructor(){this.muted=localStorage.getItem("up-muted")==="1";this.haptics=localStorage.getItem("up-haptics")!=="0";this.step=0;this.noteAt=0;this.key="";this.few="";this.damage=-1;this.dive="";this.nextBubble=0;this.lastClock="";this.message=0}
 unlock(){if(this.muted)return;try{const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;if(!this.ctx){this.ctx=new A();this.bus=this.ctx.createGain();this.bus.gain.value=.44;const compressor=this.ctx.createDynamicsCompressor();compressor.threshold.value=-20;compressor.ratio.value=4;this.bus.connect(compressor);compressor.connect(this.ctx.destination);this.output=compressor;const n=this.ctx.sampleRate*2;this.noiseBuffer=this.ctx.createBuffer(1,n,this.ctx.sampleRate);const samples=this.noiseBuffer.getChannelData(0);for(let i=0;i<n;i++)samples[i]=Math.random()*2-1}if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{})}catch{}}
 mute(){this.muted=!this.muted;localStorage.setItem("up-muted",this.muted?"1":"0");if(this.bus)this.bus.gain.value=this.muted?0:.44;if(!this.muted)this.unlock()}
 vibration(){this.haptics=!this.haptics;localStorage.setItem("up-haptics",this.haptics?"1":"0")}
 buzz(p){if(this.haptics&&!document.hidden)try{navigator.vibrate?.(p)}catch{}}
 ready(){return !this.muted&&this.ctx?.state==="running"}
 tone(f,d=.16,v=.12,type="triangle",delay=0,end=f){if(!this.ready())return;const a=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),a+d);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),a+Math.min(.012,d*.25));g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);g.connect(this.bus);o.start(a);o.stop(a+d+.02)}
 noise(d=.12,v=.055,freq=650,delay=0,type="bandpass"){if(!this.ready())return;const a=this.ctx.currentTime+delay,s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=this.noiseBuffer;f.type=type;f.frequency.value=freq;f.Q.value=type==="bandpass"?2.7:.7;g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(v,a+.025);g.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(f);f.connect(g);g.connect(this.bus);s.start(a,Math.random()*.6);s.stop(a+d+.01)}
 pluck(f,v=.12,delay=0){this.tone(f,.21,v,"triangle",delay,f*.997);this.tone(f*2,.075,v*.18,"sine",delay)}
 bubble(delay=0,base=440){this.tone(base,.115,.10,"sine",delay,base*1.85);this.tone(base*.72,.07,.045,"triangle",delay+.085,base*1.3)}
 creak(stage=1){this.tone(112-stage*7,.25,.07+stage*.012,"triangle",0,48+stage*9);this.tone(285,.12,.045,"triangle",.06,150);this.noise(.18,.06,430);if(stage>=2){this.noise(.09,.07,1350,.11);this.bubble(.16,310)}if(stage>=3){this.tone(370,.25,.08,"triangle",.23,515);this.noise(.32,.045,900,.1)}}
 cue(k){switch(k){
 case "boom":this.tone(145,.48,.30,"triangle",0,29);this.noise(.54,.17,240,0,"lowpass");this.tone(590,.24,.11,"sine",.08,90);for(let i=0;i<5;i++)this.bubble(.17+i*.078,160+i*38);this.pluck(130,.13,.64);this.buzz([90,55,130]);break;
 case "escape":this.bubble(0,330);this.bubble(.095,510);this.pluck(784,.115,.19);this.noise(.24,.05,1400);this.buzz(35);break;
 case "few":this.pluck(392,.12);this.pluck(466,.13,.09);this.pluck(523,.14,.18);this.tone(196,.26,.11,"triangle",.18);break;
 case "duel":this.pluck(349,.15);this.pluck(349,.14,.11);this.pluck(523,.15,.22);this.tone(130,.31,.12,"triangle",.2);break;
 case "solo":[392,349,294,196].forEach((f,i)=>this.pluck(f,.16,i*.09));this.bubble(.39,320);this.buzz([25,40,50]);break;
 case "win":[392,494,587,784,659,784].forEach((f,i)=>this.pluck(f,.13,i*.115));this.buzz([35,55,35]);break;
 case "choice":this.tone(480,.06,.095,"triangle",0,670);break;
 case "react":this.bubble(0,610);break;
 case "dive":[262,330,392,523].forEach((f,i)=>this.pluck(f,.11,i*.075));this.bubble(.32,280);break;
 }}
 update(s){const dive=s.match+":"+s.round;if(dive!==this.dive){this.dive=dive;this.step=0;this.few="";this.damage=-1}
 const k=dive+":"+s.turn+":"+s.phase;if(k!==this.key){this.key=k;if(s.last?.imploded&&s.phase!=="dive")this.cue("boom");else if(s.last?.escaped?.length)this.cue("escape");else if(s.phase==="dive"&&s.turn===0)this.cue("dive");if(s.phase==="finished")this.cue("win")}
 const n=s.players.filter(p=>p.status==="aboard").length,few=s.phase==="dive"&&n>0&&n<=4?dive+":"+n:"";
 if(few&&few!==this.few)this.cue(n===1?"solo":n===2?"duel":"few");this.few=few;
 const latest=s.messages?.at(-1);if(latest&&latest.id!==this.message){this.message=latest.id;if(["wave","dance","heart","laugh","cheer"].includes(latest.code))this.bubble(0,620)}
 }
 tick(s,remain){if(!this.ready()||s.phase!=="dive"||document.hidden)return;const n=performance.now(),live=s.depth+Math.max(0,Math.min(1,1-remain/(s.deadline-s.started||6500)))*100,stress=Math.max(0,Math.min(1,(live-100)/600));const level=live>=650?4:live>=500?3:live>=350?2:live>=200?1:0;
 if(level!==this.damage){this.damage=level;if(level)this.creak(level)}
 const aboard=s.players.filter(p=>p.status==="aboard").length,final=aboard<=4,solo=aboard===1;
 if(n>this.nextBubble){this.nextBubble=n+Math.max(650,2300-stress*1250);this.bubble(0,220+Math.random()*180);if(stress>.48)this.noise(.20,.023+stress*.02,1000)}
 const interval=(solo?285:final?320:490)-stress*90;if(n-this.noteAt<interval)return;this.noteAt=n;
 const riffs=[[262,330,392,0,349,330,294,0,262,392,440,392,330,0,294,330],[196,233,294,0,262,294,233,0,196,294,349,294,233,0,220,233],[196,0,233,196,0,174,196,0,233,262,233,0,196,174,0,196]];
 const melody=solo?riffs[2]:final||stress>.65?riffs[1]:riffs[0],i=this.step++%melody.length;if(melody[i])this.pluck(melody[i],.105+(final?.025:0));if(i%4===0){this.pluck((solo?98:131)*(i%8===0?1:.75),.095);this.noise(.075,.025,180)}if(i%4===2)this.tone(1760,.07,.022,"sine");if(stress>.63&&i%4===1)this.tone(410,.14,.065,"triangle",0,560);
 if(remain<1450&&Math.ceil(remain/500)!==this.lastClock){this.lastClock=Math.ceil(remain/500);this.tone(960,.055,.105,"sine",0,760)}else if(remain>=1450)this.lastClock="";
 }
}
