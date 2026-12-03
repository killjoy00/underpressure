// Original sample-based, acoustic-inspired underwater score. No square waves, hard pings or alarms.
// Short hand-built resonant samples use rounded attacks, natural decays and filtered air/water texture.
const midi=n=>440*2**((n-69)/12);
function bank(ctx){
 const rate=ctx.sampleRate,rand=(()=>{let s=3917;return()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296*2-1})();
 function sample(seconds,fn){const b=ctx.createBuffer(1,Math.ceil(rate*seconds),rate),d=b.getChannelData(0);let low=0,slow=0;for(let i=0;i<d.length;i++){const t=i/rate,n=rand();low=low*.94+n*.06;slow=slow*.992+low*.008;const fade=Math.min(1,t/.009,(seconds-t)/.045);d[i]=Math.max(-.95,Math.min(.95,fn(t,low,slow,n)*fade))}return b}
 const mode=(f,t,decay,amp)=>amp*Math.sin(2*Math.PI*f*t)*Math.exp(-t/decay);
 return {
  mallet:sample(.85,(t,l)=>mode(261.626,t,.27,.63)+mode(261.626*3.996,t,.038,.11)+mode(261.626*9.03,t,.012,.025)+l*Math.exp(-t/.017)*.10),
  pluck:sample(.88,(t,l)=>mode(261.626,t,.29,.48)+mode(522.7,t,.12,.19)+mode(784.9,t,.06,.085)+mode(1048.1,t,.032,.035)+l*Math.exp(-t/.02)*.10),
  bass:sample(1.03,(t,l)=>mode(130.813,t,.36,.57)+mode(261.4,t,.22,.14)+mode(392.9,t,.09,.055)+l*Math.exp(-t/.025)*.045),
  wood:sample(.27,(t,l)=>mode(285,t,.055,.29)+mode(462,t,.036,.16)+mode(711,t,.015,.08)+l*Math.exp(-t/.027)*.22),
  bubble:sample(.31,(t,l)=>{const phase=2*Math.PI*(185*t+145*t*t+28*(1-Math.exp(-t*12)));return Math.sin(phase)*Math.sin(Math.PI*Math.min(1,t/.31))*.48*Math.exp(-t*6)+l*.16*Math.exp(-t*11)}),
  creak:sample(.7,(t,l,sl)=>{const env=Math.sin(Math.PI*t/.7)**1.6;return (Math.sin(2*Math.PI*(85*t+6*Math.sin(t*8)))*.13+l*.48+sl*.2)*env}),
  splash:sample(.74,(t,l,sl)=>{const e=(1-Math.exp(-t*48))*Math.exp(-t*4.7);return (l*.66+sl*.75+Math.sin(t*28)*l*.23)*e}),
  thump:sample(.85,(t,l,sl)=>Math.sin(2*Math.PI*(47*t+2.6*(1-Math.exp(-t*13))))*.58*Math.exp(-t*6)+l*.28*Math.exp(-t*9)+sl*.25*Math.exp(-t*4)),
  air:sample(1.15,(t,l,sl)=>{const e=Math.sin(Math.PI*t/1.15)**1.7;return (l*.38+sl*.45)*e})
 };
}
export class DiveAudio{
 constructor(){this.muted=localStorage.getItem("up-muted")==="1";this.haptics=localStorage.getItem("up-haptics")!=="0";this.reset()}
 reset(){this.step=0;this.noteAt=0;this.key="";this.few="";this.damage=-1;this.dive="";this.nextBubble=0;this.lastClock="";this.message=0;this.nextCreak=0;this.nextAir=0}
 unlock(){if(this.muted)return;try{const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;if(!this.ctx){
  this.ctx=new A();this.samples=bank(this.ctx);this.bus=this.ctx.createGain();this.bus.gain.value=.52;
  const filter=this.ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=2850;filter.Q.value=.45;this.bus.connect(filter);
  const compressor=this.ctx.createDynamicsCompressor();compressor.threshold.value=-19;compressor.ratio.value=3;compressor.attack.value=.018;compressor.release.value=.21;filter.connect(compressor);
  const conv=this.ctx.createConvolver(),wet=this.ctx.createGain(),rate=this.ctx.sampleRate,imp=this.ctx.createBuffer(2,Math.round(rate*.72),rate);
  for(let ch=0;ch<2;ch++){const d=imp.getChannelData(ch);let lo=0;for(let i=0;i<d.length;i++){lo=.76*lo+.24*(Math.random()*2-1);d[i]=lo*(1-i/d.length)**3*.24}}
  conv.buffer=imp;wet.gain.value=.12;filter.connect(conv);conv.connect(wet);wet.connect(compressor);compressor.connect(this.ctx.destination);
 }if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{})}catch{}}
 ready(){return !this.muted&&this.ctx?.state==="running"}
 mute(){this.muted=!this.muted;localStorage.setItem("up-muted",this.muted?"1":"0");if(this.bus)this.bus.gain.setTargetAtTime(this.muted?0:.52,this.ctx.currentTime,.025);if(!this.muted)this.unlock()}
 vibration(){this.haptics=!this.haptics;localStorage.setItem("up-haptics",this.haptics?"1":"0")}
 buzz(p){if(this.haptics&&!document.hidden)try{navigator.vibrate?.(p)}catch{}}
 play(name,pitch=1,volume=.1,delay=0){if(!this.ready()||!this.samples[name])return;const at=this.ctx.currentTime+delay,source=this.ctx.createBufferSource(),g=this.ctx.createGain();source.buffer=this.samples[name];source.playbackRate.value=pitch;g.gain.value=volume;source.connect(g);g.connect(this.bus);source.start(at);source.onended=()=>{source.disconnect();g.disconnect()}}
 note(midiNote,volume=.15,delay=0,kind="mallet"){this.play(kind,midi(midiNote)/(kind==="bass"?130.813:261.626),volume,delay)}
 phrase(notes,beat=.14,volume=.15,kind="mallet"){notes.forEach((n,i)=>{if(n)this.note(n,volume*(i===0?1:.86),i*beat,kind)})}
 bubble(pitch=1,delay=0,v=.14){this.play("bubble",pitch,v,delay)}
 creak(stage){this.play("creak",.85+stage*.07,.15+stage*.018);this.play("wood",.67,.10,.13);if(stage>=2){this.bubble(.83,.20,.11);this.play("splash",1.2,.09,.23)}if(stage>=3)this.play("wood",.86,.09,.39)}
 cue(k){switch(k){
 case "boom":this.play("thump",.87,.47);this.play("splash",.82,.28,.06);[.63,.91,1.13,.75].forEach((x,i)=>this.bubble(x,.13+i*.09,.15));this.note(45,.19,.34,"bass");this.buzz([75,55,100]);break;
 case "escape":this.play("splash",1.4,.11);this.bubble(1.08,0,.21);this.bubble(1.46,.10,.15);this.phrase([67,72,76],.085,.17);this.buzz(25);break;
 case "bonus":this.phrase([72,76,79],.13,.16,"mallet");this.bubble(1.15,.35,.10);break;
 case "few":this.phrase([64,67,69,72],.15,.20,"pluck");this.note(48,.13,0,"bass");break;
 case "duel":this.phrase([60,63,67],.18,.17,"mallet");this.play("wood",.83,.12,.32);break;
 case "solo":this.phrase([67,65,64,60],.21,.18,"pluck");this.bubble(.9,.7,.13);this.buzz([20,35,45]);break;
 case "win":this.phrase([60,64,67,72,76,79],.14,.22,"mallet");this.note(48,.20,0,"bass");this.note(55,.15,.45,"bass");this.buzz([30,50,30]);break;
 case "escapeChoice":this.bubble(1.25,0,.15);break;
 case "stayChoice":case "choice":this.play("wood",.96,.15);this.note(57,.11,.035,"pluck");break;
 case "react":this.bubble(1.32,0,.10);break;
 case "dive":this.phrase([55,60,64,67],.135,.17,"pluck");this.note(48,.14,.02,"bass");this.bubble(.75,.45,.11);break;
 }}
 update(s,id){const dive=s.match+":"+s.round;if(dive!==this.dive){this.dive=dive;this.step=0;this.few="";this.damage=-1;this.lastClock=""}
 const k=dive+":"+s.turn+":"+s.phase;if(k!==this.key){this.key=k;if(s.last?.imploded&&s.phase!=="dive")this.cue("boom");else if(s.last?.escaped?.length)this.cue("escape");else if(s.phase==="dive"&&s.turn===0)this.cue("dive");if(s.phase==="finished")this.cue("win");if(s.last?.bonuses?.some(b=>b.id===id))this.cue("bonus")}
 const n=s.players.filter(p=>p.status==="aboard").length,few=s.phase==="dive"&&n>0&&n<=4?dive+":"+n:"";if(few&&few!==this.few)this.cue(n===1?"solo":n===2?"duel":"few");this.few=few;
 const m=s.messages?.at(-1);if(m&&m.id!==this.message){this.message=m.id;if(["wave","dance","heart","laugh","cheer"].includes(m.code))this.bubble(1.5,0,.08)}
 }
 tick(s,remain,id){if(!this.ready()||s.phase!=="dive"||document.hidden)return;const now=performance.now(),live=s.depth+Math.max(0,Math.min(1,1-remain/(s.deadline-s.started||6500)))*100,stress=Math.max(0,Math.min(1,(live-100)/600)),level=live>=650?4:live>=500?3:live>=350?2:live>=200?1:0;
 if(level!==this.damage){this.damage=level;if(level)this.creak(level)}
 if(now>this.nextCreak&&level>=2){this.nextCreak=now+4100-stress*1600;this.play("creak",.83+stress*.2,.09+stress*.07);this.play("splash",1.2,.055,.13)}
 if(now>this.nextBubble){this.nextBubble=now+2300-stress*1200+Math.random()*600;this.bubble(.7+Math.random()*.44,0,.08)}
 if(now>this.nextAir){this.nextAir=now+1700;this.play("air",.85,.10)}
 const n=s.players.filter(p=>p.status==="aboard").length,solo=n===1,few=n>0&&n<=4;
 const rescued=s.players.some(p=>p.id===id&&p.status==="escaped");if(rescued){if(now-this.noteAt>490){this.noteAt=now;const tune=[60,64,67,72,69,67,64,67];this.note(tune[this.step++%tune.length],.13,0,"mallet");if(this.step%4===0)this.note(48,.11,0,"bass")}return;}
 const clock=remain<1600?Math.ceil(remain/550):-1;if(clock>=0&&clock!==this.lastClock){this.lastClock=clock;this.play("wood",clock===1?1.25:1.04,.16)}else if(clock<0)this.lastClock="";
 const interval=(solo?340:few?385:470)-stress*45;if(now-this.noteAt<interval)return;this.noteAt=now;
 // A gentle 6/8-like lilt. Short bass notes and soft wood replace regular electronic clicks.
 const lines=[[60,64,67,0,69,67,64,0,62,65,69,0,67,65,62,0,60,64,67,0,72,71,67,0],[57,60,64,0,65,64,60,0,55,59,62,0,64,62,59,0,57,60,64,0,67,65,64,0],[57,0,60,64,0,60,55,0,59,62,0,59,53,0,57,60,0,57,55,0,59,62,0,59]];
 const line=solo?lines[2]:few||stress>.65?lines[1]:lines[0],i=this.step++%line.length;
 if(line[i])this.note(line[i],(i%6===0?.19:.13)+(few?.025:0),0,i%3===1?"pluck":"mallet");
 if(i%6===0){const roots=solo?[45,43,41,43]:few?[45,43,45,43]:[48,50,48,43];this.note(roots[Math.floor(i/6)%4],.18,0,"bass");this.play("wood",.8,.05)}
 if(i%6===3)this.play("wood",.94,.055);
 if(i%6===4&&!solo)this.note((line[i]||64)-12,.06,.05,"pluck");
 }
}
