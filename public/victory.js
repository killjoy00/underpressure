// Earned personal animation collection. Browser storage is intentionally not an online credential.
import {drawVictory} from "./scene.js";
import {getStats} from "./logbook.js";
import {roundWinners} from "./round-awards.js";
const $=id=>document.getElementById(id);
export const collection=[
 {id:"confetti",name:"Confetti Splash",requirement:"Available from the start",earned:()=>true},
 {id:"bubble",name:"Bubble Burst",requirement:"Complete one expedition",earned:s=>s.matches>=1},
 {id:"salute",name:"Captain's Salute",requirement:"Finish first or tied first",earned:s=>s.wins>=1},
 {id:"glow",name:"Abyssal Glow",requirement:"Escape at 600 m or deeper",earned:s=>s.deepest>=600},
 {id:"spotlight",name:"Last Aboard",requirement:"Escape as the final diver",earned:s=>s.solos>=1},
 {id:"carnival",name:"Coral Carnival",requirement:"Complete ten expeditions",earned:s=>s.matches>=10}
];
let unlocked=new Set(["confetti"]),selected="confetti",draft="confetti",stage=null,started=0,stageKey="",profileFn=()=>({}),lastFrame=0,previewStart=0;
try{const v=JSON.parse(localStorage.getItem("up-victories")||"{}");for(const id of v.unlocked||[])if(collection.some(c=>c.id===id))unlocked.add(id);if(unlocked.has(v.selected))selected=v.selected}catch{}
function persist(){try{localStorage.setItem("up-victories",JSON.stringify({unlocked:[...unlocked],selected}))}catch{}}
export function updateUnlocks(){const stats=getStats("all"),newOnes=[];for(const c of collection)if(!unlocked.has(c.id)&&c.earned(stats)){unlocked.add(c.id);newOnes.push(c.name)}persist();return newOnes}
function renderCollection(){const c=collection.find(c=>c.id===draft)||collection[0];$("victoryRequirement").textContent=(unlocked.has(c.id)?"Unlocked · ":"Locked · ")+c.requirement;$("equipVictory").disabled=!unlocked.has(c.id);$("equipVictory").textContent=draft===selected?"Equipped":"Equip "+c.name;const nodes=collection.map(x=>{const b=document.createElement("button");b.type="button";b.className="victory-option"+(draft===x.id?" selected-look":"");b.setAttribute("aria-pressed",String(draft===x.id));const name=document.createElement("strong");name.textContent=x.name;const status=document.createElement("small");status.textContent=x.id===selected?"Equipped":unlocked.has(x.id)?"Unlocked":"Locked · "+x.requirement;b.append(name,status);b.onclick=()=>{const wasFocused=document.activeElement===b;draft=x.id;previewStart=performance.now();renderCollection();if(wasFocused)$("victoryOptions").querySelector("[aria-pressed=true]")?.focus({preventScroll:true})};return b});$("victoryOptions").replaceChildren(...nodes)}
export function installVictory(profile){profileFn=profile;updateUnlocks();const open=()=>{updateUnlocks();draft=selected;previewStart=performance.now();renderCollection();$("victoryLocker").showModal()};$("victoryButton").onclick=$("resultVictory").onclick=open;$("closeVictory").onclick=()=>$("victoryLocker").close();$("equipVictory").onclick=()=>{if(!unlocked.has(draft))return;selected=draft;persist();renderCollection()}}
export function renderVictory(s,id){const final=s.phase==="finished",show=final||s.phase==="break";$("resultVictory").hidden=!final;if(!show){stage=null;stageKey="";$("victoryStage").hidden=true;return}const key=s.matchStarted+":"+s.match+":"+s.round+":"+s.phase+":"+id;if(key===stageKey)return;stageKey=key;const players=s.players.filter(p=>p.status!=="spectator"),best=Math.max(...players.map(p=>p.total));const winners=final?players.filter(p=>p.total===best).sort((a,b)=>a.id.localeCompare(b.id)):roundWinners(s);const p=winners.find(p=>p.id===id)||winners[0];if(!p){stage=null;$("victoryStage").hidden=true;return;}const style=p.id===id?selected:"confetti";stage={p,style};started=performance.now();$("victoryWinner").textContent=(p.id===id?"You":p.name)+(winners.length>1?" · joint winner":final?" · expedition champion":" · dive champion");$("victoryStyle").textContent=collection.find(c=>c.id===style).name;$("victoryStage").hidden=false;
 const earned=final?updateUnlocks():[];if(earned.length){const n=$("newBadges");n.hidden=false;n.textContent=(n.textContent?n.textContent+" · ":"")+"New victory animation: "+earned.join(", ")}
}
export function resetVictory(){stage=null;stageKey="";$("victoryStage").hidden=true;$("resultVictory").hidden=true}
export function frameVictory(reduced){const now=performance.now();if(now-lastFrame<40)return;lastFrame=now;if(stage&&!$("victoryStage").hidden)drawVictory($("victoryCanvas"),stage.p,stage.style,Math.min(8,(now-started)/1000),reduced);if($("victoryLocker").open)drawVictory($("victoryPreview"),{id:"preview",appearance:profileFn()},draft,(now-previewStart)/1000,reduced)}
