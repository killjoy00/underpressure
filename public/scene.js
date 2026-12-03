// Original procedural cutaway art; rendering is derived only from public snapshots.
const PALETTE=["#f6bc59","#68d7c8","#ee8178","#a99be7","#73c3f2","#eb9ac6","#a4d875","#f5e17a"];
export function crewColor(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return PALETTE[h%PALETTE.length]}
export function zoneName(d){return d>=600?"CRUSH ZONE":d>=400?"MIDNIGHT ZONE":d>=200?"TWILIGHT ZONE":"SUNLIT WATERS"}
export function eventKey(s){return s.last? [s.match,s.round,s.last.depth,s.last.at,s.last.imploded].join(":"):""}
export function visibleCrew(s,me){const aboard=s.players.filter(p=>p.status==="aboard"||s.phase==="lobby"&&p.status==="ready");return [...aboard].sort((a,b)=>(b.id===me)-(a.id===me)||a.id.localeCompare(b.id)).slice(0,8)}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function path(c,fill,stroke,width,fn){c.beginPath();fn(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function rect(c,x,y,w,h,r,fill,stroke,width=2){path(c,fill,stroke,width,p=>p.roundRect(x,y,w,h,r))}
function ellipse(c,x,y,rx,ry,fill,stroke,width=2){path(c,fill,stroke,width,p=>p.ellipse(x,y,rx,ry,0,0,Math.PI*2))}
function line(c,x1,y1,x2,y2,color,w=3){path(c,null,color,w,p=>{p.moveTo(x1,y1);p.lineTo(x2,y2)})}
function grad(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([n,color])=>g.addColorStop(n,color));return g}
function text(c,t,x,y,size,color="#e9fbff",align="center"){c.font="900 "+size+"px system-ui,sans-serif";c.textAlign=align;c.fillStyle=color;c.fillText(t,x,y)}
function pilot(c,x,y,color,scale,t,own=false,stress=0){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const bob=Math.sin(t*3+x*.02)*2;c.translate(0,bob);
 ellipse(c,0,35,28,6,"#00152288");
 rect(c,-22,0,44,35,12,color,"#192b3b",4);rect(c,-9,14,18,13,4,"#213e4e");rect(c,-5,17,10,4,2,"#e3f6f5");
 rect(c,-23,26,17,13,5,"#263e4d");rect(c,6,26,17,13,5,"#263e4d");
 rect(c,-30,4,11,25,5,color,"#203544",3);rect(c,19,4,11,25,5,color,"#203544",3);
 ellipse(c,0,-10,30,29,color,"#142938",4);ellipse(c,0,-10,23,20,"#23546c","#c0e2db",3);
 ellipse(c,-5,-16,13,9,"#87d5dc66");ellipse(c,-8,-10,3,stress>.5?5:3,"#f4fffe");ellipse(c,8,-10,3,stress>.5?5:3,"#f4fffe");
 if(stress>.5)ellipse(c,0,0,4,4,"#e3f8f5");else path(c,null,"#c6e6e7",2,p=>{p.arc(0,-2,6,.2,Math.PI-.2)});
 if(own){path(c,"#fff5c2",null,0,p=>{p.moveTo(-7,-48);p.lineTo(7,-48);p.lineTo(0,-40);p.closePath()});text(c,"YOU",0,-52,10,"#fff5c2")}
 c.restore();
}
function pod(c,x,y,scale,angle,color="#ffcf70"){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);path(c,"#c8e8e355",null,0,p=>{p.moveTo(-24,14);p.lineTo(0,60);p.lineTo(24,14);p.closePath()});rect(c,-18,-35,36,61,18,color,"#523b31",4);ellipse(c,0,-13,12,13,"#4baec3","#6d715c",3);rect(c,-13,12,26,7,3,"#85563b");c.restore()}
export class DiveScene{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d");this.motion=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??false;this.reset()}
 reset(){this.key="";this.pods=[];this.impact=-1e9;this.lastState=null;this.me=null;this.lastDraw=0;this.diveKey="";}
 receive(s,id){this.me=id;const d=s.match+":"+s.round;if(d!==this.diveKey){this.pods=[];this.impact=-1e9;this.diveKey=d}const k=eventKey(s);if(k&&k!==this.key){const now=performance.now();this.pods=s.last.escaped.slice(0,9).map((id,i)=>({start:now+i*65,x:215+i%5*125,color:crewColor(id),side:i%2?1:-1}));if(s.last.imploded)this.impact=now;}this.key=k;this.lastState=s}
 draw(s,fraction){
  const canvas=this.canvas,c=this.ctx;if(!c||!canvas.clientWidth||!canvas.clientHeight)return;
  const now=performance.now();if(now-this.lastDraw<30)return;this.lastDraw=now;
  const dpr=Math.min(2,globalThis.devicePixelRatio||1),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.setTransform(w/1000,0,0,h/600,0,0);c.clearRect(0,0,1000,600);
  const t=this.motion?0:now/1000,depth=s.phase==="dive"?s.depth+fraction*100:s.depth,stress=clamp((depth-120)/600),pulse=this.motion?.5:(Math.sin(t*5)+1)/2;
  c.fillStyle=grad(c,0,0,0,600,[[0,"#"+[Math.round(37-25*stress),Math.round(135-100*stress),Math.round(160-98*stress)].map(n=>n.toString(16).padStart(2,"0")).join("")],[.5,"#0a3550"],[1,"#04101f"]]);c.fillRect(0,0,1000,600);
  // Parallax beams, current particles, distant shoals and rock silhouettes.
  for(let i=0;i<5;i++){const x=i*250-200+Math.sin(t*.18+i)*30;path(c,"rgba(147,238,222,"+(.065*(1-stress)) +")",null,0,p=>{p.moveTo(x,0);p.lineTo(x+65,0);p.lineTo(x+480,600);p.lineTo(x+270,600);p.closePath()})}
  for(let i=0;i<58;i++){const x=(i*173.7)%1000,y=((i*73-t*(17+i%5*8))%650+650)%650;ellipse(c,x,y,1+i%4,1+i%4,"#c9f5f5"+(i%3===0?"55":"24"))}
  for(let i=0;i<8;i++){const x=((i*137+t*17)%1150)-75,y=100+i%3*38;path(c,"#92ccdb35",null,0,p=>{p.ellipse(x,y,12,5,0,0,Math.PI*2);p.moveTo(x-9,y);p.lineTo(x-22,y-8);p.lineTo(x-22,y+8);p.closePath()})}
  for(let i=0;i<7;i++){const x=i*174-45;path(c,"#071d2d",null,0,p=>{p.moveTo(x,600);p.lineTo(x+25,510+Math.sin(i*9)*30);p.lineTo(x+70,550+Math.cos(i)*20);p.lineTo(x+120,475+Math.sin(i*3)*45);p.lineTo(x+180,600);p.closePath()})}
  const failed=s.last?.imploded&&s.phase!=="dive",age=(now-this.impact)/1000;
  if(!failed||age<.32){
  c.save();const drift=this.motion?0:Math.sin(t*1.6)*5;const shake=!this.motion&&stress>.48?Math.sin(t*35)*stress*3:0;c.translate(0,drift+shake);
  // Heavy capsule silhouette, fins, conning tower, beacon and propeller.
  ellipse(c,500,488,345,19,"#030c17aa");
  path(c,"#bd7740","#142938",7,p=>{p.moveTo(168,256);p.lineTo(85,205);p.lineTo(66,318);p.lineTo(171,342);p.closePath()});
  path(c,"#d69b4f","#172c3c",7,p=>{p.moveTo(822,254);p.lineTo(915,196);p.lineTo(935,350);p.lineTo(830,326);p.closePath()});
  rect(c,432,104,133,72,18,grad(c,432,104,432,176,[[0,"#ffdc85"],[1,"#be793c"]]),"#1a2e3c",7);rect(c,470,66,24,52,7,"#e0b969","#1a2e3c",5);rect(c,470,61,54,15,6,"#ebc86f","#1a2e3c",4);
  ellipse(c,543,102,11,12,stress>.5?"#ff7960":"#b5f5e3","#31424a",4);
  rect(c,125,151,750,309,150,grad(c,0,151,0,460,[[0,"#ffe5a0"],[.22,"#efbc55"],[.72,"#c7883f"],[1,"#805333"]]),"#102332",10);
  rect(c,145,174,710,263,128,"#ab713b","#734c34",4);
  // Cutaway interior clips all cabin detail, leaving a chunky brass rim.
  c.save();c.beginPath();c.roundRect(165,191,670,230,112);c.clip();
  c.fillStyle=grad(c,0,190,0,421,[[0,"#1b3c50"],[.52,"#2b5867"],[1,"#102b3f"]]);c.fillRect(165,191,670,230);
  for(let i=0;i<6;i++){const x=170+i*133;rect(c,x,189,14,230,5,"#102b3c");line(c,x+12,194,x+12,415,"#5c7c79",3)}
  // Triple pressure windows with moving light.
  for(let i=0;i<3;i++){const x=323+i*175;ellipse(c,x,257,57,51,"#0b2437","#c1924d",9);ellipse(c,x,257,47,42,grad(c,x-30,225,x+30,295,[[0,"#7bced0"],[.4,"#31839c"],[1,"#0b3557"]]),"#203d4e",4);for(let j=0;j<5;j++){const y=224+((j*17-t*22)%68+68)%68;ellipse(c,x-24+j*11,y,2,2,"#d3fbff77")}path(c,"#d2fbf433",null,0,p=>{p.moveTo(x-26,224);p.lineTo(x-8,218);p.lineTo(x+20,285);p.lineTo(x+4,293);p.closePath()});for(let j=0;j<8;j++){const a=j*Math.PI/4;ellipse(c,x+53*Math.cos(a),257+47*Math.sin(a),3,3,"#f0d291")}}
  // Overhead pipework, pressure gauge, consoles, pod doors, deck and hazard stripes.
  path(c,null,"#0c2639",15,p=>{p.moveTo(174,210);p.lineTo(233,210);p.quadraticCurveTo(247,210,247,196);p.lineTo(755,196);p.quadraticCurveTo(780,196,780,220);p.lineTo(832,220)});
  path(c,null,"#8aafad",7,p=>{p.moveTo(174,208);p.lineTo(233,208);p.quadraticCurveTo(247,208,247,194);p.lineTo(755,194);p.quadraticCurveTo(780,194,780,218);p.lineTo(832,218)});
  for(const x of [215,785]){rect(c,x-27,275,54,117,15,"#23394a","#72999e",5);rect(c,x-18,285,36,57,11,"#526a70","#c6b980",2);ellipse(c,x,310,12,12,"#102b3f","#f3c66b",3);rect(c,x-18,350,36,9,3,"#e4b35b");text(c,"POD",x,379,11,"#c7e2df")}
  rect(c,464,293,72,45,8,"#142e3c","#b7b08d",3);rect(c,472,300,56,21,3,"#0d3c44");text(c,Math.round(depth)+" M",500,316,15,"#8de7cc");for(let j=0;j<5;j++)ellipse(c,476+j*12,330,3,3,j===0?"#f4c75b":"#72b2b5");
  c.fillStyle=grad(c,0,366,0,421,[[0,"#78918b"],[.15,"#405d66"],[1,"#192e3e"]]);c.fillRect(165,368,670,60);for(let x=165;x<835;x+=41)line(c,x,372,x+12,415,"#18384a",2);line(c,165,370,835,370,"#b5b98d",3);
  for(let x=170;x<835;x+=27){path(c,x%2?"#e4ad54":"#172f40",null,0,p=>{p.moveTo(x,414);p.lineTo(x+12,405);p.lineTo(x+23,405);p.lineTo(x+11,414);p.closePath()})}
  const crew=visibleCrew(s,this.me),count=s.players.filter(p=>p.status==="aboard"||s.phase==="lobby"&&p.status==="ready").length;
  if(crew.length===1&&s.phase==="dive"){const light=c.createRadialGradient(500,342,10,500,342,130);light.addColorStop(0,"#fff0b64d");light.addColorStop(1,"#fff0b600");c.fillStyle=light;c.fillRect(350,190,300,230)}
  crew.forEach((p,i)=>{const spacing=Math.min(92,510/Math.max(1,crew.length-1)),x=500+(i-(crew.length-1)/2)*spacing;pilot(c,x,350,crewColor(p.id),crew.length===1?1.28:crew.length<=3?1.08:.82,t,p.id===this.me,stress)});
  if(count>8){rect(c,688,389,82,20,5,"#132b3a","#678c90",1);text(c,"+"+(count-8)+" CREW",729,403,11,"#d0eeeb")}
  // Depth-only warnings: no knowledge of the hidden failure threshold.
  if(stress>.36){c.fillStyle="rgba(255,63,50,"+((stress-.35)*.16*(.5+pulse))+")";c.fillRect(165,191,670,230);for(const x of [274,726]){const glow=c.createRadialGradient(x,205,1,x,205,70);glow.addColorStop(0,"rgba(255,93,55,"+(.4+.25*pulse)+")");glow.addColorStop(1,"rgba(255,93,55,0)");c.fillStyle=glow;c.fillRect(x-70,135,140,140);ellipse(c,x,205,9,7,"#ff916e","#9f5148",2)}}
  if(stress>.57){for(let j=0;j<12;j++){const z=((j*.1+t*.85)%1);line(c,750-z*75,210+z*z*155,746-z*76,218+z*z*155,"#9deeff99",2)}}
  if(stress>.75){path(c,null,"#d2eeef99",2,p=>{p.moveTo(677,222);p.lineTo(665,241);p.lineTo(679,255);p.lineTo(653,277);p.moveTo(665,241);p.lineTo(645,235);p.moveTo(679,255);p.lineTo(696,269)})}
  c.restore();
  rect(c,165,191,670,230,112,null,"#e9c77a",7);rect(c,153,181,694,251,124,null,"#6f513b",4);
  for(let i=0;i<15;i++){const x=225+i*39;ellipse(c,x,169,4,4,"#fff0ae","#926436",1);ellipse(c,x,442,4,4,"#dfb66a","#765239",1)}
  for(const x of [143,858])ellipse(c,x,305,7,7,"#f2d494","#79533b",3);
  c.restore();}
  for(const p of this.pods){const a=this.motion?1:clamp((now-p.start)/1550);if(now>=p.start&&a<1){c.save();c.globalAlpha=1-a*.4;pod(c,p.x+p.side*a*90,380-a*430,.8-a*.15,p.side*.25,p.color);c.restore()}}
  if(failed){const a=this.motion?1:clamp(age/1.65);const ring=55+a*420;ellipse(c,500,309,ring,ring*.52,null,"rgba(255,226,148,"+(1-a)*.8+")",12);for(let i=0;i<34;i++){const theta=i*2.399,x=500+Math.cos(theta)*(40+a*350),y=300+Math.sin(theta)*(25+a*210);c.save();c.translate(x,y);c.rotate(theta+a*4);c.globalAlpha=(1-a)*.95;rect(c,-8,-5,16,10,2,i%2?"#e1b36a":"#b4dce0");c.restore()}if(a<.35){c.fillStyle="rgba(255,210,142,"+((.35-a)*.9)+")";c.fillRect(0,0,1000,600)}}
  const fade=grad(c,0,430,0,600,[[0,"#07152200"],[1,"#061322d9"]]);c.fillStyle=fade;c.fillRect(0,430,1000,170)
 }
}
