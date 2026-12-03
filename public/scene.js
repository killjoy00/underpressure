// Original flat-shaded animal crew and panoramic cabin. All crew figures come from public player IDs.
const COLORS=["#f2ae62","#61bdaf","#e77f88","#a394d4","#71b6dd","#eca1b9","#92bf7d","#f3d47b","#526d92","#efb79a","#9972a5","#b7dce1"];
export const species=["otter","axolotl","cat","frog","penguin","rabbit","pufferfish","crab","seal","shark","turtle","octopus"];
const INK="#243e50";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=(v,m)=>((v%m)+m)%m,TAU=Math.PI*2;
function hash(id){let n=2166136261;for(const ch of String(id)){n=Math.imul(n^ch.charCodeAt(0),16777619)>>>0}return n;}
const suitNames=["sunshine","mint","coral","lavender","sky","rose","lime","lemon","navy","peach","plum","ice"];
export function crewColor(id,chosen){const i=suitNames.indexOf(chosen);return COLORS[i>=0?i:hash(id)%COLORS.length]}
export function crewSpecies(id,chosen){return species.includes(chosen)?chosen:species[(hash(id)>>>8)%species.length]}
export function hullStage(depth){return depth>=650?4:depth>=500?3:depth>=350?2:depth>=200?1:0}
export const hullLabels=["Shipshape","Little rattles","Leaky seams","Hold together!","Oh, barnacles!"];
export function zoneName(d){return d>=600?"Crush zone":d>=400?"Midnight zone":d>=200?"Twilight zone":"Sunlit waters"}
export function eventKey(s){return s.last?[s.match,s.round,s.last.depth,s.last.at,s.last.imploded].join(":"):""}
export function visibleCrew(s,me){return s.players.filter(p=>p.status==="aboard"||s.phase==="lobby"&&p.status==="ready").sort((a,b)=>a.id.localeCompare(b.id))}
export function seatLayout(roster){
 const n=roster.length;if(!n)return [];if(n===1)return [{player:roster[0],row:0,col:0,x:500,y:425,scale:2.7}];
 const cols=n<=4?n:n<=12?4:n<=32?8:n<=60?10:12,rows=Math.ceil(n/cols);
 if(n<=4)return roster.map((player,i)=>({player,row:0,col:i,x:500+(i-(n-1)/2)*(n===4?205:n===3?253:315),y:432,scale:n===4?1.75:n===3?2.0:2.3}));
 const rowHeight=Math.min(112,322/rows),cellWidth=Math.min(176,816/cols);
 const scale=Math.min(n===1?1.65:1.25,cellWidth/74,rowHeight/100);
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
function poly(c,pts,fill,stroke,w=2.5){path(c,fill,stroke,w,p=>{p.moveTo(...pts[0]);for(const pt of pts.slice(1))p.lineTo(...pt);p.closePath()})}
function accessory(c,style,suit,kind,t){
 const top=kind==="rabbit"?-45:kind==="shark"?-43:-44;
 if(style==="captain"){rr(c,-23,top-14,46,16,6,"#fdf5de",INK,2.4);rr(c,-26,top-2,52,7,3,"#36536b",INK,2);oval(c,0,top-8,5,5,"#e7ad56",INK,1.4);line(c,0,top-11,0,top-5,INK,1.2)}
 if(style==="beanie"){path(c,suit,INK,2.5,p=>{p.moveTo(-23,top+3);p.quadraticCurveTo(-25,top-24,0,top-25);p.quadraticCurveTo(25,top-24,23,top+3);p.closePath()});rr(c,-24,top-1,48,8,3,"#f9e8c5",INK,1.7);oval(c,0,top-25,7,7,suit,INK,1.8)}
 if(style==="bow"){poly(c,[[17,top],[9,top-13],[29,top-7],[36,top-15],[38,top+3],[25,top+5]],"#e98f9b",INK,2);oval(c,25,top-3,4,5,"#f9c7ca",INK,1.4)}
 if(style==="crown"){poly(c,[[-20,top+4],[-24,top-14],[-10,top-5],[0,top-21],[10,top-5],[24,top-14],[20,top+4]],"#f3d07a",INK,2.1);oval(c,0,top-3,4,4,"#81b6ce",INK,1)}
 if(style==="snorkel"){path(c,null,INK,7,p=>{p.moveTo(24,-13);p.lineTo(33,-13);p.lineTo(33,top-19)});path(c,null,suit,4,p=>{p.moveTo(24,-13);p.lineTo(33,-13);p.lineTo(33,top-19)});rr(c,29,top-23,8,6,2,"#fff3c6",INK,1.5)}
 if(style==="flower"){for(let i=0;i<5;i++){const a=i*TAU/5;oval(c,23+Math.cos(a)*7,top+Math.sin(a)*7,5,5,"#fff1cf",INK,1.3)}oval(c,23,top,5,5,"#eab66a",INK,1.4)}
 if(style==="headphones"){path(c,null,INK,7,p=>p.arc(0,top+10,26,Math.PI,TAU));path(c,null,suit,4,p=>p.arc(0,top+10,26,Math.PI,TAU));for(const side of [-1,1])rr(c,side*26-5,top+2,10,17,4,suit,INK,2)}
}
function animal(c,seat,t,stress,own,emotion="",focus=false){
 const {player:p,x,y,scale}=seat,kind=crewSpecies(p.id,p.appearance?.animal),suit=crewColor(p.id,p.appearance?.suit),blink=wrap(t+x*.037,4.6)<.1;
 const fur={otter:"#b98864",axolotl:"#f4b4c4",cat:"#f4c58c",frog:"#93c989",penguin:"#526d87",rabbit:"#ead9d1",pufferfish:"#f0ce7d",crab:"#ed8b81",seal:"#9aafb7",shark:"#85a9c6",turtle:"#7db399",octopus:"#ce9dcc"}[kind],cream="#fff1cf",panic=stress>.67||emotion==="panic",happy=["cheer","laugh","respect","heart","dance","wave"].includes(emotion),defiant=["stay","trust","chicken","salute","flex"].includes(emotion),pulse=happy?Math.abs(Math.sin(t*(emotion==="dance"?11:8)+x*.02))*(emotion==="dance"?8:4):0;
 c.save();c.translate(x,y+(Math.sin(t*(panic?7:2.1)+x*.043)*(panic?2.4:1.6))-pulse);c.rotate(emotion==="dance"?Math.sin(t*9)*.19:emotion==="facepalm"?-.13:emotion==="yawn"?.08:defiant?Math.sin(t*2.8+x*.02)*.04:panic?Math.sin(t*13)*.025:0);c.scale(scale,scale);
 if(focus){oval(c,0,-9,42,48,"#fbe5a755","#f6d37b",2.6)}
 if(own){rr(c,-38,-63,76,92,14,"#fef1ad55","#ffe6a0",2.8)}
 oval(c,0,23,28,5,"#153a4d33");
 if(kind==="turtle"){oval(c,0,5,27,22,"#668a72",INK,2.6);path(c,null,"#b2d09c",2,p=>{p.moveTo(-22,4);p.lineTo(-12,-8);p.lineTo(0,0);p.lineTo(12,-8);p.lineTo(22,4)})}
 if(kind==="octopus"){for(let i=0;i<8;i++){const x=-28+i*8;path(c,null,INK,9,p=>{p.moveTo(x*.7,6);p.quadraticCurveTo(x+Math.sin(t*4+i)*5,21,x,29)});path(c,null,fur,6,p=>{p.moveTo(x*.7,6);p.quadraticCurveTo(x+Math.sin(t*4+i)*5,21,x,29)})}}
 // Small life vest, rounded flippers and feet. The species silhouette stays above the seat.
 rr(c,-20,-3,40,29,9,suit,INK,2.6);rr(c,-7,5,14,16,4,"#f7f0d4",INK,1.7);line(c,0,9,0,17,"#4a7d80",2);
 if(kind!=="octopus"){oval(c,-15,25,10,5,kind==="seal"||kind==="turtle"?fur:"#37596a",INK,2);oval(c,15,25,10,5,kind==="seal"||kind==="turtle"?fur:"#37596a",INK,2)}
 for(const side of [-1,1]){c.save();c.translate(side*21,3);let arm=happy?-.95+Math.sin(t*8)*.22:panic?.55+Math.sin(t*12)*.1:0;if(emotion==="wave")arm=side===1?-2.25+Math.sin(t*14)*.38:0;if(emotion==="salute")arm=side===1?-2.45:0;if(emotion==="facepalm")arm=side===1?-2.8:0;if(emotion==="flex")arm=-1.65;if(emotion==="yawn")arm=side===1?-2.65:0;c.rotate(side*arm);oval(c,side*2,6,7,11,fur,INK,2.4);c.restore()}
 // Head appendages establish readable silhouettes, even in a 100-player overview.
 if(kind==="rabbit"){for(const side of [-1,1]){c.save();c.translate(side*12,-43);c.rotate(side*(.12+Math.sin(t*2.1+x*.021)*.09+(panic?.18:0)));oval(c,0,-9,8,19,fur,INK,2.4);oval(c,0,-11,3.5,13,"#e6a2ac");c.restore()}}
 if(kind==="cat"){poly(c,[[-25,-33],[-20,-58],[-6,-39]],fur,INK);poly(c,[[25,-33],[20,-58],[6,-39]],fur,INK);poly(c,[[-20,-38],[-19,-50],[-12,-40]],"#dc9d9a");poly(c,[[20,-38],[19,-50],[12,-40]],"#dc9d9a")}
 if(kind==="otter"){oval(c,-24,-36,10,11,fur,INK);oval(c,24,-36,10,11,fur,INK);oval(c,-24,-36,5,5,"#e1b9a1");oval(c,24,-36,5,5,"#e1b9a1")}
 if(kind==="axolotl"){for(const side of [-1,1])for(let i=0;i<3;i++){const gy=-40+i*11,wave=Math.sin(t*4+i+side)*3;path(c,null,INK,8,p=>{p.moveTo(side*22,gy);p.lineTo(side*(38-i*2),gy-8+i*2+wave)});path(c,null,"#e383a6",5,p=>{p.moveTo(side*22,gy);p.lineTo(side*(38-i*2),gy-8+i*2+wave)})}}
 if(kind==="frog"){oval(c,-17,-42,11,11,fur,INK);oval(c,17,-42,11,11,fur,INK)}
 if(kind==="shark"){path(c,fur,INK,2.5,p=>{p.moveTo(-12,-43);p.quadraticCurveTo(-6,-62,12,-64);p.lineTo(8,-43);p.closePath()});for(const side of [-1,1])poly(c,[[side*18,0],[side*35,7],[side*19,14]],fur,INK)}
 if(kind==="octopus"){oval(c,0,-31,30,28,fur,INK,2.6);for(const side of [-1,1])oval(c,side*20,-15,8,5,"#e8c1dc")}
 if(kind==="seal"){for(const side of [-1,1])oval(c,side*25,8,8,14,fur,INK,2.4)}
 if(kind==="pufferfish"){for(let i=0;i<9;i++){const a=Math.PI+i*TAU/18;poly(c,[[Math.cos(a-.10)*24,-25+Math.sin(a-.10)*24],[Math.cos(a)*34,-25+Math.sin(a)*34],[Math.cos(a+.10)*24,-25+Math.sin(a+.10)*24]],"#f0ce7d",INK,1.8)}}
 if(kind==="crab"){for(const side of [-1,1]){line(c,side*17,-20,side*21,-44,INK,7);line(c,side*17,-20,side*21,-44,fur,4);oval(c,side*21,-45,8,9,fur,INK,2);oval(c,side*21,-46,4,4,"#fdf4db",INK,1.4);oval(c,side*21,-46,1.8,2.5,INK);oval(c,side*30,1,10,9,fur,INK);poly(c,[[side*30,-8],[side*37,-15],[side*40,-3]],fur,INK)}}
 const puff=kind==="pufferfish"&&panic?2.5+Math.sin(t*6)*1.2:0;oval(c,0,-24,28+puff,24+puff,fur,INK,2.8);
 if(kind==="penguin"){oval(c,-10,-23,15,17,"#fff1cf");oval(c,10,-23,15,17,"#fff1cf")}
 if(["otter","cat","rabbit","seal","shark","turtle"].includes(kind)){oval(c,0,-14,kind==="shark"?22:16,kind==="shark"?13:10,cream)}
 if(kind==="turtle"){for(const side of [-1,1]){oval(c,side*18,-35,5,4,"#527f70");oval(c,side*22,-28,3,3,"#527f70")}}
 if(kind==="shark"){for(const side of [-1,1])for(let i=0;i<3;i++)line(c,side*(18+i*3),-23,side*(19+i*3),-17,"#567a99",1.5)}
 if(kind==="pufferfish"){oval(c,0,-15,17,12,cream);for(const side of [-1,1]){oval(c,side*20,-31,2,2,"#d29c60");oval(c,side*13,-42,2,2,"#d29c60")}}
 if(kind==="frog")oval(c,0,-13,17,8,"#dbe7a6");
 if(kind!=="crab")for(const side of [-1,1]){
  const ex=side*10,ey=kind==="frog"?-36:-29;
  if(emotion==="cry"||emotion==="yawn"||emotion==="facepalm"){line(c,ex-4,ey,ex+4,ey,INK,2.6);if(emotion==="cry")oval(c,ex+side*3,ey+8,2,4,"#a9e4f1",INK,1)}else if(happy){path(c,null,INK,2.5,p=>p.arc(ex,ey+2,4,Math.PI,TAU))}else{oval(c,ex,ey,3.3,blink?.8:panic?4.7:3.8,INK);if(!blink)oval(c,ex-1,ey-1,1,1,"#fff")}
  if(panic)line(c,ex-4,ey-9,ex+3,ey-11,INK,1.7)
 }
 if(kind==="penguin")poly(c,[[-7,-16],[0,-9],[7,-16],[0,-19]],"#edaa61",INK,1.5);
 else if(["cat","otter","rabbit","seal"].includes(kind)) {oval(c,0,-17,4,3,INK);line(c,0,-14,0,-11,INK,1.5);if(kind==="cat"||kind==="seal")for(const side of [-1,1]){line(c,side*14,-15,side*25,-19,INK,1.2);line(c,side*14,-12,side*25,-11,INK,1.2)}}
 else if(kind==="shark"){path(c,"#4e6277",INK,1.7,p=>{p.moveTo(-11,-16);p.quadraticCurveTo(0,0,11,-16);p.closePath()});for(const x of [-6,0,6])poly(c,[[x-2,-16],[x+2,-16],[x,-11]],"#fff5df")}
 else if(panic)oval(c,0,-15,4,5,INK);
 else path(c,null,INK,2,p=>p.arc(0,-17,6,.1,Math.PI-.1));
 if(emotion==="yawn")oval(c,0,-12,6,7,INK);else if(happy){path(c,"#8e4e56",INK,1.8,p=>{p.moveTo(-6,-12);p.quadraticCurveTo(0,3,6,-12);p.closePath()})}
 if(!panic){oval(c,-18,-19,4,2.4,"#f0a2a0aa");oval(c,18,-19,4,2.4,"#f0a2a0aa")}
 else {poly(c,[[28,-33],[25,-24],[31,-22],[34,-29]],"#a7e8ef",INK,1)}
 // Goggles perched on the forehead, not a face-obscuring blob.
 if(kind!=="frog"&&kind!=="crab"&&!["captain","beanie","crown","headphones"].includes(p.appearance?.accessory)){line(c,-19,-39,19,-39,"#3a6570",3);for(const side of [-1,1])oval(c,side*8,-43,7,5,"#83c5d7",INK,1.6)}
 accessory(c,p.appearance?.accessory||"none",suit,kind,t);
 if(emotion==="heart"){for(const i of [-1,1]){const x=i*37,y=-28-Math.sin(t*3+i)*5;path(c,"#ed8fa5",INK,1.3,p=>{p.moveTo(x,y+7);p.bezierCurveTo(x-19,y-6,x-5,y-15,x,y-6);p.bezierCurveTo(x+5,y-15,x+19,y-6,x,y+7);p.closePath()})}}
 if(emotion==="flex"){for(const i of [-1,1]){const x=i*35,y=-10;line(c,x-5,y-6,x+5,y+6,"#e7b361",2.5);line(c,x+5,y-6,x-5,y+6,"#e7b361",2.5)}}
 if(emotion==="yawn")text(c,"z z",34,-35,12,"#648d99");
 c.restore();
}
function fish(c,x,y,s,color){c.save();c.translate(x,y);c.scale(s,s);oval(c,0,0,24,12,color);poly(c,[[-18,0],[-37,-13],[-37,13]],color);oval(c,12,-3,2.5,2.5,INK);c.restore()}
function jelly(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);path(c,"#cdb2e2ba",null,0,p=>{p.moveTo(-26,2);p.bezierCurveTo(-30,-38,30,-38,26,2);p.quadraticCurveTo(0,14,-26,2);p.closePath()});for(let i=-2;i<=2;i++)path(c,null,"#e2c6e6bb",3,p=>{p.moveTo(i*9,6);p.bezierCurveTo(i*9+Math.sin(t+i)*9,19,i*9-8,32,i*9+4,46)});oval(c,-7,-9,2,2,INK);oval(c,7,-9,2,2,INK);c.restore()}
export const expeditions=["Kelp Carnival","Coral Crossing","The Sunken Snack Bar","Jellyfish Parade","Midnight Canyon","Deep Trouble"];
function ocean(c,depth,t,round=1){
 const z=depth>=600?3:depth>=400?2:depth>=200?1:0,colors=[["#a2e4e5","#3b9fb6","#2d7d9a"],["#7bbbd8","#4489b4","#305c90"],["#647fae","#3f5890","#283e6e"],["#485883","#293b66","#202d53"]][z];
 c.fillStyle=gradient(c,0,0,0,600,[[0,colors[0]],[.7,colors[1]],[1,colors[2]]]);c.fillRect(0,0,1000,600);
 for(let i=0;i<5;i++){let x=i*245-180;poly(c,[[x,0],[x+55,0],[x+280,420],[x+160,420]],"#e5ffef12")}
 for(let i=0;i<42;i++){let x=wrap(i*163.3,1000),y=wrap(i*51-t*(7+i%5*4),600);oval(c,x,y,1.5+i%3,1.5+i%3,null,"#e2f8f544",1.4)}
 for(let i=0;i<13;i++){const x=wrap(i*99+t*(12+i%3*5)+round*81,1130)-70,y=wrap(75+i%4*27-depth*.30,210)+14;if(z<2)fish(c,x,y,.5+i%3*.17,["#6ac6c8","#f2c97d","#b2e1d7"][i%3]);else jelly(c,x,y+25,.65+i%3*.18,t)}
 if(z<2){for(let j=0;j<7;j++){const x=j*165-10;path(c,null,"#348d9977",6,p=>{p.moveTo(x,380);p.bezierCurveTo(x-25,260,x+35,200,x+Math.sin(t*.6+j)*18,125+j%3*15)});for(let k=0;k<3;k++)oval(c,x+(k%2?8:-9),170+k*27,15,5,"#68bfae88")}}
 if(z===1){c.save();c.translate(770,168);c.rotate(-.18);poly(c,[[-125,18],[120,18],[90,55],[-95,55]],"#446d8a");rr(c,-70,-29,100,50,7,"#678da3");for(let i=0;i<3;i++)rr(c,-59+i*30,-18,19,17,4,"#395a76");line(c,54,18,54,-56,"#4f768f",6);line(c,25,-32,79,-32,"#4f768f",4);c.restore()}
 if(z===3){fish(c,wrap(t*7+260,1180)-100,115,2.4,"#35466a");oval(c,wrap(t*7+260,1180)-35,95,5,5,"#d6eb95")}
 // Six visual excursions, with ornaments drifting upward as the sub descends. No relation to hidden failure.
 const drift=wrap(145-depth*.6,260)-28;
 if(round===1||round===2){for(let i=0;i<6;i++){const x=80+i*176,y=drift+i%3*24;const coral=round===2?["#e7a2a7","#eece83","#91cdbb"][i%3]:"#78bfae";for(let j=-1;j<=1;j++){path(c,null,coral,8,p=>{p.moveTo(x,y+80);p.quadraticCurveTo(x+j*18,y+35,x+j*25,y+4+Math.abs(j)*14)});oval(c,x+j*25,y+5+Math.abs(j)*14,4,6,coral)}}}
 if(round===3){c.save();c.translate(190,drift+75);c.rotate(-.15);rr(c,-76,-32,152,96,9,"#658eaa","#355f7f",3);rr(c,-83,-36,166,23,6,"#e5ad81");for(let j=0;j<3;j++)rr(c,-57+j*42,8,34,35,5,"#9ad2d7","#3e6d8c",2);text(c,"SNACKS",0,-20,15,"#fff3c4");c.restore()}
 if(round===4){for(let i=0;i<7;i++)jelly(c,wrap(i*162+t*10,1130)-65,wrap(i*38+drift,230),1.1+i%3*.18,t)}
 if(round===5){for(let i=0;i<5;i++){const x=i*250-60;poly(c,[[x,230],[x+50,drift],[x+115,drift+30],[x+160,230]],z>1?"#314b72aa":"#437c8b88");oval(c,x+78,drift+21,7,3,"#91ded3aa")}}
 if(round===6){const x=wrap(t*16+round*55,1350)-160,y=drift+75;c.save();c.translate(x,y);oval(c,0,0,110,42,z>1?"#344f79":"#639eae");poly(c,[[-95,0],[-149,-44],[-134,0],[-149,38]],z>1?"#344f79":"#639eae");oval(c,65,-9,7,7,"#d7e8df");oval(c,67,-9,3,3,INK);path(c,null,"#b3d8d7",3,p=>p.arc(74,7,12,0,Math.PI));c.restore()}
}
function cabin(c,t,depth,stress,lobby,round){
 const shell="#83c8c7",rim="#246b82",wall="#b5dfd5",pale="#ecdfbf";
 c.fillStyle=wall;c.fillRect(0,0,1000,600);
 // Three oversized windows: soft rounded teal framing, no brass or industrial rivets.
 c.save();c.beginPath();for(const [x,w] of [[24,282],[318,364],[694,282]])c.roundRect(x,24,w,214,43);c.clip();ocean(c,depth,t,round);c.restore();
 for(const [x,w] of [[24,282],[318,364],[694,282]]){rr(c,x,24,w,214,43,null,rim,13);rr(c,x+5,29,w-10,204,37,null,"#79c6cd",5);path(c,null,"#f6ffed66",5,p=>{p.moveTo(x+30,55);p.quadraticCurveTo(x+47,40,x+80,40)})}
 // Cheerful cabin arches and small ceiling lamps.
 rr(c,-20,-18,1040,45,12,"#4a9da8",rim,3);
 for(const x of [150,500,850]){rr(c,x-40,6,80,14,7,"#ffedb7",rim,3);line(c,x-26,10,x+26,10,"#fff9e3",3)}
 rr(c,10,239,980,326,25,"#9dd1cb",rim,4);
 rr(c,26,253,948,306,21,"#d0e8d9",null);
 for(const x of [38,962]){rr(c,x-12,274,24,210,10,"#75b5ba",rim,2);oval(c,x,295,5,5,"#f4c77b");oval(c,x,319,5,5,"#87d7a4")}
 // Little pressure meter and loose ceiling handles become increasingly frantic.
 for(const x of [282,718]){c.save();c.translate(x,21);c.rotate(Math.sin(t*(2+stress*8))*.04*(1+stress*4));line(c,0,0,0,28,rim,3);rr(c,-11,25,22,14,6,null,rim,4);c.restore()}
 oval(c,500,247,32,14,"#fff4d6",rim,2);line(c,500,251,500+Math.cos(Math.PI*(1-stress))*22,251-Math.sin(Math.PI*stress)*10,"#d86e72",3);
 // Floor/foreground safety stripe, cabin control ledge.
 rr(c,-20,525,1040,83,20,"#4e9da9",rim,4);rr(c,-10,529,1020,10,5,"#afe1d5");rr(c,99,550,802,11,5,"#2b6c80");for(const x of [74,926])rr(c,x-19,545,38,17,7,"#f0cd84",rim,2);
 if(stress>.35){c.fillStyle="rgba(239,122,116,"+((stress-.35)*.24)+")";c.fillRect(0,0,1000,600);for(const x of [80,920]){oval(c,x,14,15,10,stress>.75?"#f58887":"#f5bc79",rim,2)}}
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
 else if(style==="teacup"){path(c,color,INK,2.6,p=>{p.moveTo(-22,-13);p.lineTo(22,-13);p.quadraticCurveTo(18,20,0,20);p.quadraticCurveTo(-18,20,-22,-13);p.closePath()});oval(c,26,0,8,10,null,INK,5);oval(c,26,0,8,10,null,color,3);oval(c,0,-13,23,6,"#f8e9c4",INK,2);oval(c,0,-17,13,15,"#bce5df",INK,2);rr(c,-24,18,48,7,3,"#eedac2",INK,2)}
 else{rr(c,-15,-26,30,48,14,color,INK,2.6);oval(c,0,-9,10,11,"#a6e0df",INK,2);poly(c,[[-15,12],[-21,24],[-9,20]],color,INK);poly(c,[[15,12],[21,24],[9,20]],color,INK)}
 if(player){const kind=crewSpecies(player.id,player.appearance?.animal);const fur={otter:"#b98864",axolotl:"#f4b4c4",cat:"#f4c58c",frog:"#93c989",penguin:"#526d87",rabbit:"#ead9d1",pufferfish:"#f0ce7d",crab:"#ed8b81",seal:"#9aafb7",shark:"#85a9c6",turtle:"#7db399",octopus:"#ce9dcc"}[kind];const yy=style==="teacup"?-17:-7;oval(c,0,yy,7,7,fur,INK,1);for(const x of [-2.5,2.5])oval(c,x,yy-1,1.1,1.3,INK);path(c,null,INK,1,p=>p.arc(0,yy+1,2,0,Math.PI))}
 for(let i=0;i<5;i++){const k=wrap(age*3+i*.19,1);oval(c,Math.sin(k*6+i)*6,27+k*35,2+k*3,2+k*3,null,"#e3f9f5bb",1.4)}
 c.restore()
}
export function drawPodPortrait(canvas,p){const c=canvas.getContext("2d");if(!c)return;c.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);c.clearRect(0,0,100,100);rr(c,2,2,96,96,22,"#d9efe4");pod(c,50,46,1.15,crewColor(p.id,p.appearance?.suit),p.appearance?.pod,p,0)}
export class DiveScene{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d");this.motion=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??false;this.reset()}
 reset(){this.key="";this.pods=[];this.impact=-1e9;this.me=null;this.diveKey="";this.lastDraw=0;this.focus="";this.emotions=new Map();this.reactionId=0;this.escapeAt=-1e9}
 receive(s,id){this.me=id;for(const m of s.messages||[]){if(m.id>this.reactionId){this.reactionId=m.id;this.emotions.set(m.player,{code:m.code,until:performance.now()+1600})}}const dive=s.match+":"+s.round;if(dive!==this.diveKey){this.pods=[];this.impact=-1e9;this.diveKey=dive;this.focus=""}const k=eventKey(s);if(k&&k!==this.key){const now=performance.now();if(s.last.escaped.length)this.escapeAt=now;this.pods=s.last.escaped.map((id,i)=>{const player=s.players.find(p=>p.id===id);return {start:now+(i%12)*34,x:130+(i%12)*65,color:crewColor(id,player?.appearance?.suit),style:player?.appearance?.pod,player,lane:Math.floor(i/12)}});if(s.last.imploded)this.impact=now}this.key=k}
 draw(s,fraction){
  const canvas=this.canvas,c=this.ctx;if(!c||!canvas.clientWidth||!canvas.clientHeight)return;
  const now=performance.now();if(now-this.lastDraw<33)return;this.lastDraw=now;
  const dpr=Math.min(2,globalThis.devicePixelRatio||1),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.setTransform(w/1000,0,0,h/600,0,0);c.clearRect(0,0,1000,600);
  const t=this.motion?0:now/1000,depth=s.phase==="dive"?s.depth+fraction*100:s.depth,stress=clamp((depth-120)/600),failed=!!s.last?.imploded&&s.phase!=="dive",age=(now-this.impact)/1000,lobby=canvas.id==="lobbyScene";
  const seats=seatLayout(visibleCrew(s,this.me));canvas.dataset.renderedCrewCount=String(seats.length);
  c.save();if(!this.motion&&stress>.62&&!failed)c.translate(Math.sin(t*22)*(1+stress*3),Math.cos(t*19)*(1+stress*2));cabin(c,t,depth,stress,lobby,s.round||1);
  if(!lobby)hullDamage(c,t,failed?s.depth+100:depth,this.motion);
  if(seats.length>=1&&seats.length<=4&&s.phase==="dive"){const g=c.createRadialGradient(500,365,45,500,365,520);g.addColorStop(0,seats.length===1?"#fff2a7bb":"#fff4b255");g.addColorStop(1,"#17465777");c.fillStyle=g;c.fillRect(0,239,1000,286);for(const seat of seats){const glow=c.createRadialGradient(seat.x,seat.y-35,10,seat.x,seat.y-35,105);glow.addColorStop(0,"#fff0bb70");glow.addColorStop(1,"#fff0bb00");c.fillStyle=glow;c.fillRect(seat.x-110,seat.y-145,220,220)}}
  const byRow=new Map();for(const seat of seats){if(!byRow.has(seat.row))byRow.set(seat.row,[]);byRow.get(seat.row).push(seat)}
  for(const row of byRow.values()){
   const y=row[0].y,scale=row[0].scale;
   // Exactly one animal per occupant, with adaptive tiered seating (12 = 3 rows of 4).
   rr(c,64,y-3*scale,872,Math.max(12,23*scale),Math.min(12,8*scale),"#65aeb5","#357c91",2.5);
   rr(c,70,y-3*scale,860,Math.max(3,5*scale),3,"#a6dfd6");
   for(const seat of row){const em=this.emotions.get(seat.player.id),emotion=em&&em.until>now?em.code:now-this.escapeAt<700&&stress>.45?"panic":"";animal(c,seat,t,stress,seat.player.id===this.me,emotion,seat.player.id===this.focus);if(seats.length<=12){const name=seat.player.id===this.me?"YOU":String(seat.player.name||"Crew").slice(0,15);text(c,name,seat.x,Math.min(521,seat.y+30*seat.scale),seats.length<=4?Math.min(26,13*seat.scale):12,"#285367",750)}}
   if(seats.length>12){for(const seat of row)if(seat.player.id===this.me||seat.player.id===this.focus){text(c,seat.player.id===this.me?"YOU":String(seat.player.name).slice(0,12),seat.x,seat.y+28*seat.scale,Math.max(10,13*seat.scale),"#204c60")}}
  }
  if(!seats.length&&!failed)text(c,"Everyone made it out!",500,380,25,"#377389");
  const words={stay:"I am staying!",escape:"Everybody out!",trust:"Trust me.",chicken:"Chicken!",cheer:"You got this!",panic:"Oh no!",laugh:"Ha ha!",respect:"Respect!",wave:"Wave!",dance:"Dance!",salute:"Salute!",facepalm:"Facepalm!",heart:"Heart!",cry:"Cry!",flex:"Flex!",yawn:"Yawn!"};
  if(s.phase==="dive"&&seats.length<=12){const newest=(s.messages||[]).slice(-1)[0],seat=newest&&seats.find(v=>v.player.id===newest.player);if(seat&&words[newest.code]){const txt=words[newest.code],x=clamp(seat.x,110,890),y=Math.max(92,seat.y-66*seat.scale);rr(c,x-104,y-32,208,34,10,"#fff9e6","#477b88",2);text(c,txt,x,y-10,18,"#32566a",800)}}
  // Launches are derived from resolved escape IDs only and occur beyond the cabin window.
  c.save();c.beginPath();for(const [x,w] of [[31,268],[325,350],[701,268]])c.roundRect(x,31,w,200,35);c.clip();
  for(const p of this.pods){const a=(now-p.start)/1750;if(!this.motion&&a>=0&&a<1){const rise=a*a*(3-2*a);pod(c,p.x+Math.sin(a*3+p.lane)*22,247-rise*310-p.lane*7,seats.length>32?.45:1.03,p.color,p.style,p.player,a)}}
  c.restore();

  c.restore();
  if(failed){const a=this.motion?1:clamp(age/1.5);if(!this.motion&&a<.35){c.save();c.translate(500,300);c.scale(1-.08*Math.sin(a*9),1+.06*Math.sin(a*9));c.translate(-500,-300);for(const x of [160,500,835])path(c,null,"#eef9e9cc",5,p=>{p.moveTo(x,22);p.lineTo(x+22,87);p.lineTo(x-17,132);p.lineTo(x+15,230);p.moveTo(x+22,87);p.lineTo(x+81,109);p.moveTo(x-17,132);p.lineTo(x-69,153)});c.restore()}
 c.fillStyle="rgba(31,57,83,"+(.45+.25*a)+")";c.fillRect(0,0,1000,600);if(a<1){oval(c,500,300,45+a*470,25+a*260,null,"rgba(223,247,236,"+((1-a)*.85)+")",12);for(let i=0;i<24;i++){const angle=i*2.399;const x=500+Math.cos(angle)*(45+a*430),y=300+Math.sin(angle)*(25+a*270);rr(c,x,y,10,5,2,i%2?"#efd19b":"#8dd3d5")}}}
  const fade=gradient(c,0,530,0,600,[[0,"#1b617700"],[1,"#123b53cc"]]);c.fillStyle=fade;c.fillRect(0,530,1000,70)
 }
}

export function drawPortrait(canvas,p){const c=canvas.getContext("2d");if(!c)return;c.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);c.clearRect(0,0,100,100);rr(c,2,2,96,96,24,"#d9efe4");animal(c,{player:p,x:50,y:69,scale:.79},1,0,false)}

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
