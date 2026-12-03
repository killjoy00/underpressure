import {animals,suits,reactions} from "./match.mjs";
import {drawPortrait} from "./scene.js";
const $=id=>document.getElementById(id),cap=x=>x?x[0].toUpperCase()+x.slice(1):"";
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
function portrait(p,size){const c=el("canvas","animal-portrait");c.width=c.height=size*2;c.style.width=c.style.height=size+"px";drawPortrait(c,p);return c}
export const profile=()=>({animal:$("animal").value,suit:$("suit").value});
export function installSocial({audio,send,identity,online}){
 for(const [a,b] of [["animal","suit"],["gameAnimal","gameSuit"]]){for(const v of animals)$(a).append(new Option(cap(v),v));for(const v of suits)$(b).append(new Option(cap(v),v))}
 let saved={};try{saved=JSON.parse(localStorage.getItem("up-profile")||"{}")}catch{}if(saved.name)$("name").value=saved.name;if(animals.includes(saved.animal))$("animal").value=saved.animal;if(suits.includes(saved.suit))$("suit").value=saved.suit;
 const update=()=>{localStorage.setItem("up-profile",JSON.stringify({name:$("name").value,...profile()}));drawPortrait($("profilePortrait"),{id:"preview",appearance:profile()})};for(const id of ["animal","suit","name"])$(id).addEventListener("input",update);update();
 $("saveIdentity").onclick=()=>identity({animal:$("gameAnimal").value,suit:$("gameSuit").value});
 $("quick").disabled=!online;
 const settings=()=>{$("sound").textContent=audio.muted?"Sound off":"Sound on";$("haptics").textContent=audio.haptics?"Vibration on":"Vibration off"};
 $("sound").onclick=()=>{audio.mute();settings()};$("haptics").onclick=()=>{audio.vibration();settings()};settings();
 $("help").onclick=()=>$("howTo").showModal();$("closeHelp").onclick=()=>{localStorage.setItem("up-tutorial","1");$("howTo").close()};if(!localStorage.getItem("up-tutorial"))$("help").classList.add("new-tip");
 for(const [code,label] of Object.entries(reactions)){const b=el("button","reaction-button",label);b.type="button";b.onclick=async()=>{const buttons=$("reactions").querySelectorAll("button");buttons.forEach(x=>x.disabled=true);try{await send(code);audio.cue("react")}finally{setTimeout(()=>buttons.forEach(x=>x.disabled=false),1600)}};$("reactions").append(b)}
}
let rosterKey="",resultKey="",feedKey="",identityKey="";
export function resetSocial(){rosterKey=resultKey=feedKey=identityKey=""}
function ranked(players){const a=players.filter(p=>p.status!=="spectator").sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id));return a.map(p=>({...p,rank:a.findIndex(q=>q.total===p.total)+1}))}
export function renderSocial(s,id){
 const me=s.players.find(p=>p.id===id),rank=ranked(s.players),aboard=s.players.filter(p=>p.status==="aboard"),solo=s.phase==="dive"&&aboard.length===1?aboard[0]:null;
 $("ocean").classList.toggle("solo",!!solo);$("soloLine").hidden=!solo;if(solo){$("soloBadge").textContent=solo.id===id?"YOU'RE LAST ABOARD!":solo.name+" · LAST ABOARD";$("soloLine").textContent=solo.name+" can bank "+s.points+" pts — or go deeper."}
 $("spectatorLabel").hidden=s.phase!=="dive"||me?.status==="aboard";$("spectatorLabel").textContent=solo?"All eyes on "+solo.name+"! Cheer or taunt.":"You're watching live. Send the crew a reaction!";
 $("queueInfo").hidden=!s.publicRoom||s.phase!=="lobby";$("queueInfo").textContent=s.queueDeadline?"Crew assembled. Starting shortly.":"Waiting for at least 3 divers…";
 $("identityPanel").hidden=!["lobby","finished"].includes(s.phase);const ik=id+":"+me?.appearance?.animal+":"+me?.appearance?.suit;if(ik!==identityKey&&me?.appearance){identityKey=ik;$("gameAnimal").value=me.appearance.animal;$("gameSuit").value=me.appearance.suit;drawPortrait($("gamePortrait"),me)}
 $("socialTitle").textContent=s.phase==="dive"&&me?.status!=="aboard"?"Spectator reactions":"Crew chatter";
 const msgs=s.messages||[],fk=msgs.map(m=>m.id).join(",");if(fk!==feedKey){feedKey=fk;$("feed").replaceChildren(...msgs.slice(-3).reverse().map(m=>{const p=s.players.find(p=>p.id===m.player),n=el("div","chat-line");n.append(el("b","",p?.id===id?"You":p?.name||"Diver"),el("span","",reactions[m.code]||""));return n}));$("feed").hidden=!msgs.length}
 const rk=s.revision+":"+s.phase+":"+id;if(rk!==rosterKey){rosterKey=rk;$("crew").replaceChildren(...[...rank,...s.players.filter(p=>p.status==="spectator")].map(p=>{const row=el("div","crew "+p.status+(p.id===id?" own-crew":"")),n=el("div","crew-name");n.append(el("strong","",p.name+(p.id===id?" (you)":"")),el("small","",cap(p.status)+(p.connected===false?" · away":"")+(p.personality?" · "+p.personality:"")));row.append(el("span","place",p.rank?"#"+p.rank:"–"),portrait(p,32),n,el("b","crew-points",p.total+" pts"));return row}));$("leaderLine").textContent=rank.length?"#"+(rank.find(p=>p.id===id)?.rank??"–")+" · "+rank[0].name+" leads with "+rank[0].total+" pts":""}
 const show=["break","finished"].includes(s.phase),key=s.match+":"+s.round+":"+s.phase;$("results").hidden=!show;if(show&&key!==resultKey){resultKey=key;const final=s.phase==="finished",out=s.soloOutcome,holdout=out&&s.players.find(p=>p.id===out.id);
 $("resultTitle").textContent=final?(rank.filter(p=>p.rank===1).length>1?"Joint winners!":"The winner!"):s.last?.imploded?"That went badly.":"Everyone made it!";
 $("resultSub").textContent=out?(out.escaped?holdout?.name+" held out and banked "+out.points+" points!":holdout?.name+" rode it all the way to disaster."):final?"Six dives. One deep trouble.":"Dive "+s.round+" complete.";
 $("podium").replaceChildren(...rank.filter((p,i)=>i<3||final&&p.rank===1).map(p=>{const n=el("div","podium-slot place-"+p.rank);n.append(el("b","podium-rank","#"+p.rank),portrait(p,48),el("strong","",p.id===id?"You":p.name),el("span","",p.total+" pts"));if(!final)n.append(el("small","","+"+(p.earned||0)+" this dive"));return n}));
 $("rankMoves").replaceChildren(...rank.filter(p=>p.id===id||p.previousRank&&p.previousRank!==p.rank).slice(0,6).map(p=>{const m=p.previousRank?p.previousRank-p.rank:0;return el("div","rank-move",p.name+" · "+(m>0?"↑ "+m+" places":m<0?"↓ "+(-m)+" places":"#"+p.rank))}));
 $("awards").replaceChildren();if(final)for(const [field,label] of [["deepest","Deepest Diver"],["early","Early Bird"],["implosions","Deep Trouble"],["soloEscapes","Last Aboard Legend"]]){const top=Math.max(0,...rank.map(p=>p[field]||0));if(top>0){const card=el("div","award");card.append(el("b","",label),el("span","",rank.filter(p=>p[field]===top).map(p=>p.name).join(", ")),el("small","",field==="deepest"?top+" m":String(top)));$("awards").append(card)}}$("results").classList.remove("celebrate");void $("results").offsetWidth;$("results").classList.toggle("celebrate",final)}
}
