const $=id=>document.getElementById(id);
let session=null,state=null,offset=0,polling=false,seq=0,turnKey="",pending=null,epoch=0;
try{session=JSON.parse(localStorage.getItem("up-session")||"null")}catch{}
const invited=new URL(location.href).searchParams.get("room");if(invited)$("code").value=invited;
const err=e=>$("error").textContent=e?.message||"";
async function api(path,data,auth=session){
 const r=await fetch(path,{method:data===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(auth?{Authorization:"Bearer "+auth.key}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});
 const j=await r.json();if(!r.ok)throw Error(j.error||"Request failed");return j;
}
const roomPath=action=>"/api/rooms/"+session.code+"/"+action;
function enter(s){epoch++;session=s;state=null;seq=0;turnKey="";pending=null;localStorage.setItem("up-session",JSON.stringify(s));$("lobby").hidden=true;$("game").hidden=false;err(null);poll()}
async function create(bots){try{enter(await api("/api/rooms",{name:$("name").value,capacity:Number($("capacity").value),bots},null))}catch(e){err(e)}}
$("create").onclick=()=>create(0);$("practice").onclick=()=>create(7);
$("join").onclick=async()=>{try{enter(await api("/api/rooms/"+$("code").value+"/join",{name:$("name").value},null))}catch(e){err(e)}};
$("leave").onclick=()=>{epoch++;session=null;state=null;localStorage.removeItem("up-session");$("game").hidden=true;$("lobby").hidden=false;err(null)};
$("copy").onclick=async()=>{const u=new URL(location.href);u.searchParams.set("room",session.code);try{await navigator.clipboard.writeText(u.href);$("copy").textContent="Copied!"}catch{err(Error("Room code: "+session.code))}};
$("start").onclick=async()=>{try{await api(roomPath("start"),{});poll()}catch(e){err(e)}};
async function choose(choice){
 if(!state||!session)return;const mine=++seq,key=turnKey,e=epoch;pending=choice;renderButtons();
 try{await api(roomPath("choice"),{match:state.match,round:state.round,turn:state.turn,choice,seq:mine});if(e===epoch&&key===turnKey&&seq===mine)err(null)}
 catch(error){if(e===epoch&&key===turnKey&&seq===mine){pending=null;err(error);renderButtons()}}
}
$("stay").onclick=()=>choose("stay");$("escape").onclick=()=>choose("escape");
function renderButtons(){if(!state||!session)return;const me=state.players.find(p=>p.id===session.id);const active=state.phase==="dive"&&me?.status==="aboard"&&Date.now()+offset<state.deadline;
 for(const id of ["stay","escape"]){$(id).disabled=!active;$(id).classList.toggle("selected",active&&(pending||state.ownChoice?.choice)===id)}}
function render(s){state=s;const key=[s.match,s.round,s.turn,s.phase].join(":");if(key!==turnKey){turnKey=key;seq=s.ownChoice?.seq||0;pending=null}
 seq=Math.max(seq,s.ownChoice?.seq||0);
 if(s.ownChoice?.seq===seq)pending=null;
 const me=s.players.find(p=>p.id===session.id),aboard=s.players.filter(p=>p.status==="aboard").length;
 $("room").textContent="ROOM "+session.code;$("round").textContent=s.phase==="lobby"?"READY ROOM":"DIVE "+s.round+"/"+s.rounds;$("count").textContent=s.phase==="lobby"?s.players.length+" crew":aboard+" aboard";$("total").textContent=(me?.total||0)+" points";
 $("start").hidden=s.host!==session.id||!["lobby","finished"].includes(s.phase);$("start").disabled=s.players.length<3;$("start").textContent=s.phase==="finished"?"Rematch":"Start dive";
 $("actions").hidden=s.phase!=="dive";
 $("ocean").classList.toggle("danger",s.phase==="dive"&&s.depth>=400);$("ocean").classList.toggle("boom",!!s.last?.imploded&&s.phase!=="dive");
 $("warning").textContent=s.last?.imploded&&s.phase!=="dive"?"HULL FAILURE":s.depth>=500?"CRITICAL PRESSURE":"SYSTEMS NOMINAL";
 $("reward").textContent=s.phase==="dive"?"Escape: "+s.points+" pts • Next: "+(s.nextPoints??"FAILURE"):"";
 const leader=[...s.players].sort((a,b)=>b.total-a.total)[0]?.total;
 $("status").textContent=s.phase==="lobby"?"Waiting for the crew":s.phase==="finished"?"Winners: "+s.players.filter(p=>p.total===leader&&p.status!=="spectator").map(p=>p.name).join(", "):s.phase==="break"?(s.last?.imploded?"IMPlOSION!":"All escaped!"):""+(me?.status==="aboard"?(aboard===1?"YOU ARE THE LAST ABOARD":"Will you risk the next depth?"):me?.status==="escaped"?"Safe! Watching the crew.":me?.status==="lost"?"Hull failure.":"Spectating");
 $("crew").replaceChildren(...[...s.players].sort((a,b)=>b.total-a.total).map(p=>{const row=document.createElement("div");row.className="crew "+p.status;const n=document.createElement("span"),v=document.createElement("b");n.textContent=p.name+(p.id===session.id?" (you)":"")+" • "+p.status;v.textContent=p.total+" pts";row.append(n,v);return row}));
 renderButtons();
}
async function poll(){if(!session||polling)return;polling=true;const e=epoch;try{const start=Date.now(),s=await api(roomPath("state"));if(e===epoch){offset=s.serverNow-(start+Date.now())/2;render(s)}}catch(error){if(e===epoch)err(error)}finally{polling=false}}
setInterval(poll,400);
function frame(){if(state){const s=state,remain=Math.max(0,s.deadline-Date.now()-offset),fraction=s.deadline>s.started?Math.max(0,Math.min(1,1-remain/(s.deadline-s.started))):0;
 $("timer").textContent=s.phase==="dive"? (remain/1000).toFixed(1)+"s":s.phase==="break"?"Next dive "+Math.ceil(remain/1000)+"s":"";
 $("progress").style.width=(fraction*100)+"%";
 $("depth").textContent=(s.phase==="dive"?Math.floor(s.depth+fraction*100):s.last?.imploded?s.last.depth+100:s.depth)+"m";
 renderButtons()}requestAnimationFrame(frame)}
requestAnimationFrame(frame);if(session)enter(session);
