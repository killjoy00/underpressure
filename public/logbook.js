import {rescueView} from "./rescue-view.js";
// Personal, device-local dive log. Never enters the server scoring or matchmaking system.
import {drawPortrait} from "./scene.js";
import {normalizeLedger,appendRecord,summary} from "./career-ledger.js";
import {careerTitle} from "./cosmetics.js";
const $=id=>document.getElementById(id),fmt=n=>Number(n||0).toLocaleString();
const key="up-logbook-v2";
let old=[],saved=null;
try{old=JSON.parse(localStorage.getItem("up-logbook-v1")||"[]");saved=JSON.parse(localStorage.getItem(key)||"null")}catch{}
let ledger=normalizeLedger(saved,old);
function persist(){try{localStorage.setItem(key,JSON.stringify(ledger))}catch{}}
persist();
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
export function getStats(mode="all"){return summary(ledger,mode)}
const badges=[["First Expedition",x=>x.matches>=1,"Complete a match"],["Lucky Escape",x=>x.deepest>=400,"Bank at 400 m"],["Into the Abyss",x=>x.deepest>=600,"Bank at 600 m"],["Last Aboard Legend",x=>x.solos>=1,"Escape as the final diver"],["Captain",x=>x.wins>=1,"Finish first or tied first"],["Deep Trouble",x=>x.implosions>=5,"Experience five implosions"],["Regular Crew",x=>x.matches>=10,"Complete ten matches"],["Veteran",x=>x.dives>=60,"Complete sixty dives"]];
function cards(s){return [["Matches",s.matches],["Wins / ties",s.wins],["Best score",s.best],["Deepest escape",s.deepest?s.deepest+" m":"–"],["Solo escapes",s.solos],["Dives",s.dives],["Close calls",s.closeCalls],["Solo launches",s.soloLaunches]].map(([label,value])=>{const n=el("div","log-stat");n.append(el("b","",typeof value==="number"?fmt(value):value),el("small","",label));return n})}
export function refreshLog(){const mode=$("logMode").value,s=getStats(mode);$("careerStats").replaceChildren(...cards(s));$("careerBadges").replaceChildren(...badges.map(([name,earned,description])=>{const on=earned(s),n=el("div","log-badge"+(on?" unlocked":""));n.append(el("b","",on?"✓ "+name:name),el("small","",description));return n}));const recent=ledger.recent.filter(r=>mode==="all"||r.mode===mode).slice(0,6);$("recentMatches").replaceChildren(...recent.map(r=>{const n=el("div","recent-match");const title=el("div","");title.append(el("strong","",r.rank===1?"Winner!":"#"+r.rank+" of "+r.crew),el("small","",r.mode==="practice"?"Practice":"Online"));n.append(title,el("b","",r.total+" pts"));return n}));if(!recent.length)$("recentMatches").append(el("p","empty-log","No matches yet."));$("careerSummary").textContent=careerTitle(getStats("all"))+" · "+(s.matches?s.matches+" expeditions · "+s.wins+" first-place finishes":"No matches yet")}
export function installLogbook(){$("logMode").onchange=refreshLog;refreshLog()}
export function recordMatch(s,session){
 if(session.tutorial||s.phase!=="finished")return false;const p=s.players.find(p=>p.id===session.id);if(!p||p.status==="spectator"||p.departed||!Array.isArray(p.dives)||!p.dives.length)return false;
 const id=(session.local?session.runId:session.id)+":"+s.match+":"+s.matchStarted;
 const participants=s.players.filter(q=>q.status!=="spectator"),rank=1+participants.filter(q=>q.total>p.total).length;
 const before=getStats("all"),beforeBadges=new Set(badges.filter(b=>b[1](before)).map(b=>b[0]));
 if(!appendRecord(ledger,{id,mode:session.local||participants.some(q=>q.bot)?"practice":"online",rank,crew:participants.length,total:p.total,dives:p.dives.map(d=>({...d})),at:Number(s.matchStarted)||Date.now()}))return false;
 persist();
 refreshLog();const unlocked=badges.filter(b=>!beforeBadges.has(b[0])&&b[1](getStats("all"))).map(b=>b[0]);$("newBadges").hidden=!unlocked.length;$("newBadges").textContent=unlocked.length?"New logbook milestone: "+unlocked.join(" · "):"";
 return true
}
let detailKey="",podKey="",focusId="",focusDive="";
export function resetDiveDeck(){detailKey=podKey=focusId=focusDive="";$("newBadges").hidden=true}
function portrait(p,size=34){const c=el("canvas","animal-portrait");c.width=c.height=size*2;c.style.width=c.style.height=size+"px";drawPortrait(c,p);return c}
export function renderDiveDeck(s,id,scene,liveScene){
 const me=s.players.find(p=>p.id===id);const aboard=s.players.filter(p=>p.status==="aboard"),safe=s.players.filter(p=>p.status==="escaped");
 const dive=s.match+":"+s.round;if(focusDive!==dive){focusDive=dive;focusId=""}const live=rescueView(s,id,focusId);const {watching}=live;focusId=live.focusId;scene.focus=focusId|| (watching&&aboard.length===1?aboard[0].id:"");if(liveScene){liveScene.focus=scene.focus;liveScene.previewIds=live.previewIds}
 $("spectatorDeck").hidden=!watching;
 $("deckHeadline").textContent=me?.status==="escaped"?"Escaped":aboard.length===1?"Last aboard":aboard.length+" still aboard";$("partyOcean").hidden=!safe.length;$("partyReactions").hidden=me?.status!=="escaped";$("partyCaption").textContent=safe.length+" rescued · "+aboard.length+" still aboard";const party=$("partyScene"),next=$("partyNext"),pages=Math.max(1,Math.ceil(safe.length/6)),partyKey=s.match+":"+s.round;if(party.dataset.dive!==partyKey){party.dataset.dive=partyKey;party.dataset.page="0"}const page=Math.min(pages-1,Number(party.dataset.page||0));party.dataset.page=String(page);next.hidden=pages<=1;next.textContent=(page+1)+"/"+pages+" · Next →";next.onclick=()=>{party.dataset.page=String((Number(party.dataset.page||0)+1)%pages);next.textContent=(Number(party.dataset.page)+1)+"/"+pages+" · Next →"};
 $("deckSafe").textContent=me?.status==="escaped"?"You banked "+me.earned+" pts"+(me.soloLaunchBonus?" · Solo +1":"")+(me.closeCallBonus?" · Close Call +2":""):"Spectating";
 $("rescueLiveStatus").textContent=(focusId?"Following "+(aboard.find(p=>p.id===focusId)?.name||"diver"):aboard.length===1?"Last aboard · "+aboard[0].name:aboard.length+" aboard")+" · "+live.points+" pts to bank";$("rescueStandings").textContent=live.rank===null?"Lead: "+live.leaderTotal+" pts":"You: #"+live.rank+" · "+live.total+" pts / Lead: "+live.leaderTotal+" pts";$("rescueFollowAll").setAttribute("aria-pressed",String(!focusId));$("rescueFollowAll").onclick=()=>{focusId="";podKey="";renderDiveDeck(s,id,scene,liveScene)};
 $("podCount").textContent=safe.length+" safe";
 const k=s.match+":"+s.round+":"+JSON.stringify(s.players.map(p=>[p.id,p.name,p.status,p.total,p.earned,p.soloLaunchBonus,p.closeCallBonus,p.appearance]))+":"+focusId+":"+watching;if(k!==podKey){podKey=k;
 $("safePods").replaceChildren(...safe.map(p=>{const n=el("div","safe-pod");n.append(portrait(p,30),el("small","",p.id===id?"You":p.name),el("b","",p.earned+" pts"));if(p.soloLaunchBonus||p.closeCallBonus)n.append(el("small","pod-bonus",[p.soloLaunchBonus?"Solo +1":"",p.closeCallBonus?"Close Call +2":""].filter(Boolean).join(" · ")));return n}));
 $("watchCrew").replaceChildren(...aboard.map(p=>{const n=el("button","watch-diver"+(focusId===p.id?" focused":""));n.type="button";n.setAttribute("aria-pressed",String(focusId===p.id));n.dataset.diverId=p.id;n.append(portrait(p,30),el("small","",p.name),el("b","",p.total+" pts"));n.onclick=()=>{focusId=focusId===p.id?"":p.id;podKey="";renderDiveDeck(s,id,scene,liveScene);Array.from($("watchCrew").children).find(b=>b.dataset.diverId===p.id)?.focus({preventScroll:true})};return n}));
 }
 const details=(me?.dives||[]),dk=s.match+":"+details.map(d=>d.round+"-"+d.outcome+"-"+d.depth).join(":")+":"+s.phase;if(dk!==detailKey){detailKey=dk;
 $("diveHistory").replaceChildren(...Array.from({length:s.rounds||6},(_,i)=>{const d=details.find(x=>x.round===i+1),n=el("div","dive-cell "+(d?d.outcome:i+1===s.round&&s.phase==="dive"?"current":""));n.append(el("small","","D"+(i+1)),el("b","",d?d.points+" pts":i+1===s.round&&s.phase==="dive"?"Live":"–"),el("small","",d?d.depth+" m"+(d.solo?" ★":"")+((d.soloLaunchBonus||0)+(d.closeCallBonus||0)>0?" +"+((d.soloLaunchBonus||0)+(d.closeCallBonus||0))+" bonus":""):""));return n}));}
 $("diveTrack").hidden=s.phase==="lobby";
}
