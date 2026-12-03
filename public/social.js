import {animals,suits,accessories,podStyles,reactions,emotes} from "./match.mjs";
import {drawPortrait,drawPodPortrait,crewColor} from "./scene.js";
const $=id=>document.getElementById(id),cap=x=>x?x[0].toUpperCase()+x.slice(1):"";
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
function portrait(p,size){const c=el("canvas","animal-portrait");c.width=c.height=size*2;c.style.width=c.style.height=size+"px";drawPortrait(c,p);return c}
const fields={animal:"animal",suit:"suit",accessory:"accessory",pod:"podStyle"},gameFields={animal:"gameAnimal",suit:"gameSuit",accessory:"gameAccessory",pod:"gamePod"};
const choices={animal:animals,suit:suits,accessory:accessories,pod:podStyles};
const defaults={animal:"otter",suit:"sunshine",accessory:"none",pod:"classic"};
const lookFrom=map=>Object.fromEntries(Object.entries(map).map(([k,id])=>[k,$(id).value||defaults[k]]));
function setLook(map,value){for(const [k,id] of Object.entries(map))$(id).value=choices[k].includes(value?.[k])?value[k]:defaults[k]}
export const profile=()=>lookFrom(fields);
function installWardrobe(update,identity){
 const dlg=$("wardrobe"),tabs=[...dlg.querySelectorAll("[data-tab]")];let tab="animal",draft={...defaults},scope="lobby";
 const descriptions={otter:"Always up for a dive",axolotl:"Tiny gills, big plans",cat:"Nine lives? Not in this sub.",frog:"Hops into trouble",penguin:"Cool under pressure",rabbit:"Fast on the escape button",pufferfish:"Pressure is personal",crab:"A little snappy",seal:"Slick escape artist",shark:"All smiles, no guarantees",turtle:"Slow and steady-ish",octopus:"Eight arms, one decision"};
 const updatePreview=()=>{const q={id:"wardrobe",appearance:draft};drawPortrait($("wardrobePortrait"),q);drawPodPortrait($("wardrobePod"),q);$("wardrobeName").textContent=cap(draft.animal)+" · "+cap(draft.suit);$("wardrobeDescription").textContent=descriptions[draft.animal]};
 function render(){updatePreview();for(const b of tabs)b.setAttribute("aria-selected",String(b.dataset.tab===tab));const nodes=choices[tab].map(value=>{const b=el("button","wardrobe-option"+(draft[tab]===value?" selected-look":""));b.type="button";b.setAttribute("aria-pressed",String(draft[tab]===value));const look={...draft,[tab]:value};if(tab==="suit"){const sw=el("div","suit-swatch");sw.style.background=crewColor("wardrobe",value);b.append(sw)}else{const c=el("canvas","wardrobe-thumb");c.width=c.height=128;(tab==="pod"?drawPodPortrait:drawPortrait)(c,{id:"wardrobe",appearance:look});b.append(c)}b.append(el("span","",cap(value)));b.onclick=()=>{draft=look;render()};return b});$("wardrobeOptions").replaceChildren(...nodes);$("wardrobeOptions").dataset.tab=tab}
 function open(which){scope=which;draft=lookFrom(which==="lobby"?fields:gameFields);tab="animal";render();dlg.showModal()}
 $("wardrobeButton").onclick=()=>open("lobby");$("gameWardrobe").onclick=()=>open("game");$("closeWardrobe").onclick=()=>dlg.close();
 for(const b of tabs)b.onclick=()=>{tab=b.dataset.tab;render()};
 $("randomLook").onclick=()=>{for(const k in choices)draft[k]=choices[k][Math.floor(Math.random()*choices[k].length)];render()};
 $("applyLook").onclick=async()=>{const b=$("applyLook");b.disabled=true;try{if(scope==="game"){const accepted=await identity(draft);if(!accepted)return;setLook(gameFields,draft)}setLook(fields,draft);update();dlg.close()}finally{b.disabled=false}};
}
export function installSocial({audio,send,identity,online}){
 for(const map of [fields,gameFields])for(const [k,id] of Object.entries(map))for(const v of choices[k])$(id).append(new Option(cap(v),v));
 let saved={};try{saved=JSON.parse(localStorage.getItem("up-profile")||"{}")}catch{}if(saved.name)$("name").value=saved.name;setLook(fields,saved);
 const update=()=>{const look=profile();localStorage.setItem("up-profile",JSON.stringify({name:$("name").value,...look}));drawPortrait($("profilePortrait"),{id:"preview",appearance:look});$("lookName").textContent=$("name").value.trim()||"Diver";$("lookDetails").textContent=cap(look.animal)+" · "+cap(look.suit)+(look.accessory!=="none"?" · "+cap(look.accessory):"")};
 $("name").addEventListener("input",update);update();installWardrobe(update,identity);
 $("saveIdentity").onclick=async()=>{const look=lookFrom(gameFields);if(await identity(look)){setLook(fields,look);update()}};
 $("quick").disabled=!online;
 const settings=()=>{$("sound").textContent=audio.muted?"Sound off":"Sound on";$("haptics").textContent=audio.haptics?"Vibration on":"Vibration off"};
 $("sound").onclick=()=>{audio.mute();settings()};$("haptics").onclick=()=>{audio.vibration();settings()};settings();
 $("help").onclick=()=>$("howTo").showModal();$("closeHelp").onclick=()=>{localStorage.setItem("up-tutorial","1");$("howTo").close()};if(!localStorage.getItem("up-tutorial"))$("help").classList.add("new-tip");
 for(const [code,label] of Object.entries(reactions)){const isEmote=Object.hasOwn(emotes,code),b=el("button","reaction-button"+(isEmote?" emote-button":""),label);b.type="button";b.dataset.code=code;b.onclick=async()=>{const buttons=document.querySelectorAll("#reactions button,#emotes button");buttons.forEach(x=>x.disabled=true);try{await send(code);audio.cue("react")}finally{setTimeout(()=>buttons.forEach(x=>x.disabled=false),1600)}};$(isEmote?"emotes":"reactions").append(b)}
}
let rosterKey="",resultKey="",feedKey="",identityKey="";
export function resetSocial(){rosterKey=resultKey=feedKey=identityKey=""}
function ranked(players){const a=players.filter(p=>p.status!=="spectator").sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id));return a.map(p=>({...p,rank:a.findIndex(q=>q.total===p.total)+1}))}
export function renderSocial(s,id){
 const me=s.players.find(p=>p.id===id),rank=ranked(s.players),aboard=s.players.filter(p=>p.status==="aboard"),solo=s.phase==="dive"&&aboard.length===1?aboard[0]:null;
 $("ocean").classList.toggle("solo",!!solo);$("liveChatter").hidden=!(s.messages||[]).length||s.phase!=="dive";$("soloLine").hidden=!solo;if(solo){$("soloBadge").textContent=solo.id===id?"YOU'RE LAST ABOARD!":solo.name+" · LAST ABOARD";$("soloLine").textContent=solo.name+" can bank "+s.points+" pts — or go deeper."}
 $("spectatorLabel").hidden=s.phase!=="dive"||me?.status==="aboard";$("spectatorLabel").textContent=solo?"All eyes on "+solo.name+"! Cheer or taunt.":"You're watching live. Send the crew a reaction!";
 $("queueInfo").hidden=!s.publicRoom||s.phase!=="lobby";$("queueInfo").textContent=s.queueDeadline?"Crew assembled. Starting shortly.":"Waiting for at least 3 divers…";
 $("identityPanel").hidden=!["lobby","finished"].includes(s.phase);const ik=id+":"+JSON.stringify(me?.appearance);if(ik!==identityKey&&me?.appearance){identityKey=ik;setLook(gameFields,me.appearance);drawPortrait($("gamePortrait"),me);$("gameLookName").textContent=me.name+" · "+cap(me.appearance.animal)}
 $("socialTitle").textContent=s.phase==="dive"&&me?.status!=="aboard"?"Spectator reactions":"Crew chatter";
 const msgs=s.messages||[],fk=msgs.map(m=>m.id).join(",");if(fk!==feedKey){feedKey=fk;$("feed").replaceChildren(...msgs.slice(-3).reverse().map(m=>{const p=s.players.find(p=>p.id===m.player),n=el("div","chat-line");n.append(el("b","",p?.id===id?"You":p?.name||"Diver"),el("span","",reactions[m.code]||""));return n}));$("feed").hidden=!msgs.length;const latest=msgs.at(-1);$("liveChatter").hidden=!latest||s.phase!=="dive";if(latest){const who=s.players.find(p=>p.id===latest.player);$("liveChatter").textContent=(who?.id===id?"You":who?.name||"Diver")+": "+(reactions[latest.code]||"")}}
 const rk=s.revision+":"+s.phase+":"+id;if(rk!==rosterKey){rosterKey=rk;$("crew").replaceChildren(...[...rank,...s.players.filter(p=>p.status==="spectator")].map(p=>{const row=el("div","crew "+p.status+(p.id===id?" own-crew":"")),n=el("div","crew-name");n.append(el("strong","",p.name+(p.id===id?" (you)":"")),el("small","",cap(p.status)+(p.connected===false?" · away":"")+(p.personality?" · "+p.personality:"")));row.append(el("span","place",p.rank?"#"+p.rank:"–"),portrait(p,32),n,el("b","crew-points",p.total+" pts"));return row}));$("leaderLine").textContent=rank.length?"#"+(rank.find(p=>p.id===id)?.rank??"–")+" · "+rank[0].name+" leads with "+rank[0].total+" pts":""}
 const show=["break","finished"].includes(s.phase),key=s.match+":"+s.round+":"+s.phase;$("results").hidden=!show;if(show&&key!==resultKey){resultKey=key;const final=s.phase==="finished",out=s.soloOutcome,holdout=out&&s.players.find(p=>p.id===out.id);
 $("resultTitle").textContent=final?(rank.filter(p=>p.rank===1).length>1?"Joint winners!":(rank[0]?.name||"Diver")+" wins!"):s.last?.imploded?"That went badly.":"Everyone made it!";
 $("resultSub").textContent=out?(out.escaped?holdout?.name+" held out and banked "+out.points+" points!":holdout?.name+" rode it all the way to disaster."):final?"Six dives complete · You finished #"+(rank.find(p=>p.id===id)?.rank??"–"):"Dive "+s.round+" complete.";
 $("podium").replaceChildren(...rank.filter((p,i)=>i<3||final&&p.rank===1).map(p=>{const n=el("div","podium-slot place-"+p.rank);n.append(el("b","podium-rank","#"+p.rank),portrait(p,48),el("strong","",p.id===id?"You":p.name),el("span","",p.total+" pts"));if(!final)n.append(el("small","","+"+(p.earned||0)+" this dive"));return n}));
 $("rankMoves").replaceChildren(...rank.filter(p=>p.id===id||p.previousRank&&p.previousRank!==p.rank).slice(0,6).map(p=>{const m=p.previousRank?p.previousRank-p.rank:0;return el("div","rank-move",p.name+" · "+(m>0?"↑ "+m+" places":m<0?"↓ "+(-m)+" places":"#"+p.rank))}));
 $("awards").replaceChildren();if(final)for(const [field,label] of [["deepest","Deepest Diver"],["early","Early Bird"],["implosions","Deep Trouble"],["soloEscapes","Last Aboard Legend"]]){const top=Math.max(0,...rank.map(p=>p[field]||0));if(top>0){const card=el("div","award");card.append(el("b","",label),el("span","",rank.filter(p=>p[field]===top).map(p=>p.name).join(", ")),el("small","",field==="deepest"?top+" m":String(top)));$("awards").append(card)}}$("results").classList.remove("celebrate");void $("results").offsetWidth;$("results").classList.toggle("celebrate",final);$("results").querySelector(".result-confetti").replaceChildren(...(final?Array.from({length:24},(_,i)=>{const bit=el("i","");bit.style.setProperty("--x",((i*37)%100)+"%");bit.style.setProperty("--delay",((i%7)*.09)+"s");bit.style.setProperty("--spin",(i*91%360)+"deg");bit.style.background=["#e7b365","#80c4b0","#e68c8c","#a295ce"][i%4];return bit}):[]))}
}
