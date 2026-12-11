// Original illustrated animal crew and rounded panoramic cabin. All crew figures come from public player IDs.
const COLORS=["#f2ae62","#61bdaf","#e77f88","#a394d4","#71b6dd","#eca1b9","#92bf7d","#f3d47b","#526d92","#efb79a","#9972a5","#b7dce1","#e8b53c","#2f4880"];
export const species=["otter","axolotl","cat","frog","penguin","rabbit","pufferfish","crab","seal","shark","turtle","octopus","golden_otter","moon_axolotl"];
const INK="#294552";
// Individual species silhouettes shared by the cabin, portraits and wardrobe.
const HEADS={otter:[29,24],axolotl:[33,22],cat:[28,26],frog:[33,21],penguin:[25,29],rabbit:[26,28],pufferfish:[32,29],crab:[34,20],seal:[30,27],shark:[33,23],turtle:[28,25],octopus:[32,30]};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=(v,m)=>((v%m)+m)%m,TAU=Math.PI*2;
function hash(id){let n=2166136261;for(const ch of String(id)){n=Math.imul(n^ch.charCodeAt(0),16777619)>>>0}return n;}
const suitNames=["sunshine","mint","coral","lavender","sky","rose","lime","lemon","navy","peach","plum","ice","treasure","midnight"];
export function crewColor(id,chosen){const i=suitNames.indexOf(chosen);return COLORS[i>=0?i:hash(id)%12]}
export function crewSpecies(id,chosen){return species.includes(chosen)?chosen:species[(hash(id)>>>8)%12]}
export function hullStage(depth){return depth>=650?4:depth>=500?3:depth>=350?2:depth>=200?1:0}
export const hullLabels=["Stable","Strained","Leaking","Severe","Critical"];
export function zoneName(d){return d>=600?"Crush zone":d>=400?"Midnight zone":d>=200?"Twilight zone":"Sunlit waters"}
export function eventKey(s){return s.last?[s.match,s.round,s.last.depth,s.last.at,s.last.imploded].join(":"):""}
export function visibleCrew(s,me){return s.players.filter(p=>p.status==="aboard"||s.phase==="lobby"&&p.status==="ready").sort((a,b)=>a.id.localeCompare(b.id))}
export function seatLayout(roster){
 const n=roster.length;if(!n)return [];if(n===1)return [{player:roster[0],row:0,col:0,x:500,y:425,scale:2.7}];
 const cols=n<=4?n:n<=12?4:n<=32?8:n<=60?10:12,rows=Math.ceil(n/cols);
 if(n<=4)return roster.map((player,i)=>({player,row:0,col:i,x:500+(i-(n-1)/2)*(n===4?205:n===3?253:315),y:432,scale:n===4?1.75:n===3?2.0:2.3}));
 const rowHeight=n<=8?165:n<=12?116:Math.min(108,322/rows),cellWidth=Math.min(n<=12?202:176,816/cols);
 const scale=n<=8?1.48:n<=12?1.12:Math.min(1.25,cellWidth/78,rowHeight/103);
 return roster.map((p,i)=>{
  const row=Math.floor(i/cols),col=i%cols,inRow=Math.min(cols,n-row*cols);
  return {player:p,row,col,x:500+(col-(inRow-1)/2)*cellWidth,y:486-(rows-row-1)*rowHeight,scale};
 });
}
function path(c,fill,stroke,w,fn){c.beginPath();fn(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin="round";c.lineCap="round";c.stroke()}}
function rr(c,x,y,w,h,r,fill,stroke,width=2.5){path(c,fill,stroke,width,p=>p.roundRect(x,y,w,h,r))}
function oval(c,x,y,rx,ry,fill,stroke,width=2.5){path(c,fill,stroke,width,p=>p.ellipse(x,y,rx,ry,0,0,TAU))}
function line(c,x,y,x2,y2,color,w=2.5){path(c,null,color,w,p=>{p.moveTo(x,y);p.lineTo(x2,y2)})}
function text(c,t,x,y,size,color="#f4f9f1",weight=800){c.font=weight+" "+size+"px system-ui,sans-serif";c.textAlign="center";c.fillStyle=color;c.fillText(t,x,y)}
function gradient(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);for(const [k,v] of stops)g.addColorStop(k,v);return g}
function tint(hex,amount){const rgb=parseInt(hex.slice(1),16),target=amount>0?255:0,k=Math.abs(amount);return '#'+[16,8,0].map(n=>Math.round(((rgb>>n)&255)*(1-k)+target*k).toString(16).padStart(2,'0')).join('')}
function plush(c,x,y,rx,ry,color,detail=true){if(!detail)return color;const g=c.createRadialGradient(x-rx*.38,y-ry*.49,1,x,y,Math.max(rx,ry)*1.25);g.addColorStop(0,tint(color,.46));g.addColorStop(.38,tint(color,.12));g.addColorStop(.73,color);g.addColorStop(1,tint(color,-.18));return g}
function poly(c,pts,fill,stroke,w=2.5){path(c,fill,stroke,w,p=>{p.moveTo(...pts[0]);for(const pt of pts.slice(1))p.lineTo(...pt);p.closePath()})}
function accessory(c,style,suit,kind,t){
 const top=kind==="rabbit"?-45:kind==="shark"?-43:-44;
 if(style==="captain"){rr(c,-23,top-14,46,16,6,"#fdf5de",INK,2.4);rr(c,-26,top-2,52,7,3,"#36536b",INK,2);oval(c,0,top-8,5,5,"#e7ad56",INK,1.4);line(c,0,top-11,0,top-5,INK,1.2)}
 if(style==="beanie"){path(c,suit,INK,2.5,p=>{p.moveTo(-23,top+3);p.quadraticCurveTo(-25,top-24,0,top-25);p.quadraticCurveTo(25,top-24,23,top+3);p.closePath()});rr(c,-24,top-1,48,8,3,"#f9e8c5",INK,1.7);oval(c,0,top-25,7,7,suit,INK,1.8)}
 if(style==="bow"){poly(c,[[17,top],[9,top-13],[29,top-7],[36,top-15],[38,top+3],[25,top+5]],"#e98f9b",INK,2);oval(c,25,top-3,4,5,"#f9c7ca",INK,1.4)}
 if(style==="crown"){poly(c,[[-20,top+4],[-24,top-14],[-10,top-5],[0,top-21],[10,top-5],[24,top-14],[20,top+4]],"#f3d07a",INK,2.1);oval(c,0,top-3,4,4,"#81b6ce",INK,1)}
 if(style==="snorkel"){path(c,null,INK,7,p=>{p.moveTo(24,-13);p.lineTo(33,-13);p.lineTo(33,top-19)});path(c,null,suit,4,p=>{p.moveTo(24,-13);p.lineTo(33,-13);p.lineTo(33,top-19)});rr(c,29,top-23,8,6,2,"#fff3c6",INK,1.5)}
 if(style==="flower"){for(let i=0;i<5;i++){const a=i*TAU/5;oval(c,23+Math.cos(a)*7,top+Math.sin(a)*7,5,5,"#fff1cf",INK,1.3)}oval(c,23,top,5,5,"#eab66a",INK,1.4)}
 if(style==="pearl"){rr(c,-21,top-1,42,7,4,"#8bc5ca",INK,1.6);for(let i=-2;i<=2;i++)oval(c,i*8,top-4-(2-Math.abs(i))*3,4.4,4.4,"#fff2d9",INK,1.1)}
 if(style==="lantern"){rr(c,21,top-7,10,14,4,"#294552",INK,1.5);oval(c,26,top+7,7,9,"#9bf1df","#427c87",2);oval(c,26,top+6,4,5,"#edfff0")}
 if(style==="headphones"){path(c,null,INK,7,p=>p.arc(0,top+10,26,Math.PI,TAU));path(c,null,suit,4,p=>p.arc(0,top+10,26,Math.PI,TAU));for(const side of [-1,1])rr(c,side*26-5,top+2,10,17,4,suit,INK,2)}
}
function animal(c,seat,t,stress,own,emotion="",focus=false){
 const {player:p,x,y,scale}=seat,variant=crewSpecies(p.id,p.appearance?.animal),kind=variant==="golden_otter"?"otter":variant==="moon_axolotl"?"axolotl":variant,suit=crewColor(p.id,p.appearance?.suit),blink=wrap(t+x*.037,4.6)<.1;
 const fur=variant==="golden_otter"?"#dda93d":variant==="moon_axolotl"?"#99b9e3":{otter:"#b98864",axolotl:"#f4b4c4",cat:"#f4c58c",frog:"#93c989",penguin:"#526d87",rabbit:"#ead9d1",pufferfish:"#f0ce7d",crab:"#ed8b81",seal:"#9aafb7",shark:"#85a9c6",turtle:"#7db399",octopus:"#ce9dcc"}[kind],cream="#fff1cf",panic=stress>.67||emotion==="panic",happy=["cheer","laugh","respect","heart","dance","wave"].includes(emotion),defiant=["stay","trust","chicken","salute","flex"].includes(emotion),pulse=happy?Math.abs(Math.sin(t*(emotion==="dance"?11:8)+x*.02))*(emotion==="dance"?8:4):0;
 c.save();c.translate(x,y+(Math.sin(t*(panic?7:2.1)+x*.043)*(panic?2.4:1.6))-pulse);c.rotate(emotion==="dance"?Math.sin(t*9)*.19:emotion==="facepalm"?-.13:emotion==="yawn"?.08:defiant?Math.sin(t*2.8+x*.02)*.04:panic?Math.sin(t*13)*.025:0);c.scale(scale,scale);
 if(focus){oval(c,0,-9,42,48,"#fbe5a755","#f6d37b",2.6)}
 if(own){rr(c,-38,-63,76,92,14,"#fef1ad55","#ffe6a0",2.8)}
 oval(c,0,23,28,5,"#153a4d33");
 if(kind==="turtle"){oval(c,0,5,27,22,"#668a72",INK,2.6);path(c,null,"#b2d09c",2,p=>{p.moveTo(-22,4);p.lineTo(-12,-8);p.lineTo(0,0);p.lineTo(12,-8);p.lineTo(22,4)})}
 if(kind==="octopus"){for(let i=0;i<8;i++){const x=-28+i*8;path(c,null,INK,9,p=>{p.moveTo(x*.7,6);p.quadraticCurveTo(x+Math.sin(t*4+i)*5,21,x,29)});path(c,null,fur,6,p=>{p.moveTo(x*.7,6);p.quadraticCurveTo(x+Math.sin(t*4+i)*5,21,x,29)});if(scale>=.9){oval(c,x,26,2,2,"#f2cae7");oval(c,x*.86,19,1.6,1.6,"#f2cae7")}}}
 // Small life vest, rounded flippers and feet. The species silhouette stays above the seat.
 const detail=scale>=.75;
 // Soft contact shadow and rounded, stuffed diving vest instead of hard uniform panels.
 if(detail)oval(c,0,26,29,6,"#22587536");
 rr(c,-22,-4,44,32,13,plush(c,0,9,24,19,suit,detail),tint(suit,-.34),1.7);if(detail){path(c,null,"#fff9db95",1.5,p=>{p.moveTo(-17,1);p.quadraticCurveTo(-20,12,-16,21)});path(c,null,tint(suit,-.17),1.2,p=>{p.moveTo(17,3);p.quadraticCurveTo(20,15,16,23)})}rr(c,-18,-1,9,25,4,tint(suit,-.24));rr(c,9,-1,9,25,4,tint(suit,-.24));rr(c,-16,1,6,6,2,"#f1d5a0");rr(c,10,1,6,6,2,"#f1d5a0");rr(c,-9,5,18,15,6,"#fff0ce","#5b7c7b",1.2);if(detail){line(c,-6,7,6,7,"#fff9e5",1);for(const side of [-1,1]){line(c,side*17,5,side*17,13,tint(suit,.28),1.3);oval(c,side*13,19,1.8,1.8,tint(suit,.35))}}oval(c,0,12,5,4,"#69b9c8");line(c,-4,12,4,12,"#fff0ce",1.4);
 if(kind!=="octopus"){oval(c,-15,25,10,5,kind==="seal"||kind==="turtle"?fur:"#37596a",INK,2);oval(c,15,25,10,5,kind==="seal"||kind==="turtle"?fur:"#37596a",INK,2)}
 for(const side of [-1,1]){c.save();c.translate(side*21,3);let arm=happy?-.95+Math.sin(t*8)*.22:panic?.55+Math.sin(t*12)*.1:0;if(emotion==="wave")arm=side===1?-2.25+Math.sin(t*14)*.38:0;if(emotion==="salute")arm=side===1?-2.45:0;if(emotion==="facepalm")arm=side===1?-2.8:0;if(emotion==="flex")arm=-1.65;if(emotion==="yawn")arm=side===1?-2.65:0;c.rotate(side*arm);oval(c,side*2,6,7,11,fur,INK,2.4);c.restore()}
 // Head appendages establish readable silhouettes, even in a 100-player overview.
 if(kind==="rabbit"){for(const side of [-1,1]){c.save();c.translate(side*12,-43);c.rotate(side*(.12+Math.sin(t*2.1+x*.021)*.09+(panic?.18:0)));oval(c,0,-9,8,19,fur,INK,2.4);oval(c,0,-11,3.5,13,"#e6a2ac");c.restore()}}
 if(kind==="cat"){for(const side of [-1,1])path(c,plush(c,side*18,-44,15,16,fur,detail),tint(fur,-.27),2,p=>{p.moveTo(side*26,-32);p.quadraticCurveTo(side*24,-55,side*19,-60);p.quadraticCurveTo(side*12,-57,side*5,-39);p.closePath()});poly(c,[[-20,-38],[-19,-50],[-12,-40]],"#dc9d9a");poly(c,[[20,-38],[19,-50],[12,-40]],"#dc9d9a")}
 if(kind==="otter"){oval(c,-24,-36,10,11,fur,INK);oval(c,24,-36,10,11,fur,INK);oval(c,-24,-36,5,5,"#e1b9a1");oval(c,24,-36,5,5,"#e1b9a1")}
 if(kind==="axolotl"){for(const side of [-1,1])for(let i=0;i<3;i++){const gy=-40+i*11,wave=Math.sin(t*4+i+side)*3,x=side*(41-i*2),y=gy-8+i*2+wave;path(c,null,"#bd7194",8,p=>{p.moveTo(side*22,gy);p.quadraticCurveTo(side*34,gy+3,x,y)});path(c,null,"#e99ab8",5,p=>{p.moveTo(side*22,gy);p.quadraticCurveTo(side*34,gy+3,x,y)});oval(c,x,y,5,5,"#f1afc9","#c17c9c",1);if(detail)for(let k=0;k<3;k++)line(c,x-side*(2+k*3),y+3,x-side*k*3,y-5,"#efb4ce",1.7)}}
 if(kind==="frog"){oval(c,-17,-42,11,11,fur,INK);oval(c,17,-42,11,11,fur,INK)}
 if(kind==="shark"){path(c,fur,INK,2.5,p=>{p.moveTo(-12,-43);p.quadraticCurveTo(-6,-62,12,-64);p.lineTo(8,-43);p.closePath()});for(const side of [-1,1])poly(c,[[side*18,0],[side*35,7],[side*19,14]],fur,INK)}
 if(kind==="octopus"){oval(c,0,-31,30,28,fur,INK,2.6);for(const side of [-1,1])oval(c,side*20,-15,8,5,"#e8c1dc")}
 if(kind==="seal"){for(const side of [-1,1])oval(c,side*25,8,8,14,fur,INK,2.4)}
 if(kind==="pufferfish"){for(let i=0;i<11;i++){const a=Math.PI+i*TAU/20,x=Math.cos(a),y=Math.sin(a);path(c,"#eec47b","#c49654",1.4,p=>{p.moveTo(Math.cos(a-.12)*27,-25+Math.sin(a-.12)*26);p.quadraticCurveTo(x*38,-25+y*38,x*36,-25+y*36);p.quadraticCurveTo(Math.cos(a+.07)*32,-25+Math.sin(a+.07)*29,Math.cos(a+.12)*27,-25+Math.sin(a+.12)*26);p.closePath()})}}
 if(kind==="crab"){for(const side of [-1,1]){line(c,side*17,-20,side*21,-44,INK,7);line(c,side*17,-20,side*21,-44,fur,4);oval(c,side*21,-45,8,9,fur,INK,2);oval(c,side*21,-46,4,4,"#fdf4db",INK,1.4);oval(c,side*21,-46,1.8,2.5,INK);oval(c,side*30,1,10,9,fur,INK);poly(c,[[side*30,-8],[side*37,-15],[side*40,-3]],fur,INK)}}
 const puff=kind==="pufferfish"&&panic?2.5+Math.sin(t*6)*1.2:0,[rx,ry]=HEADS[kind],hw=rx+puff,hh=ry+puff;
 const headFill=plush(c,0,-25,hw,hh,fur,detail),edge=tint(fur,-.29);
 // Sculpted cheek and forehead contours instead of a universal circular head.
 path(c,headFill,edge,1.8,p=>{p.moveTo(-hw,-24);p.bezierCurveTo(-hw,-24-hh*.76,-hw*.56,-24-hh,0,-24-hh);p.bezierCurveTo(hw*.56,-24-hh,hw,-24-hh*.76,hw,-24);p.bezierCurveTo(hw,-24+hh*.79,hw*.52,-24+hh,0,-24+hh);p.bezierCurveTo(-hw*.52,-24+hh,-hw,-24+hh*.79,-hw,-24);p.closePath()});
 if(detail){const soft=tint(fur,-.10);
  if(kind==="cat"){for(const side of [-1,1])for(let j=0;j<3;j++){const x=side*(18+j*3);path(c,null,soft,2.8,p=>{p.moveTo(x,-42+j*5);p.quadraticCurveTo(x-side*5,-40+j*6,x-side*7,-36+j*6)})}path(c,null,soft,2.5,p=>{p.moveTo(-6,-47);p.quadraticCurveTo(-3,-39,0,-37);p.quadraticCurveTo(3,-39,6,-47)})}
  if(kind==="otter"){oval(c,-12,-14,12,11,"#e8c8ab");oval(c,12,-14,12,11,"#e8c8ab")}
  if(kind==="axolotl"){for(const side of [-1,1])for(let j=0;j<3;j++)oval(c,side*(19+j*2),-19+j*3,1.6,1.4,"#dc8caf")}
  if(kind==="seal"){for(const side of [-1,1])for(let j=0;j<3;j++)oval(c,side*(14+j*3),-19+(j%2)*4,1.5,1.5,"#7899a3")}
  if(kind==="octopus"){for(let j=0;j<7;j++){const a=Math.PI+j*Math.PI/6;oval(c,Math.cos(a)*22,-27+Math.sin(a)*21,2.4,2.2,"#e4b7d8")}}
  if(kind==="turtle"){for(const side of [-1,1]){oval(c,side*21,-39,5,4,"#a3c794");oval(c,side*22,-31,3,3,"#679980")}}
 }

 if(detail){path(c,null,"#fff7e88f",2.2,p=>{p.moveTo(-21,-37);p.quadraticCurveTo(-16,-46,-3,-47)});for(const side of [-1,1])oval(c,side*20,-17,5.7,3.7,"#eea2a252");}
 if(kind==="penguin"){oval(c,-9,-23,14,20,"#fff1cf");oval(c,9,-23,14,20,"#fff1cf");oval(c,0,-12,15,11,"#fff1cf")}
 if(["otter","cat","rabbit","seal","shark","turtle"].includes(kind)){const w=kind==="shark"?25:kind==="seal"?20:kind==="otter"?18:15;oval(c,0,-14,w,kind==="shark"?12:10,plush(c,0,-14,w,12,cream,detail));if(["otter","rabbit","cat","seal"].includes(kind)){oval(c,-w*.35,-13,w*.54,7,tint(cream,.09));oval(c,w*.35,-13,w*.54,7,tint(cream,.09))}}
 if(kind==="turtle"){for(const side of [-1,1]){oval(c,side*18,-35,5,4,"#527f70");oval(c,side*22,-28,3,3,"#527f70")}}
 if(kind==="shark"){for(const side of [-1,1])for(let i=0;i<3;i++)line(c,side*(18+i*3),-23,side*(19+i*3),-17,"#567a99",1.5)}
 if(kind==="pufferfish"){oval(c,0,-15,17,12,cream);for(const side of [-1,1]){oval(c,side*20,-31,2,2,"#d29c60");oval(c,side*13,-42,2,2,"#d29c60")}}
 if(kind==="frog"){oval(c,0,-13,24,9,"#dbe7a6");for(const side of [-1,1])oval(c,side*17,-17,5,3,"#f1b1a0a0")}
 if(kind==="crab"){for(const side of [-1,1]){const x=side*23;oval(c,x,-45,9,11,plush(c,x,-45,9,11,fur),tint(fur,-.3),1.7);oval(c,x,-46,6,7,"#fff6d9");oval(c,x+side*1.5,-45,3.5,4.5,INK);oval(c,x+side*1.5-1,-47,1.3,1.3,"#fff");oval(c,side*22,-14,5,3,"#f7b2aa")}}
 if(kind!=="crab")for(const side of [-1,1]){
  const ex=side*(kind==="frog"?15:kind==="axolotl"||kind==="shark"?13:kind==="penguin"?9:11),ey=kind==="frog"?-38:kind==="octopus"?-30:kind==="penguin"?-31:-29;
  if(emotion==="cry"||emotion==="yawn"||emotion==="facepalm"){line(c,ex-4,ey,ex+4,ey,INK,2.6);if(emotion==="cry")oval(c,ex+side*3,ey+8,2,4,"#a9e4f1",INK,1)}else if(happy){path(c,null,INK,2.5,p=>p.arc(ex,ey+2,4,Math.PI,TAU))}else{if(blink){line(c,ex-4,ey,ex+4,ey,INK,2.1)}else{oval(c,ex,ey,kind==="frog"?7.2:6.2,panic?7.5:kind==="penguin"?6.9:6.5,"#fff9e6",tint(fur,-.37),1.05);const glance=panic?Math.sin(t*4+x*.04)*1.3:Math.sin(t*.85+x*.01)*.6;oval(c,ex+glance,ey+.65,kind==="frog"?4.2:3.9,4.6,INK);oval(c,ex+glance-1.1,ey-1.2,1.55,1.55,"#fff");oval(c,ex+glance+1,ey+2,0.65,.65,"#bfeaf0") }}
  if(panic)line(c,ex-5,ey-9,ex+3,ey-11,INK,1.7);else if(detail)path(c,null,tint(fur,-.36),1.45,p=>{p.moveTo(ex-4,ey-8);p.quadraticCurveTo(ex,ey-10,ex+4,ey-8)})
 }
 if(kind==="penguin"){path(c,plush(c,0,-15,9,7,"#edaa61"),"#c98b4f",1.4,p=>{p.moveTo(-8,-17);p.quadraticCurveTo(0,-22,8,-17);p.quadraticCurveTo(0,-6,-8,-17);p.closePath()})}
 else if(["cat","otter","rabbit","seal"].includes(kind)) {oval(c,0,-17,4,3,INK);line(c,0,-14,0,-11,INK,1.5);if(kind==="cat"||kind==="seal"||kind==="otter")for(const side of [-1,1]){line(c,side*14,-15,side*25,-19,INK,1.2);line(c,side*14,-12,side*25,-11,INK,1.2)}}
 else if(kind==="shark"){path(c,"#4e6277",INK,1.7,p=>{p.moveTo(-11,-16);p.quadraticCurveTo(0,0,11,-16);p.closePath()});for(const x of [-6,0,6])poly(c,[[x-2,-16],[x+2,-16],[x,-11]],"#fff5df")}
 else if(panic)oval(c,0,-15,4,5,INK);
 else path(c,null,INK,2,p=>p.arc(0,-17,6,.1,Math.PI-.1));
 if(emotion==="yawn")oval(c,0,-12,6,7,INK);else if(happy){path(c,"#8e4e56",INK,1.8,p=>{p.moveTo(-6,-12);p.quadraticCurveTo(0,3,6,-12);p.closePath()})}
 if(!panic){oval(c,-18,-19,5.2,3.1,"#f5a7a1a0");oval(c,18,-19,5.2,3.1,"#f5a7a1a0")}
 else {poly(c,[[28,-33],[25,-24],[31,-22],[34,-29]],"#a7e8ef",INK,1)}
 // Goggles perched on the forehead, not a face-obscuring blob.
 if(kind!=="frog"&&kind!=="crab"&&!["captain","beanie","crown","headphones"].includes(p.appearance?.accessory)){line(c,-19,-39,19,-39,"#3a6570",3);for(const side of [-1,1])oval(c,side*8,-43,7,5,"#83c5d7",INK,1.6)}
 accessory(c,p.appearance?.accessory||"none",suit,kind,t);
 if(emotion==="heart"){for(const i of [-1,1]){const x=i*37,y=-28-Math.sin(t*3+i)*5;path(c,"#ed8fa5",INK,1.3,p=>{p.moveTo(x,y+7);p.bezierCurveTo(x-19,y-6,x-5,y-15,x,y-6);p.bezierCurveTo(x+5,y-15,x+19,y-6,x,y+7);p.closePath()})}}
 if(emotion==="flex"){for(const i of [-1,1]){const x=i*35,y=-10;line(c,x-5,y-6,x+5,y+6,"#e7b361",2.5);line(c,x+5,y-6,x-5,y+6,"#e7b361",2.5)}}
 if(emotion==="yawn")text(c,"z z",34,-35,12,"#648d99");
 c.restore();
}
function fish(c,x,y,s,color){c.save();c.translate(x,y);c.scale(s,s);poly(c,[[-17,0],[-37,-13],[-31,0],[-37,13]],tint(color,-.12));oval(c,0,0,24,12,plush(c,0,0,24,12,color));oval(c,-4,3,7,4,tint(color,-.14));path(c,null,"#fff4cb77",1.7,p=>p.arc(1,-1,13,Math.PI*1.22,Math.PI*1.8));oval(c,13,-3,4,4,"#fff4d9");oval(c,14,-3,2,2,INK);path(c,null,tint(color,-.3),1.4,p=>p.arc(19,2,3,0,Math.PI));c.restore()}
function jelly(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);path(c,"#cdb2e2ba",null,0,p=>{p.moveTo(-26,2);p.bezierCurveTo(-30,-38,30,-38,26,2);p.quadraticCurveTo(0,14,-26,2);p.closePath()});for(let i=-2;i<=2;i++)path(c,null,"#e2c6e6bb",3,p=>{p.moveTo(i*9,6);p.bezierCurveTo(i*9+Math.sin(t+i)*9,19,i*9-8,32,i*9+4,46)});oval(c,-7,-9,2,2,INK);oval(c,7,-9,2,2,INK);c.restore()}
// Wide, friendly sea life in the observation windows, separate from the counted animal crew.
function whale(c,x,y,s,t,dark=false){c.save();c.translate(x,y);c.scale(s,s);const body=dark?"#39598b":"#3ba7ca";const belly=dark?"#7393bc":"#abe5e2";
 c.rotate(Math.sin(t*.63)*.06);
 path(c,plush(c,-12,-3,89,31,body),null,0,p=>{p.moveTo(-95,-4);p.bezierCurveTo(-56,-40,47,-43,83,-19);p.bezierCurveTo(109,-1,102,22,70,31);p.bezierCurveTo(18,45,-55,24,-95,1);p.closePath()});
 c.save();c.translate(-93,0);c.rotate(Math.sin(t*2.1)*.18);path(c,body,null,0,p=>{p.moveTo(4,0);p.bezierCurveTo(-15,-29,-37,-28,-53,-21);p.quadraticCurveTo(-48,-1,-25,2);p.quadraticCurveTo(-49,8,-54,27);p.bezierCurveTo(-33,32,-13,25,4,0);p.closePath()});c.restore();
 path(c,belly,null,0,p=>{p.moveTo(-45,14);p.bezierCurveTo(-1,42,65,39,91,14);p.quadraticCurveTo(27,23,-45,14);p.closePath()});
 path(c,tint(body,-.08),null,0,p=>{p.moveTo(5,14);p.quadraticCurveTo(12,39,-12,49);p.quadraticCurveTo(-36,42,-24,18);p.closePath()});
 for(let i=0;i<3;i++)path(c,null,"#d0f2e566",1.3,p=>{p.moveTo(5+i*19,25);p.quadraticCurveTo(18+i*19,31,27+i*19,30)});
 oval(c,64,-10,6.3,6.3,"#eef8e0");oval(c,65,-10,3.6,4,INK);oval(c,64,-11,1.25,1.25,"#fff");path(c,null,"#2c6c93",2,p=>p.arc(80,3,10,0,Math.PI*.8));oval(c,61,5,8,3,"#ebc3be65");
 c.restore()}
function reef(c,t,depth,round){const drift=wrap(210-depth*.39,185)+22;for(let i=0;i<9;i++){const x=i*117-30,y=drift+55+i%3*10;const palette=["#ee9cb9","#f4be83","#8bcebb","#9eaddd"];const col=palette[(i+round)%palette.length];c.save();c.translate(x,y);for(let k=0;k<5;k++){const dir=(k-2)*13;path(c,null,tint(col,-.13),9,p=>{p.moveTo(0,28);p.quadraticCurveTo(dir*.6,-8,dir,-28-(k%2)*13)});path(c,null,col,5,p=>{p.moveTo(0,28);p.quadraticCurveTo(dir*.6,-8,dir,-28-(k%2)*13)});oval(c,dir,-28-(k%2)*13,4,5,col)}oval(c,3,29,32,9,"#206a9055");c.restore()}}

// Each destination has a recognizable silhouette and a three-color water palette.
// Depth darkens these colors; nothing in this artwork depends on private hull fragility.
export const destinations=[
 {name:"Kelp Carnival",water:["#9cebdd","#49bfb6","#267c91"],light:"#e6ffce",caption:"A sunlit forest of swaying kelp"},
 {name:"Coral Crossing",water:["#ade8f3","#56b4d3","#3978ae"],light:"#fff0ba",caption:"Candy-colored coral gardens"},
 {name:"The Sunken Snack Bar",water:["#c5dfd5","#6baeb7","#4c778f"],light:"#ffe5bb",caption:"A lost seaside diner beneath the waves"},
 {name:"Jellyfish Parade",water:["#d4c9ee","#8e91ce","#465b9e"],light:"#ffe0fa",caption:"Drifting lanterns of the sea"},
 {name:"Midnight Canyon",water:["#7eafc3","#4c739d","#293b6d"],light:"#a4eadc",caption:"Towering rock arches and glowing crystals"},
 {name:"Deep Trouble",water:["#7caddb","#506dba","#303c85"],light:"#c7f6e4",caption:"A friendly giant in the luminous abyss"}
];
export const expeditions=destinations.map(d=>d.name);
export function destinationAt(round){return destinations[Math.min(5,Math.max(0,(Math.floor(Number(round))||1)-1))]}
function ribbonRay(c,x,y,scale,t){c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(Math.sin(t*.6)*.06);path(c,"#80c5c8bb",null,0,p=>{p.moveTo(-64,1);p.quadraticCurveTo(-39,-37+Math.sin(t*2)*6,0,-15);p.quadraticCurveTo(39,-37-Math.sin(t*2)*6,64,1);p.quadraticCurveTo(28,9,0,27);p.quadraticCurveTo(-28,9,-64,1);p.closePath()});path(c,null,"#86ced0aa",2.5,p=>{p.moveTo(0,22);p.bezierCurveTo(-6,36,19,43,9,57)});oval(c,-9,-6,2,2,"#346c86");oval(c,9,-6,2,2,"#346c86");c.restore()}
function kelpForest(c,t,scroll){
 for(let i=0;i<9;i++){const x=25+i*125,top=35+i%3*18,y=242+scroll*.22;const sway=Math.sin(t*.8+i)*15;const col=["#318c83","#4ea99a","#7bc69e"][i%3];path(c,null,col,8,p=>{p.moveTo(x,y);p.bezierCurveTo(x-22,y-70,x+28,top+40,x+sway,top)});for(let j=0;j<5;j++){const q=j/5,yy=y-30-q*(y-top-25),xx=x+Math.sin(j+i+t*.65)*12,side=(i+j)%2?1:-1;path(c,col,"#328f7b88",1.3,p=>{p.moveTo(xx,yy);p.quadraticCurveTo(xx+side*34,yy-31,xx+side*48,yy-30);p.quadraticCurveTo(xx+side*40,yy-8,xx,yy);p.closePath()});path(c,null,"#b6ead077",1.5,p=>{p.moveTo(xx,yy);p.quadraticCurveTo(xx+side*25,yy-15,xx+side*40,yy-25)})}}
 ribbonRay(c,wrap(t*12+490,1300)-150,100+Math.sin(t*.7)*12,1.12,t);
}
function coralGarden(c,t,scroll){
 const colors=["#ea96ac","#ffc584","#b9a3df","#78ccbc","#f3a77f"];
 for(let i=0;i<7;i++){const x=35+i*159,y=226+scroll*.25+i%3*10,col=colors[i%5];oval(c,x,y,55,15,"#3e7f9c66");for(let j=-2;j<=2;j++){const dx=j*(17+i%2*5),h=55+((i+j+10)%4)*18;path(c,null,tint(col,-.17),14,p=>{p.moveTo(x,y);p.bezierCurveTo(x+dx*.55,y-22,x+dx*.7,y-h*.8,x+dx,y-h)});path(c,null,col,9,p=>{p.moveTo(x,y);p.bezierCurveTo(x+dx*.55,y-22,x+dx*.7,y-h*.8,x+dx,y-h)});oval(c,x+dx,y-h,6,7,tint(col,.18))}}
 for(let i=0;i<7;i++){const x=100+i*143,y=204+i%3*8+scroll*.16;oval(c,x,y,28,10,"#f0c98a");for(let j=0;j<8;j++){const a=j*TAU/8+t*.09;path(c,null,"#f7db9f",4,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+Math.cos(a)*22,y-13,x+Math.cos(a)*32,y-20-Math.sin(a)*9)})}}
 for(let i=0;i<9;i++)fish(c,wrap(t*19+i*51+160,1100)-50,66+Math.sin(i*.7+t)*18+i%3*8,.48,["#ffce85","#f8e6b8","#f5a5ad"][i%3]);
}
function snackBar(c,t,scroll){
 c.save();c.translate(500,132+scroll*.2);c.rotate(-.055);
 // Full diner silhouette, striped awning, hand-painted sign, portholes and a giant cup.
 rr(c,-205,-48,410,128,22,"#8bc7c5","#537e91",4);rr(c,-221,-55,442,35,14,"#f5e2ba","#7e9695",3);
 for(let i=0;i<11;i++)rr(c,-213+i*39,-51,24,26,6,i%2?"#e7a4a0":"#f7dcad");
 rr(c,-120,-101,240,48,14,"#edd29c","#6a8d98",3);text(c,"THE SNACK BAR",0,-72,22,"#426d81");
 for(const x of [-138,-63,63,138]){rr(c,x-29,-11,58,57,9,"#b9e4d9","#5a8da1",3);path(c,null,"#f2f5d6aa",3,p=>{p.moveTo(x-18,-1);p.lineTo(x+10,32)})}
 rr(c,-23,-7,46,81,10,"#e3b780","#7798a1",3);oval(c,13,34,4,4,"#f9e3b2");rr(c,-194,67,388,13,6,"#b1ad97","#658d9c",2);
 c.restore();
 c.save();c.translate(158,170+scroll*.22);c.rotate(-.22);path(c,"#d9accb","#64879c",2.6,p=>{p.moveTo(-42,-37);p.lineTo(42,-37);p.quadraticCurveTo(31,38,0,39);p.quadraticCurveTo(-31,38,-42,-37);p.closePath()});oval(c,0,-37,42,11,"#f5dfbd","#64879c",2);oval(c,46,-9,16,19,null,"#d9accb",9);oval(c,0,40,55,10,"#f6d0a0","#64879c",2);c.restore();
 for(let i=0;i<6;i++)fish(c,wrap(t*11+i*143,1130)-65,67+i%3*29,.57,["#ebd18c","#9cd3c7","#db9fb8"][i%3]);
}
function jellyLantern(c,x,y,scale,t,i){c.save();c.translate(x,y);c.scale(scale,scale);const w=26+Math.sin(t*1.4+i)*2,col=["#ecb7df","#bfbcf3","#a0eddd","#ffe0b5"][i%4];const g=c.createRadialGradient(0,-8,2,0,-8,54);g.addColorStop(0,col+"aa");g.addColorStop(1,col+"00");c.fillStyle=g;c.fillRect(-58,-62,116,116);path(c,gradient(c,0,-32,0,13,[[0,tint(col,.3)],[.55,col],[1,col+"88"]]),"#f7e6f3bb",1.6,p=>{p.moveTo(-w,3);p.bezierCurveTo(-w-4,-37,w+4,-37,w,3);p.quadraticCurveTo(w*.5,14,0,7);p.quadraticCurveTo(-w*.5,14,-w,3);p.closePath()});for(let k=-2;k<=2;k++)path(c,null,col+"bb",2.7,p=>{p.moveTo(k*8,8);p.bezierCurveTo(k*8+Math.sin(t*1.2+k+i)*13,24,k*10-7,43,k*10+Math.cos(t+k)*9,57)});oval(c,-8,-8,2.4,3,INK);oval(c,8,-8,2.4,3,INK);path(c,null,"#716c98",1.2,p=>p.arc(0,-1,3,0,Math.PI));c.restore()}
function canyon(c,t,scroll){
 // Distant layered walls and a readable stone arch in the middle observation window.
 for(let i=0;i<6;i++){const x=i*205-70,top=31+i%3*36;path(c,i%2?"#385e84":"#4b7893",null,0,p=>{p.moveTo(x-45,280);p.lineTo(x-25,top+30);p.quadraticCurveTo(x+20,top-6,x+80,top+9);p.lineTo(x+130,285);p.closePath()})}
 c.save();c.translate(500,184+scroll*.22);path(c,"#527998","#9bc5be88",3,p=>{p.moveTo(-175,70);p.lineTo(-159,-48);p.quadraticCurveTo(-132,-151,0,-149);p.quadraticCurveTo(132,-151,159,-48);p.lineTo(175,70);p.lineTo(91,70);p.lineTo(82,-32);p.quadraticCurveTo(65,-77,0,-77);p.quadraticCurveTo(-65,-77,-82,-32);p.lineTo(-91,70);p.closePath()});c.restore();
 for(let i=0;i<10;i++){const x=33+i*107,y=217+scroll*.13;for(let j=-1;j<=1;j++){const h=21+(i+j+7)%4*13;poly(c,[[x+j*15-7,y],[x+j*15-10,y-h*.65],[x+j*15,y-h],[x+j*15+10,y-h*.65],[x+j*15+7,y]],["#89e7d0","#abc8f4","#d3b7e9"][i%3],"#b7eee6",1);line(c,x+j*15,y-h+3,x+j*15,y-3,"#eefdf3aa",1.5)}}
}
function abyss(c,t,scroll){
 for(let i=0;i<18;i++){const x=wrap(i*89+t*4,1080)-40,y=40+i%5*36;const g=c.createRadialGradient(x,y,0,x,y,19);g.addColorStop(0,"#bdf8e0bb");g.addColorStop(1,"#bdf8e000");c.fillStyle=g;c.fillRect(x-20,y-20,40,40);oval(c,x,y,2+i%3,2+i%3,"#bdf8e0")}
 const x=wrap(t*7+650,1560)-280;whale(c,x,125+Math.sin(t*.65)*12,1.58,t,true);
 for(let i=0;i<4;i++){const px=wrap(i*275+t*9+220,1160)-70,py=185+i%2*24+scroll*.13;fish(c,px,py,.73,"#607eb8");oval(c,px+20,py-12,3,3,"#d9ffd1")}
}
// Public-depth travel. The sea moves UP relative to a descending vessel.
// Depth is monotonic within a dive; no time-driven fake advancement.
// Presentation only: public phase, clock, and resolved escapes/collapse.
export function checkpointBeat(phase,fraction,age,escaped,imploded){
 if(phase==="lobby")return "ready";
 if(escaped>0&&age<.45)return "release";
 if(imploded)return "collapse";
 if(escaped>0&&age<2.15)return "release";
 if(phase==="dive")return fraction<.25?"approach":"decision";
 return "complete";
}
export function checkpointCaption(beat,count){
 return {ready:"Ready room",approach:"Approaching checkpoint",decision:"Checkpoint · choose now",release:count+" pod"+(count===1?"":"s")+" released",collapse:"Hull collapsed",complete:"Dive complete"}[beat];
}
export function visiblePods(ids,own){
 return [...ids].sort((a,b)=>a===b?0:a===own?-1:b===own?1:a.localeCompare(b)).slice(0,12);
}
export function diveMotion(depth,fraction=0,active=true,reduced=false){
 const d=Math.max(0,Number(depth)-100),f=clamp(fraction),pulse=active?Math.sin(Math.PI*clamp(f/.30)):0;
 return {travel:(reduced?Math.floor(d/100)*100:d)*1.8,pulse:reduced?0:pulse,tilt:reduced?0:active?.105+pulse*.15:0,drop:reduced?0:active?8+pulse*15:0,dark:clamp(d/650)};
}
function ocean(c,depth,t,round=1,reduced=false,height=600){
 const travel=diveMotion(depth,0,false,reduced).travel,worldDepth=reduced?Math.floor(depth/100)*100:depth;
 const theme=destinationAt(round),stress=clamp((depth-100)/850),colors=theme.water.map((col,i)=>tint(col,-clamp((depth-100)/650)*(.76+i*.075)));
 c.fillStyle=gradient(c,0,0,0,360,[[0,colors[0]],[.58,colors[1]],[1,colors[2]]]);c.fillRect(0,0,1000,height);
 const light=c.createRadialGradient(390,0,5,390,0,380);light.addColorStop(0,theme.light+"77");light.addColorStop(1,theme.light+"00");c.globalAlpha=1-clamp((depth-100)/650)*.97;c.fillStyle=light;c.fillRect(0,0,1000,300);c.globalAlpha=1;
 if(depth<420)for(let i=0;i<6;i++){const x=i*218-120+Math.sin(t*.2+i)*12;poly(c,[[x,0],[x+30,0],[x+190,300],[x+92,300]],theme.light+"16")}
 // Distinct silhouettes at three apparent distances; fixed seeded placement
 // with vertical parallax, not a bay background that follows the vessel.
 for(let layer=0;layer<3;layer++){
  const stride=180+layer*90,speed=.26+layer*.28,base=Math.floor(travel*speed/stride);
  for(let j=base-1;j<=base+Math.ceil(height/stride)+1;j++){
   const y=j*stride-travel*speed,seed=hash(round+":"+layer+":"+j),side=j%2===0?-1:1;
   const x=side<0?0:1000,span=80+(seed%120)+layer*42,dx=side<0?span:-span;
   const col=tint(colors[2],-(.12+layer*.15));
   poly(c,[[x,y-30],[x+dx*.48,y-13],[x+dx,y+stride*.25],[x+dx*.64,y+stride*.67],[x,y+stride]],col+"ab");
   if(layer===1&&depth>=400){oval(c,x+dx*.54,y+stride*.42,3,3,theme.light+"88")}
  }
 }
 const scroll=0;
 c.save();
 // A destination passes UP and out of view as we go deeper; the
 // continuous rock/particle layers remain visible after it passes.
 c.translate(0,-(worldDepth-100)*.88);
 if(theme===destinations[0])kelpForest(c,t,scroll);
 else if(theme===destinations[1])coralGarden(c,t,scroll);
 else if(theme===destinations[2])snackBar(c,t,scroll);
 else if(theme===destinations[3])for(let i=0;i<9;i++)jellyLantern(c,wrap(i*141+t*(3+i%3),1150)-70,70+i%3*52+Math.sin(t*.55+i)*15,.85+i%3*.28,t,i);
 else if(theme===destinations[4])canyon(c,t,scroll);
 else abyss(c,t,scroll);
 c.restore();
 // Midwater wreckage and an occasional distant giant at greater depths.
 if(depth>=300&&depth<600){const y=wrap(470-travel*.48,700)-80;c.save();c.translate(760,y);c.rotate(-.24);c.globalAlpha=.48;rr(c,-94,-19,180,44,15,tint(colors[2],-.34));rr(c,-41,-42,78,24,8,tint(colors[2],-.27));for(let i=0;i<3;i++)oval(c,-50+i*42,1,10,10,tint(colors[0],-.35));c.restore()}
 if(depth>=450){const y=wrap(560-travel*.31,900)-150;c.save();c.globalAlpha=.32;whale(c,180,y,1.7,t,true);c.restore();for(let i=0;i<9;i++){const x=wrap(i*133+87,1000),yy=wrap(i*91-travel*.87,height+60)-30;oval(c,x,yy,2,2,"#90d7c5");}}
 if(round===1||round===5)for(let i=0;i<7;i++)fish(c,wrap(i*83+t*13+70,1150)-75,51+i%3*16,.40,["#d1f4da","#72d0df","#ffd589"][i%3]);
 for(let i=0;i<38;i++){const layer=i%3,x=wrap(i*163.3+Math.sin(t*.37+i)*9,1000),y=wrap(i*61-travel*(.65+layer*.55)-t*(5+i%4*3),height+60)-30;const a=1+layer;oval(c,x,y,a,a,null,depth>=500?"#9fd6db55":"#e2f8f588",1.2);if(!reduced&&layer===2&&depth>100)line(c,x,y+5,x,y+15,"#c4e7e344",1.4)}
}

function cabin(c,t,depth,stress,lobby,round,reduced){
 const rim="#327f91",gold="#ffebbc";
 c.fillStyle=gradient(c,0,0,0,600,[[0,"#deb890"],[.13,"#fff0d4"],[.40,"#f4d7ac"],[.47,"#a3dcd5"],[1,"#3b8298"]]);c.fillRect(0,0,1000,600);
 // Curved warm plaster-and-painted-wood framing, broad light and soft reflected ocean color.
 path(c,gradient(c,0,0,0,54,[[0,"#84b8b3"],[1,"#d6e2c9"]]),null,0,p=>{p.moveTo(0,0);p.lineTo(1000,0);p.lineTo(1000,56);p.quadraticCurveTo(500,-11,0,56);p.closePath()});
 // Panoramic observation lounge: rounded teal window casings, warm inner trim and luminous ocean.
 const windows=[[22,284],[318,364],[694,284]];
 for(const [x,w] of windows){rr(c,x-6,26,w+12,231,52,"#397f8d55");rr(c,x-4,19,w+8,229,49,gradient(c,x,19,x,248,[[0,"#fbefd4"],[.25,"#c5decb"],[1,"#6da7b1"]]),"#5d9c9e",2.4);rr(c,x+3,23,w-6,222,44,gradient(c,x,23,x,245,[[0,"#a6e4d9"],[.48,"#5bb7c6"],[1,"#3587a1"]]),"#4897a7",2.8)}
 c.save();c.beginPath();for(const [x,w] of windows)c.roundRect(x+11,30,w-22,203,35);c.clip();ocean(c,depth,t,round,reduced);c.restore();
 for(const [x,w] of windows){rr(c,x+9,28,w-18,207,37,null,"#397f98",4);rr(c,x+3,22,w-6,219,43,null,"#f6edd16b",2.5);path(c,null,"#e1fbf799",4,p=>{p.moveTo(x+27,62);p.quadraticCurveTo(x+30,42,x+65,40);p.lineTo(x+w*.44,40)});path(c,null,"#9ce7e899",3,p=>{p.moveTo(x+w-44,225);p.quadraticCurveTo(x+w-22,222,x+w-19,190)})}
 // Curved roof, warm reading lamps and small brass-free fittings.
 rr(c,-22,-23,1044,53,20,gradient(c,0,-10,0,30,[[0,"#418fa2"],[1,"#81c7c9"]]),"#428f9f",2.5);
 for(const x of [150,500,850]){const glow=c.createRadialGradient(x,20,4,x,20,72);glow.addColorStop(0,"#fff5c677");glow.addColorStop(1,"#fff5c600");c.fillStyle=glow;c.fillRect(x-74,0,148,96);rr(c,x-44,5,88,17,9,"#e5ba82","#6d99a0",2);rr(c,x-35,8,70,10,5,gold);line(c,x-24,10,x+24,10,"#fffbe9",2.4)}
 rr(c,8,241,984,326,30,gradient(c,0,241,0,567,[[0,"#65bbc5"],[.25,"#409eaf"],[1,"#26758f"]]),rim,3);
 rr(c,24,254,952,298,25,gradient(c,0,254,0,552,[[0,"#b4e2d6"],[.48,"#8acbd0"],[1,"#509caf"]]),"#4e9eae",2);
 for(const x of [41,959]){rr(c,x-14,275,28,214,13,gradient(c,0,275,0,489,[[0,"#b6ddd1"],[1,"#6cb6c0"]]),rim,2);rr(c,x-9,291,18,31,8,"#e6b47e");rr(c,x-6,295,12,23,6,gold)}
 for(const x of [282,718]){c.save();c.translate(x,22);c.rotate(Math.sin(t*(2+stress*8))*.04*(1+stress*4));line(c,0,0,0,28,rim,3);rr(c,-11,25,22,14,6,null,"#d1e8d2",5);c.restore()}
 oval(c,500,247,32,14,"#fff0ce","#34788c",2);line(c,500,251,500+Math.cos(Math.PI*(1-stress))*22,251-Math.sin(Math.PI*stress)*10,"#d86e72",3);
 // Floor and toy-like dashboard. Decorations stay in the corners, away from the roster.
 rr(c,-20,523,1040,88,24,gradient(c,0,523,0,610,[[0,"#91d8d9"],[.18,"#4cabbc"],[1,"#225d7a"]]),rim,3);
 rr(c,-6,528,1012,12,6,"#d3eee0");rr(c,98,547,804,20,10,"#337d92");for(let i=0;i<8;i++){const x=124+i*107;line(c,x,563,x+29,563,"#8bc7ce",2)}
 // Little cabin decals and knotted loops: non-interactive, never additional crew.
 for(const side of [-1,1]){const x=500+side*458;oval(c,x,270,12,12,"#e8bf8d","#74a8a9",1.3);oval(c,x,270,7,7,"#b0d8d2");for(let j=0;j<5;j++){const a=j*TAU/5;oval(c,x+Math.cos(a)*5,270+Math.sin(a)*5,1.6,1.6,"#6ca7af")}}
 for(const x of [74,926]){rr(c,x-23,546,46,20,9,"#e7bc83","#447b89",2);rr(c,x-17,550,34,12,6,gold)}
 for(const side of [-1,1]){const x=500+side*458;c.save();c.translate(x,520);for(let i=0;i<5;i++){const lean=side*(i-2)*9;path(c,null,"#386f72",4,p=>{p.moveTo(0,-5);p.quadraticCurveTo(lean*1.1,-35,lean,-48-i%2*14)});c.save();c.translate(lean,-42-i%2*13);c.rotate((i-2)*.35);oval(c,0,-10,8,15,i%2?"#80c29c":"#aad49d");c.restore()}rr(c,-15,-17,30,28,7,"#edb889","#8b9c83",2);rr(c,-18,-20,36,8,4,"#f2d2a7");c.restore()}
 if(stress>.38){c.fillStyle="rgba(247,149,117,"+((stress-.38)*.12)+")";c.fillRect(0,0,1000,600);for(const x of [80,920])oval(c,x,14,15,10,stress>.75?"#f58887":"#f5bc79",rim,2)}
}

// The cabin ages continuously from public depth. All divers see the same damage level
// regardless of the hidden failure checkpoint; the next dive starts pristine.
function crack(c,pts,grow,width=3){
 const steps=pts.length-1,end=clamp(grow)*steps;if(end<=0)return;
 path(c,null,"#396c82bd",width,p=>{p.moveTo(...pts[0]);for(let i=1;i<=Math.min(steps,Math.ceil(end));i++){const a=pts[i-1],b=pts[i],f=clamp(end-i+1);p.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)}});
 path(c,null,"#f8ffe8c9",Math.max(1,width*.45),p=>{p.moveTo(pts[0][0]+2,pts[0][1]+1);for(let i=1;i<=Math.min(steps,Math.ceil(end));i++){const a=pts[i-1],b=pts[i],f=clamp(end-i+1);p.lineTo(a[0]+(b[0]-a[0])*f+2,a[1]+(b[1]-a[1])*f+1)}});
}
function hullDamage(c,t,depth,reduced=false){
 const d=clamp((depth-100)/600),rattle=depth>=200,leaks=depth>=350;
 if(!rattle)return;
 const bend=clamp((depth-275)/425)*17,wobble=reduced?0:Math.sin(t*15)*bend*.12;
 // Bowed hull ribs and compressed seams; never cover the decision controls or diver faces.
 for(const x of [309,689]){const sign=x<500?1:-1;
  path(c,null,"#326f83",10,p=>{p.moveTo(x,23);p.quadraticCurveTo(x+sign*(bend+wobble),123,x,238)});
  path(c,null,"#bce5db",4,p=>{p.moveTo(x-2,25);p.quadraticCurveTo(x-2+sign*(bend+wobble),123,x-2,238)});
 }
 for(const x of [92,908]){const tilt=reduced?0:Math.sin(t*(7+d*12)+x)*(.025+d*.06);
  c.save();c.translate(x,263);c.rotate(tilt);rr(c,-44,-10,88,17,8,"#6eb8bd","#386f82",3);for(const dx of [-29,28])rr(c,dx-5,-13,10,23,3,"#d4e7cc","#497f8b",2);c.restore();
  if(d>.28){for(let i=0;i<3;i++){const a=wrap(t*3+i*.32,1);line(c,x+(x<500?1:-1)*(46+a*9),252-i*7,x+(x<500?1:-1)*(53+a*12),248-i*7,"#f5d083aa",2)}}
 }
 // Two windows first, then the center and branching hairlines.
 for(const [x,y,start,dir] of [[276,49,240,-1],[725,38,365,1],[563,45,470,-1],[130,178,555,1],[877,193,615,-1]]){
  const g=clamp((depth-start)/115);if(!g)continue;
  const pts=[[x,y],[x+dir*13,y+23],[x-dir*7,y+43],[x+dir*14,y+66],[x+dir*2,y+101]];
  crack(c,pts,g,2.5+g);crack(c,[pts[1],[x+dir*41,y+37],[x+dir*55,y+29]],clamp((g-.33)*2),2.2);crack(c,[pts[2],[x-dir*36,y+56],[x-dir*49,y+81]],clamp((g-.65)*3),2);
 }
 if(leaks){const strength=clamp((depth-340)/360);
  for(const [x,y,sign,start] of [[31,278,1,350],[970,284,-1,435],[308,228,1,550],[688,228,-1,630]]){
   if(depth<start)continue;const power=.22+strength*.78,n=4+Math.floor(power*12);
   oval(c,x,y,6+power*2,4,"#477d8b","#e3f6de",1.5);
   for(let i=0;i<n;i++){const a=wrap((reduced?.24:t*(.8+power)) + i/n,1),dx=sign*(14+a*(40+power*68)),dy=5+a*a*(46+power*95);
    line(c,x+dx,y+dy,x+dx+sign*(4+8*power),y+dy+7+10*power,"#e9fbf6b8",1.4+power*1.4);
    oval(c,x+dx,y+dy,1.8+power*2,2.6+power*2,"#bfeff0bc");
   }
   if(!reduced&&strength>.55)oval(c,x+sign*44,y+116,22+power*15,4,"#9cdee4a0");
  }
 }
 if(depth>=500){for(const x of [55,945]){const a=reduced?1:.55+.45*Math.sin(t*5+x);oval(c,x,19,20,10,"rgba(255,176,111,"+(.28+a*.52)+")","#b36967",2)}}
}
function pod(c,x,y,scale,color,style="classic",player=null,age=0){
 c.save();c.translate(x,y);c.scale(scale,scale);
 if(style==="bubble"){oval(c,0,-2,22,25,color+"aa",INK,2.5);oval(c,0,-2,18,20,"#c5ececcc",INK,1.5);path(c,null,"#f7fff6",3,p=>p.arc(0,-3,15,Math.PI,Math.PI*1.48));rr(c,-14,18,28,7,3,color,INK,2)}
 else if(style==="rocket"){path(c,color,INK,2.8,p=>{p.moveTo(0,-35);p.quadraticCurveTo(20,-19,17,12);p.lineTo(10,24);p.lineTo(-10,24);p.lineTo(-17,12);p.quadraticCurveTo(-20,-19,0,-35);p.closePath()});for(const s of [-1,1])poly(c,[[s*11,3],[s*24,23],[s*8,19]],"#efaa7a",INK);oval(c,0,-8,11,12,"#b7e4e1",INK,2);rr(c,-9,19,18,6,2,"#5f8c9b",INK,1.7)}
 else if(style==="shell"){path(c,"#efbfa1",INK,2.4,p=>{p.moveTo(0,25);p.bezierCurveTo(-43,3,-31,-28,0,-29);p.bezierCurveTo(31,-28,43,3,0,25);p.closePath()});for(let i=-2;i<=2;i++)path(c,null,color,2.5,p=>{p.moveTo(0,23);p.quadraticCurveTo(i*10,0,i*10,-24)});oval(c,0,-7,12,13,"#bce5df",INK,2)}
 else if(style==="jelly"){oval(c,0,-1,17,21,color,INK,2);for(let i=-2;i<=2;i++)path(c,null,"#adbedf",4,p=>{p.moveTo(i*6,15);p.quadraticCurveTo(i*8+Math.sin(age*4+i)*5,26,i*7,31)});path(c,"#b89fe4",INK,2.4,p=>{p.moveTo(-24,-4);p.bezierCurveTo(-25,-35,25,-35,24,-4);p.quadraticCurveTo(0,8,-24,-4);p.closePath()});oval(c,0,-7,10,10,"#bce5df",INK,2)}
 else if(style==="teacup"){path(c,color,INK,2.6,p=>{p.moveTo(-22,-13);p.lineTo(22,-13);p.quadraticCurveTo(18,20,0,20);p.quadraticCurveTo(-18,20,-22,-13);p.closePath()});oval(c,26,0,8,10,null,INK,5);oval(c,26,0,8,10,null,color,3);oval(c,0,-13,23,6,"#f8e9c4",INK,2);oval(c,0,-17,13,15,"#bce5df",INK,2);rr(c,-24,18,48,7,3,"#eedac2",INK,2)}
 else{rr(c,-15,-26,30,48,14,color,INK,2.6);oval(c,0,-9,10,11,"#a6e0df",INK,2);poly(c,[[-15,12],[-21,24],[-9,20]],color,INK);poly(c,[[15,12],[21,24],[9,20]],color,INK)}
 if(player){const kind=crewSpecies(player.id,player.appearance?.animal);const fur={golden_otter:"#dda93d",moon_axolotl:"#99b9e3",otter:"#b98864",axolotl:"#f4b4c4",cat:"#f4c58c",frog:"#93c989",penguin:"#526d87",rabbit:"#ead9d1",pufferfish:"#f0ce7d",crab:"#ed8b81",seal:"#9aafb7",shark:"#85a9c6",turtle:"#7db399",octopus:"#ce9dcc"}[kind];const yy=style==="teacup"?-17:-7;oval(c,0,yy,7,7,fur,INK,1);for(const x of [-2.5,2.5])oval(c,x,yy-1,1.1,1.3,INK);path(c,null,INK,1,p=>p.arc(0,yy+1,2,0,Math.PI))}
 for(let i=0;i<5;i++){const k=wrap(age*3+i*.19,1);oval(c,Math.sin(k*6+i)*6,27+k*35,2+k*3,2+k*3,null,"#e3f9f5bb",1.4)}
 c.restore()
}
export function drawPodPortrait(canvas,p){const c=canvas.getContext("2d");if(!c)return;c.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);c.clearRect(0,0,100,100);rr(c,2,2,96,96,22,"#d9efe4");pod(c,50,46,1.15,crewColor(p.id,p.appearance?.suit),p.appearance?.pod,p,0)}
// Animation curves are driven only by already-resolved public events.
export function launchPose(age,lane=0,reduced=false){
 const a=reduced?.48:clamp(age/2.15),release=clamp((a-.13)/.87),rise=release*release*(3-2*release),kick=Math.sin(clamp(a/.22)*Math.PI);
 return {a,rise,kick,tilt:Math.sin(release*Math.PI)*.15*(lane%2?1:-1),visible:age>=0&&age<2.15};
}
export function collapsePose(age,reduced=false){
 const a=reduced?1:clamp(age/1.65),squeeze=clamp(a/.29),burst=clamp((a-.29)/.71);
 return {a,squeeze,burst,scale:Math.max(.025,1-squeeze*squeeze*.975),showHull:a<.29};
}
function bubbleWake(c,x,y,scale,a,light="#e8fff1"){for(let i=0;i<9;i++){const u=wrap(i*.117+a*1.2,1),r=(2+u*5)*scale;oval(c,x+Math.sin(u*5+i)*10*scale,y+(24+u*54)*scale,r,r,null,light+"b5",1.5);if(i%3===0)oval(c,x+Math.sin(u*5+i)*10*scale-r*.22,y+(24+u*54)*scale-r*.27,r*.24,r*.24,light+"b5")}}
function collapseCloud(c,x,y,width,height,burst,a){if(a>=1||burst<=0)return;const r=burst**.55,alpha=(1-burst)*.85;c.save();c.globalAlpha=alpha;oval(c,x,y,12+r*width*.48,10+r*height*.43,null,"#d8f6ed",5);oval(c,x,y,8+r*width*.31,6+r*height*.28,null,"#a9e6de",3);for(let i=0;i<26;i++){const th=i*2.399,dist=(.30+i%5*.14)*r;const bx=x+Math.cos(th)*width*.47*dist,by=y+Math.sin(th)*height*.43*dist-burst*height*.15,sz=(5+i%6*2)*(1+.6*burst);oval(c,bx,by,sz,sz,"#a0d9d466","#e5fbec",1.8);if(i%4===0)oval(c,bx-2,by-2,2.2,2.2,"#fff7dc")}c.restore()}
export class DiveScene{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d");this.motion=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??false;this.reset()}
 reset(){this.key="";this.pods=[];this.impact=-1e9;this.me=null;this.diveKey="";this.lastDraw=0;this.focus="";this.emotions=new Map();this.reactionId=0;this.escapeAt=-1e9;this.seatPositions=new Map();this.seatTargets="";this.seatFrom=new Map();this.seatChanged=0}
 receive(s,id){this.me=id;for(const m of s.messages||[]){if(m.id>this.reactionId){this.reactionId=m.id;this.emotions.set(m.player,{code:m.code,until:performance.now()+1600})}}const dive=s.match+":"+s.round;if(dive!==this.diveKey){this.pods=[];this.impact=-1e9;this.diveKey=dive;this.focus="";this.seatPositions.clear();this.seatTargets="";this.seatFrom.clear()}const k=eventKey(s);if(k&&k!==this.key){const now=performance.now();if(s.last.escaped.length)this.escapeAt=now;const escaped=visiblePods(s.last.escaped,this.me);this.pods=escaped.map((id,i)=>{const player=s.players.find(p=>p.id===id);return {start:now+(i%12)*45,x:130+(i%12)*65,color:crewColor(id,player?.appearance?.suit),style:player?.appearance?.pod,player,lane:Math.floor(i/12),index:i,own:id===this.me}});if(s.last.imploded)this.impact=now+(s.last.escaped.length?450:0)}this.key=k}
 draw(s,fraction){
  const canvas=this.canvas,c=this.ctx;if(!c||!canvas.clientWidth||!canvas.clientHeight)return;
  const now=performance.now();if(now-this.lastDraw<33)return;this.lastDraw=now;
  const dpr=Math.min(2,globalThis.devicePixelRatio||1),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.setTransform(w/1000,0,0,h/600,0,0);c.clearRect(0,0,1000,600);
  const t=this.motion?0:now/1000,depth=s.phase==="dive"?s.depth+fraction*100:s.depth,stress=clamp((depth-120)/600),failed=!!s.last?.imploded&&s.phase!=="dive",age=(now-this.impact)/1000,lobby=canvas.id==="lobbyScene";
  const seats=seatLayout(visibleCrew(s,this.me));canvas.dataset.renderedCrewCount=String(seats.length);
  // Ease the remaining animals into their new seats. Never duplicate an occupant.
  const targetKey=seats.map(q=>q.player.id+":"+q.x+":"+q.y+":"+q.scale).join("|");if(targetKey!==this.seatTargets){this.seatTargets=targetKey;this.seatFrom=new Map(this.seatPositions);this.seatChanged=now}const blend=this.motion?1:clamp((now-this.seatChanged)/480),ease=1-(1-blend)**3;const poses=new Map();for(const q of seats){const from=this.seatFrom.get(q.player.id)||q;poses.set(q.player.id,{...q,x:from.x+(q.x-from.x)*ease,y:from.y+(q.y-from.y)*ease,scale:from.scale+(q.scale-from.scale)*ease})}this.seatPositions=poses;
  c.save();if(!this.motion&&stress>.62&&!failed)c.translate(Math.sin(t*22)*(1+stress*3),Math.cos(t*19)*(1+stress*2));cabin(c,t,depth,stress,lobby,s.round||1,this.motion);
  if(!lobby)hullDamage(c,t,failed?s.depth+100:depth,this.motion);
  if(seats.length>=1&&seats.length<=4&&s.phase==="dive"){const g=c.createRadialGradient(500,365,45,500,365,520);g.addColorStop(0,seats.length===1?"#fff2a7bb":"#fff4b255");g.addColorStop(1,"#17465777");c.fillStyle=g;c.fillRect(0,239,1000,286);for(const seat of seats){const glow=c.createRadialGradient(seat.x,seat.y-35,10,seat.x,seat.y-35,105);glow.addColorStop(0,"#fff0bb70");glow.addColorStop(1,"#fff0bb00");c.fillStyle=glow;c.fillRect(seat.x-110,seat.y-145,220,220)}}
  const byRow=new Map();for(const seat of seats){if(!byRow.has(seat.row))byRow.set(seat.row,[]);byRow.get(seat.row).push(seat)}
  for(const row of byRow.values()){
   const y=row[0].y,scale=row[0].scale;
   // Exactly one animal per occupant, with adaptive tiered seating (12 = 3 rows of 4).
   const cushionTop=y-49*scale,cushionH=74*scale;
   rr(c,60,cushionTop+9,880,cushionH,Math.min(28,17*scale),"#2b657f45");
   rr(c,65,cushionTop,870,cushionH,Math.min(27,16*scale),gradient(c,0,cushionTop,0,cushionTop+cushionH,[[0,"#a5e3dd"],[.15,"#66c4cc"],[.52,"#479fb8"],[1,"#347b9b"]]),"#4b91a3",2.2);
   rr(c,72,cushionTop+4,856,Math.max(3,7*scale),Math.max(2,4*scale),"#d1f0e8b5");
   if(seats.length<=32){for(const seat of row){const x=seat.x,w=86*scale;rr(c,x-w/2,y-51*scale,w,71*scale,15*scale,gradient(c,0,y-51*scale,0,y+20*scale,[[0,"#95d9d4"],[.44,"#69bec8"],[1,"#3e91aa"]]),"#488da1",1.45);rr(c,x-w/2+4*scale,y-47*scale,w-8*scale,6*scale,3*scale,"#d9f2e798");if(scale>=.9){for(const side of [-1,1]){const dx=x+side*34*scale;path(c,null,"#d1eeea80",1.15,p=>{p.moveTo(dx,y-37*scale);p.quadraticCurveTo(dx+side*1.5,y-11*scale,dx,y+7*scale)})}}}}
   rr(c,70,y+18*scale,860,Math.max(5,10*scale),Math.max(3,5*scale),"#357c98");
   for(const target of row){const seat=poses.get(target.player.id);const em=this.emotions.get(seat.player.id),emotion=em&&em.until>now?em.code:now-this.escapeAt<700&&stress>.45?"panic":"";animal(c,seat,t,stress,seat.player.id===this.me,emotion,seat.player.id===this.focus);if(seats.length<=12){const name=seat.player.id===this.me?"YOU":String(seat.player.name||"Crew").slice(0,15);const font=seats.length<=4?Math.min(24,12.5*seat.scale):15;const labelY=Math.min(520,seat.y+31*seat.scale);const labelW=Math.min(175,Math.max(48,name.length*font*.55+15));rr(c,seat.x-labelW/2,labelY-font-2,labelW,font+7,6,seat.player.id===this.me?"#ffe7a7":"#ebf6e7","#4b91a2",1.5);text(c,name,seat.x,labelY,font,"#285367",800)}}
   if(seats.length>12){for(const target of row){const seat=poses.get(target.player.id);if(seat.player.id===this.me||seat.player.id===this.focus){text(c,seat.player.id===this.me?"YOU":String(seat.player.name).slice(0,12),seat.x,seat.y+28*seat.scale,Math.max(10,13*seat.scale),"#204c60")}}}
  }
  if(!seats.length&&!failed)text(c,"All escaped",500,380,25,"#377389");
  const words={stay:"I am staying!",escape:"Everybody out!",trust:"Trust me.",chicken:"Chicken!",cheer:"You got this!",panic:"Oh no!",laugh:"Ha ha!",respect:"Respect!",wave:"Wave!",dance:"Dance!",salute:"Salute!",facepalm:"Facepalm!",heart:"Heart!",cry:"Cry!",flex:"Flex!",yawn:"Yawn!"};
  if(s.phase==="dive"&&seats.length<=12){const newest=(s.messages||[]).slice(-1)[0],seat=newest&&seats.find(v=>v.player.id===newest.player);if(seat&&words[newest.code]&&this.emotions.get(newest.player)?.until>now){const txt=words[newest.code],x=clamp(seat.x,110,890),y=Math.max(92,seat.y-66*seat.scale);rr(c,x-104,y-32,208,34,10,"#fff9e6","#477b88",2);text(c,txt,x,y-10,18,"#32566a",800)}}
  // Launches are derived from resolved escape IDs only and occur beyond the cabin window.
  c.save();c.beginPath();for(const [x,w] of [[33,262],[329,342],[705,262]])c.roundRect(x,30,w,203,35);c.clip();
  for(const p of this.pods){const age=(now-p.start)/1000,q=launchPose(age,p.index,this.motion);if(!q.visible)continue;const x=p.x+Math.sin(q.rise*Math.PI)*22*(p.index%2?1:-1),y=233-q.rise*282-p.lane*7+q.kick*7,sc=this.pods.length>32?.48:this.pods.length>12?.72:1.05;
  if(p.own)oval(c,x,y,36*sc,39*sc,"#fff0b54d","#fff0b5bb",2);
  if(!this.motion)bubbleWake(c,x,y,sc,q.a);c.save();c.translate(x,y);c.rotate(q.tilt);pod(c,0,0,sc,p.color,p.style,p.player,q.a);c.restore();
 }
  c.restore();

  c.restore();
  if(failed){const q=collapsePose(age,this.motion),flood=q.a<.29?0:clamp((q.a-.29)/.46),lineY=600-(flood**.7)*600;
   // A short inward shudder, then a soft water wash and bubbles. No flashing screen.
   if(q.a<.29&&!this.motion){c.save();c.translate(500,300);c.scale(1-q.squeeze*.05,1-q.squeeze*.035);c.translate(-500,-300);for(const x of [160,500,835])path(c,null,"#d9f9e8b0",4,p=>{p.moveTo(x,22);p.lineTo(x+22,87);p.lineTo(x-17,132);p.lineTo(x+15,230);p.moveTo(x+22,87);p.lineTo(x+81,109)});c.restore()}
   path(c,gradient(c,0,lineY,0,600,[[0,"#78c5ce99"],[.5,"#416f9ab8"],[1,"#284963e8"]]),null,0,p=>{p.moveTo(0,lineY);for(let x=0;x<=1000;x+=25)p.lineTo(x,lineY+(this.motion?0:Math.sin(x*.018+t*4)*9*(1-flood)));p.lineTo(1000,600);p.lineTo(0,600);p.closePath()});
   c.fillStyle="rgba(29,55,80,"+(.13+.31*q.a)+")";c.fillRect(0,0,1000,600);
   if(!this.motion)collapseCloud(c,500,300,900,490,q.burst,q.a);
  }
  const fade=gradient(c,0,550,0,600,[[0,"#1b617700"],[1,"#123b5377"]]);c.fillStyle=fade;c.fillRect(0,530,1000,70)
 }
}

// The observation camera is a second view of the same authoritative dive, not another simulation.
export function drawExterior(canvas,s,fraction,scene){
 if(!canvas.clientWidth||!canvas.clientHeight)return;
 const c=canvas.getContext("2d"),dpr=Math.min(2,globalThis.devicePixelRatio||1),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const now=performance.now();scene.exteriorFrames??=new WeakMap();if(now-(scene.exteriorFrames.get(canvas)||0)<40)return;scene.exteriorFrames.set(canvas,now);
 const vh=1000*h/w;c.setTransform(w/1000,0,0,w/1000,0,0);const t=scene.motion?0:now/1000,d=s.phase==="dive"?s.depth+fraction*100:s.last?.imploded?s.depth+100:s.depth,failed=s.phase!=="dive"&&s.last?.imploded,collapse=collapsePose((now-scene.impact)/1000,scene.motion);
 const travel=diveMotion(d,fraction,s.phase==="dive",scene.motion);const isHome=canvas.id==="lobbyScene";
 c.save();c.beginPath();c.rect(0,0,1000,vh);c.clip();ocean(c,d,t,s.round||1,scene.motion,Math.max(vh,260));
 const count=s.last?.escaped?.length||0,age=(now-Math.max(scene.escapeAt,scene.impact-(count?450:0)))/1000,beat=checkpointBeat(s.phase,fraction,age,count,!!s.last?.imploded);
 const pull=!scene.motion&&(beat==="release"||beat==="collapse")?Math.sin(Math.PI*clamp(age/2.15))*.14:0;
 const vehicleScale=Math.min(isHome?1.95:1.55,vh/180)*(1-pull),y=vh*.55+Math.sin(t*1.5)*3+travel.drop*vehicleScale*.75,x=470,tilt=travel.tilt+Math.sin(t*.8)*.018;
 // Narrow lamp beam appears at depth, illuminating suspended silt.
 if(!failed){c.save();c.translate(x,y);c.scale(vehicleScale,vehicleScale);c.rotate(tilt);const beam=c.createRadialGradient(151,-4,4,285,20,370);beam.addColorStop(0,"#fff0ba99");beam.addColorStop(1,"#fff0ba00");c.globalAlpha=.22+travel.dark*.63;poly(c,[[150,-10],[620,-110],[620,160],[150,6]],"#ecdba81d");c.fillStyle=beam;c.beginPath();c.moveTo(150,-4);c.lineTo(620,-110);c.lineTo(620,160);c.closePath();c.fill();c.restore()}
 canvas.dataset.beat=beat;canvas.dataset.travel=travel.travel.toFixed(1);canvas.dataset.depth=d.toFixed(1);canvas.dataset.pose=travel.tilt.toFixed(3);canvas.dataset.darkness=travel.dark.toFixed(3);
 if(!failed||collapse.showHull){
  c.save();c.translate(x,y);c.scale(vehicleScale,vehicleScale);if(failed){c.scale(collapse.scale,Math.max(.025,collapse.scale*.94));c.rotate(-.09*collapse.squeeze)}else c.rotate(tilt);
  oval(c,12,40,134,13,"#1e526b55");poly(c,[[-145,-12],[-186,-36],[-176,0],[-186,35],[-145,13]],"#edc28b","#426c80",3);
  rr(c,-145,-45,290,89,44,gradient(c,0,-45,0,44,[[0,"#fff2c6"],[.3,"#f3cf82"],[1,"#d79863"]]),"#426c80",4);
  rr(c,-63,-71,98,30,12,"#78c7ce","#426c80",3);rr(c,-21,-91,20,23,5,"#f7ddb2","#426c80",3);rr(c,-19,-95,46,13,5,"#8bcfd3","#426c80",3);
  for(const x of [-82,0,82]){oval(c,x,-2,26,25,"#397d9d","#f6e5be",5);oval(c,x,-2,19,18,plush(c,x,-2,19,18,"#68cadc"));path(c,null,"#ebfaffbb",2.5,p=>p.arc(x,-2,13,Math.PI*1.1,Math.PI*1.72))}
  rr(c,-112,27,224,10,5,"#69b8b9","#467a88",1.7);oval(c,139,-4,12,14,"#fff2c4","#678e98",2);
  if(d>=350)crack(c,[[89,-34],[77,-24],[92,-12],[83,0]],clamp((d-350)/250),2.7);
  for(let i=0;i<12;i++){const a=wrap(t*.9+i/12,1);oval(c,-165-a*76,-8-a*65,2+a*4,2+a*4,null,"#d4f8edaa",1.7)}
  c.restore();
 }
 if(failed&&!scene.motion)collapseCloud(c,x,y,540,vh*.83,collapse.burst,collapse.a);
 const launched=scene.pods||[];for(let i=0;i<launched.length;i++){const q=launched[i],pose=launchPose((now-q.start)/1000,i,scene.motion);if(!pose.visible)continue;const sc=launched.length>32?.30:launched.length>12?.46:.74,x=470+(i%12-5.5)*35+(i%2?1:-1)*pose.rise*145,y=vh*.49-pose.rise*vh*.83+(Math.floor(i/12)%4)*9+pose.kick*5;
 if(q.own){oval(c,x,y,28*sc,32*sc,"#fff0b55c","#fff3c4",1.7);text(c,"YOU",x,y-38*sc,12,"#fff6d8")}
 if(!scene.motion)bubbleWake(c,x,y,sc,pose.a);c.save();c.translate(x,y);c.rotate(pose.tilt);pod(c,0,0,sc,q.color,q.style,q.player,pose.a);c.restore();
 }
 c.restore();
}

export function drawPortrait(canvas,p){const c=canvas.getContext("2d");if(!c)return;c.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);c.clearRect(0,0,100,100);rr(c,2,2,96,96,24,gradient(c,0,0,0,100,[[0,"#e8f5dd"],[1,"#a4d8d9"]]));animal(c,{player:p,x:50,y:69,scale:.79},1,0,false)}

export function drawVictory(canvas,p,style="confetti",time=0,reduced=false){
 const c=canvas.getContext("2d");if(!c)return;const t=reduced?0:time;
 c.setTransform(canvas.width/320,0,0,canvas.height/160,0,0);c.clearRect(0,0,320,160);
 const themes={confetti:["#e1efdf","#9acbb8"],bubble:["#d6f0ef","#74bbcf"],salute:["#f9e8b9","#d6b477"],glow:["#546f96","#2e486f"],spotlight:["#f7e5ad","#80aab0"],carnival:["#f5dbd7","#bb9fcd"]};
 const palette=themes[style]||themes.confetti;
 rr(c,0,0,320,160,14,gradient(c,0,0,0,160,[[0,palette[0]],[1,palette[1]]]));
 if(style==="spotlight"||style==="glow"){const g=c.createRadialGradient(160,62,5,160,75,138);g.addColorStop(0,style==="spotlight"?"#fff4bcdd":"#b9fff0aa");g.addColorStop(1,"#ffffff00");c.fillStyle=g;c.fillRect(0,0,320,160)}
 const count=style==="salute"?8:24;for(let i=0;i<count;i++){const a=i*2.399+t*.48,r=34+i%7*13,x=160+Math.cos(a)*r,y=wrap(i*43+(style==="bubble"?-1:1)*t*(25+i%5*9),148);
  if(style==="bubble"){oval(c,x,y,3+i%4,3+i%4,null,"#f4fff5bb",1.7)}
  else if(style==="glow"||style==="spotlight"||style==="salute"){const z=2+i%3;line(c,x-z,y,x+z,y,"#fff0b5",1.8);line(c,x,y-z,x,y+z,"#fff0b5",1.8)}
  else {c.save();c.translate(x,y);c.rotate(a);rr(c,-3,-5,6,10,1,["#e8a669","#8dc9b5","#eb96a2","#a99bd0"][i%4]);c.restore()}
 }
 oval(c,160,137,63,13,"#315a6333");rr(c,107,131,106,15,7,style==="glow"?"#b9e2df":"#f7e9ba",INK,1.6);
 const pose=style==="salute"?"salute":style==="carnival"?"dance":style==="spotlight"?"flex":style==="bubble"?"wave":"cheer";
 animal(c,{player:p,x:160,y:111,scale:1.15},t,0,false,pose);
}

/** Safe crew party: actual escaped divers, their selected pods, and public reactions only. */
let rescueFrame=0;
export function drawRescueParty(canvas,s,id,reduced=false,page=0){
 const now=performance.now();if(now-rescueFrame<45||!canvas.clientWidth||!canvas.clientHeight)return;rescueFrame=now;
 const all=s.players.filter(p=>p.status==="escaped").sort((a,b)=>a.id===id?-1:b.id===id?1:a.id.localeCompare(b.id)),safe=all.slice(Math.max(0,page)*6,Math.max(0,page)*6+6);
 const c=canvas.getContext("2d"),dpr=Math.min(2,devicePixelRatio||1),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const W=1000,H=300,t=reduced?0:now/1000;c.setTransform(w/W,0,0,h/H,0,0);c.fillStyle=gradient(c,0,0,0,H,[[0,"#bcefe5"],[.45,"#83d7d7"],[1,"#499db6"]]);c.fillRect(0,0,W,H);
 // Bright water and a string of colorful pennants over the floating party deck.
 const light=c.createRadialGradient(500,4,10,500,4,370);light.addColorStop(0,"#fffad3aa");light.addColorStop(1,"#fffad300");c.fillStyle=light;c.fillRect(0,0,W,H);path(c,null,"#3e8b9c88",2,p=>{p.moveTo(55,38);p.quadraticCurveTo(500,100,945,38)});for(let i=0;i<12;i++){const x=79+i*76,y=38+31*Math.sin(Math.PI*x/1000);poly(c,[[x-17,y],[x+17,y],[x,y+25+Math.sin(t*2+i)*2]],["#f1c77d","#eaa2b2","#a9dfb7","#c9b5df"][i%4],"#5e9caa",1)}
 for(let i=0;i<9;i++){const x=wrap(i*124+t*7,1100)-30;path(c,null,"#eafaf466",3,p=>{p.moveTo(x,28+i%3*12);p.quadraticCurveTo(x+34,12+i%3*12,x+69,28+i%3*12)})}
 for(let i=0;i<22;i++){const a=wrap(i*.137-t*.11,1),x=wrap(i*97+Math.sin(t+i)*7,W);oval(c,x,25+a*H,2+i%5,2+i%5,null,"#dff9f5a0",1.7)}
 if(!safe.length)return;
 const cols=safe.length,rows=1,cw=900/cols,ch=258,sc=Math.min(safe.length===1?2.12:1.82,cw/88,ch/118);
 safe.forEach((q,i)=>{const row=Math.floor(i/cols),col=i%cols,n=Math.min(cols,safe.length-row*cols),x=500+(col-(n-1)/2)*cw,y=45+(row+.65)*ch+Math.sin(t*2+i)*3*sc;
  const latest=(s.messages||[]).filter(m=>m.player===q.id&&Date.now()-(m.at||0)<5000).at(-1),em=latest?.code||(Math.floor(t*.45+i)%5===0?"wave":"");
  oval(c,x,y+30*sc,41*sc,10*sc,"#26698533");oval(c,x,y+28*sc,38*sc,8*sc,plush(c,x,y+28*sc,38*sc,8*sc,"#efcf99"),"#689da1",1.7);pod(c,x,y+14*sc,.92*sc,crewColor(q.id,q.appearance?.suit),q.appearance?.pod,null,t*.3);
  animal(c,{player:q,x,y:y-10*sc,scale:sc*.75},t,0,q.id===id,em,false);
  const name=q.id===id?"YOU":q.name.slice(0,12),fs=Math.max(15,Math.min(22,13*sc)),labelY=Math.min(282,y+38*sc),labelW=Math.max(65,Math.min(cw-6,name.length*fs*.54+18));rr(c,x-labelW/2,labelY-fs-3,labelW,fs+8,8,q.id===id?"#ffe8ae":"#f3f8e8","#81bdbf",1.4);text(c,name,x,labelY,fs,"#2b657c");const badge=q.closeCallBonus?"CLOSE CALL":q.soloLaunchBonus?"SOLO LAUNCH":"";if(badge&&safe.length<=4){rr(c,x-58,y-73*sc,116,21,8,"#ffe8ac","#d0b27e",1);text(c,badge,x,y-73*sc+15,13,"#82613c")}
 });
}
