import {DiveScene, zoneName, eventKey, crewColor, crewSpecies, expeditions, destinationAt, hullStage, hullLabels, drawExterior, drawRescueParty, drawPortrait, checkpointBeat, checkpointCaption} from "./scene.js";
import {LocalPractice} from "./local-practice.mjs";
import {nativeBuild,onlineEndpoint} from "./runtime-config.js";
import {DiveAudio} from "./audio.js";
import {installSocial,renderSocial,resetSocial,profile} from "./social.js";
import {installLogbook,recordMatch,renderDiveDeck,resetDiveDeck} from "./logbook.js";
import {installVictory,renderVictory,resetVictory,frameVictory} from "./victory.js";
import {enteredRescue} from "./rescue-view.js";
const audio=new DiveAudio();document.addEventListener("pointerdown",()=>audio.unlock());
const $=id=>document.getElementById(id);
let localPractice=null;const onlineAvailable=!nativeBuild||!!onlineEndpoint;
const scene=new DiveScene($("scene"));const rescueScene=new DiveScene($("rescueLiveScene"));const lobbyScene=new DiveScene($("lobbyScene"));const preview={phase:"lobby",match:0,round:0,depth:100,players:[{id:"preview-1",name:"Fin",status:"ready"},{id:"preview-2",name:"Pip",status:"ready"},{id:"preview-3",name:"Miso",status:"ready"},{id:"preview-4",name:"Pebble",status:"ready"}]};let renderedEvent="",crewRevision="",receiptKey="",newsKey="",loungeKey="",loungeFlash="",loungeFlashUntil=0;
let session=null,state=null,offset=0,polling=false,seq=0,turnKey="",pending=null,epoch=0;
try{session=JSON.parse(localStorage.getItem("up-session")||"null");if(session?.local||!onlineAvailable)session=null}catch{}
$("onlineNote").hidden=onlineAvailable;$("create").disabled=!onlineAvailable;$("join").disabled=!onlineAvailable;$("code").disabled=!onlineAvailable;
if(nativeBuild){$("offline").hidden=true;}
const invited=new URL(location.href).searchParams.get("room");if(invited)$("code").value=invited;
const err=e=>{const msg=e?.message||"";if($("error").textContent!==msg)$("error").textContent=msg;$("error").hidden=$("joinDialog").open||$("diveDialog").open||$("crewDialog").open;for(const id of ["joinError","diveError","crewError"]){if($(id).textContent!==msg)$(id).textContent=msg}};
for(const [button,dlg] of [["diveButton","diveDialog"],["crewButton","crewDialog"],["lockerButton","lockerMenu"],["logButton","logDialog"],["openJoin","joinDialog"],["openPlayOptions","playOptions"],["openProfile","profileDialog"]])$(button).onclick=()=>{err(null);$(dlg).showModal();err(null)};
for(const b of document.querySelectorAll("[data-close]"))b.onclick=()=>$(b.dataset.close).close();
$("joinDialog").addEventListener("close",()=>{err(null);$("error").hidden=false});if(invited&&onlineAvailable&&!session)queueMicrotask(()=>{$("joinDialog").showModal()});
const connection=msg=>{const el=$("connectionStatus");if(el.textContent!==msg)el.textContent=msg;el.hidden=!msg};
let admissionPending=false;
const admissionButtons=["quick","create","join","openJoin","practice","offline","tutorial","openPlayOptions","diveButton","crewButton"];
function updateAdmission(){for(const id of admissionButtons)$(id).disabled=admissionPending||(["quick","create","join","openJoin"].includes(id)&&!onlineAvailable);$("code").disabled=admissionPending||!onlineAvailable}
async function admit(path,data){if(admissionPending||session)return;admissionPending=true;updateAdmission();$("lobby").setAttribute("aria-busy","true");err(null);const message=path==="/api/queue"?"Finding a public crew…":data?.bots?"Preparing practice…":"Connecting to crew…";for(const id of ["diveAdmission","crewAdmission","joinAdmission"])$(id).textContent=message;try{enter(await api(path,data,null))}catch(e){err(e)}finally{admissionPending=false;updateAdmission();$("lobby").removeAttribute("aria-busy");for(const id of ["diveAdmission","crewAdmission","joinAdmission"])$(id).textContent=""}}
function closePanels(){for(const dlg of Array.from(document.querySelectorAll("dialog[open]")).reverse())dlg.close()}
function readyRoom(){closePanels();setView("cabin");$("game").hidden=true;$("lobby").hidden=false;delete $("game").dataset.phase;delete $("game").dataset.choosing;connection("");$("copy").textContent="Invite friends";window.scrollTo(0,0);$("diveButton").focus({preventScroll:true})}
async function api(path,data,auth=session){
 if(auth?.local){if(!localPractice)throw Error("Practice session ended");return localPractice.request(path.split("/").pop(),data)}
 if(!onlineAvailable)throw Error("Online rooms are not configured in this build");
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 try{const r=await fetch(onlineEndpoint+path,{method:data===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(auth?{Authorization:"Bearer "+auth.key}:{})},...(data===undefined?{}:{body:JSON.stringify(data)}),signal:controller.signal});
 let j;try{j=await r.json()}catch{throw Error("The crew service returned an unexpected response. Try again.")}if(!r.ok)throw Error(j.error||"Request failed");return j
 }catch(e){if(e.name==="AbortError")throw Error("Connection timed out. Check your network and try again.");throw e}finally{clearTimeout(timeout)}
}
const roomPath=action=>"/api/rooms/"+session.code+"/"+action;
function enter(s){closePanels();setView("cabin");connection("");$("copy").textContent="Invite friends";epoch++;session=s;state=null;scene.reset();rescueScene.reset();audio.reset();resetSocial();resetDiveDeck();resetVictory();renderedEvent="";crewRevision="";receiptKey="";newsKey="";loungeKey="";loungeFlashUntil=0;seq=0;turnKey="";pending=null;if(s.local)localStorage.removeItem("up-session");else localStorage.setItem("up-session",JSON.stringify(s));$("copy").hidden=!!s.local;$("lobby").hidden=true;$("game").hidden=false;window.scrollTo(0,0);$("game").focus({preventScroll:true});err(null);poll()}
function create(bots){return admit("/api/rooms",{name:$("name").value,identity:profile(),capacity:Number($("capacity").value),bots})}
function practiceOffline(){if(admissionPending||session)return;localPractice=new LocalPractice({name:$("name").value,capacity:Number($("capacity").value),identity:profile(),bots:Math.min(Number($("botCount").value),Number($("capacity").value)-1)});enter(localPractice.session())}
$("quick").onclick=()=>admit("/api/queue",{name:$("name").value,identity:profile(),capacity:Number($("capacity").value)});
$("create").onclick=()=>create(0);$("practice").onclick=()=>nativeBuild?practiceOffline():create(Math.min(Number($("botCount").value),Number($("capacity").value)-1));$("offline").onclick=practiceOffline;
$("code").addEventListener("input",()=>{$("code").value=$("code").value.replace(/[^0-9]/g,"").slice(0,6);$("code").removeAttribute("aria-invalid")});
$("join").onclick=()=>{const code=$("code").value.trim();if(!/^[0-9]{6}$/.test(code)){$("code").setAttribute("aria-invalid","true");err(Error("Enter a six-digit crew code."));$("code").focus();return}return admit("/api/rooms/"+code+"/join",{name:$("name").value,identity:profile()})};
$("code").addEventListener("keydown",e=>{if(e.key==="Enter"&&!$("join").disabled)$("join").click()});
updateAdmission();
$("leave").onclick=()=>{audio.reset();if(session&&!session.local)api(roomPath("leave"),{}).catch(()=>{});epoch++;session=null;state=null;localPractice=null;localStorage.removeItem("up-session");readyRoom();resetVictory();updateTutorialButton();err(null)};
function loungeMessage(message){loungeFlash=message;loungeFlashUntil=Date.now()+5000;$("loungeNote").textContent=message}
async function inviteCrew(){if(!session||session.local)return;const u=new URL(onlineEndpoint||location.href);u.searchParams.set("room",session.code);try{if(navigator.share)await navigator.share({title:"Under Pressure: Deep Trouble",text:"Join my crew: "+session.code,url:u.href});else{await navigator.clipboard.writeText(u.href);$("copy").textContent="Copied!";loungeMessage("Invite link copied.")}}catch(e){if(e.name!=="AbortError")loungeMessage("Share the party code "+session.code+" with your friends.")}}
$("copy").onclick=$("loungeInvite").onclick=inviteCrew;
$("loungeCopyCode").onclick=async()=>{if(!session||session.local)return;try{await navigator.clipboard.writeText(session.code);loungeMessage("Party code copied.")}catch{loungeMessage("Share this code: "+session.code)}};

let startBusy=false;$("start").onclick=async()=>{if(startBusy||!session)return;startBusy=true;$("start").disabled=true;try{await api(roomPath("start"),{});poll()}catch(e){err(e)}finally{startBusy=false;if(state)$("start").disabled=state.players.length<3}};
const views={outside:"auxOutside",scores:"auxScores",chat:"auxChat",rescue:"auxRescue",menu:"auxMenu"};
const viewButtons={outside:"cameraButton",scores:"scoreButton",chat:"chatButton",rescue:"rescueButton",menu:"gameMenuButton"};
function currentView(){return $("game").dataset.view||"cabin"}
function setView(view){
 $("game").dataset.view=view;$("gameAux").hidden=view==="cabin";
 for(const [key,id] of Object.entries(views)){$(id).hidden=key!==view;$(viewButtons[key]).setAttribute("aria-pressed",String(key===view))}
 $("gameAux").scrollTop=0;$("cameraButton").textContent=view!=="cabin"?"Dive view":"Outside";
 $("cameraButton").hidden=!!state&&!["dive","break"].includes(state.phase)&&view==="cabin";
}
for(const key of ["scores","chat","rescue","menu"])$(viewButtons[key]).onclick=()=>setView(currentView()===key?"cabin":key);
$("cameraButton").onclick=()=>setView(currentView()==="cabin"?"outside":"cabin");
installSocial({audio,online:onlineAvailable,send:async code=>{if(!session)return;try{await api(roomPath("react"),{code});poll()}catch(e){err(e)}},identity:async value=>{try{await api(roomPath("identity"),value);poll();return true}catch(e){err(e);return false}}});
installLogbook();installVictory(profile);
function updateTutorialButton(){let seen=false;try{seen=localStorage.getItem("up-tutorial-complete")==="1"}catch{}$("tutorialButtonTitle").textContent=seen?"Replay guided dive":"Learn to play";$("tutorial").classList.toggle("recommended",!seen)}
function startTutorial(){if(admissionPending)return;localPractice=new LocalPractice({name:$("name").value,identity:profile(),tutorial:true});enter(localPractice.session())}
$("tutorial").onclick=$("tutorialAgain").onclick=startTutorial;$("tutorialDone").onclick=()=>$("leave").click();updateTutorialButton();
const systemMotion=matchMedia("(prefers-reduced-motion: reduce)");let userLowMotion=localStorage.getItem("up-motion")==="low";
function syncMotion(){scene.motion=lobbyScene.motion=rescueScene.motion=systemMotion.matches||userLowMotion;document.documentElement.classList.toggle("motion-low",scene.motion);for(const id of ["motion","gameMotion"]){const b=$(id);b.textContent=systemMotion.matches?"Reduced motion (system)":scene.motion?"Reduced motion":"Full motion";b.setAttribute("aria-pressed",String(scene.motion));b.disabled=systemMotion.matches}}
function toggleMotion(){userLowMotion=!userLowMotion;localStorage.setItem("up-motion",userLowMotion?"low":"full");syncMotion()}
$("motion").onclick=$("gameMotion").onclick=toggleMotion;systemMotion.addEventListener("change",syncMotion);syncMotion();
$("gameSound").onclick=()=>$("sound").click();$("gameHaptics").onclick=()=>$("haptics").click();
async function choose(choice){
 if(!state||!session||$(choice).disabled)return;const mine=++seq,key=turnKey,e=epoch;pending=choice;renderButtons();
 try{await api(roomPath("choice"),{match:state.match,round:state.round,turn:state.turn,choice,seq:mine});if(e===epoch&&key===turnKey&&seq===mine)err(null)}
 catch(error){if(e===epoch&&key===turnKey&&seq===mine){pending=null;err(error);renderButtons()}}
}
$("stay").onclick=()=>choose("stay");$("escape").onclick=()=>choose("escape");
function renderButtons(){if(!state||!session)return;const me=state.players.find(p=>p.id===session.id);const active=state.phase==="dive"&&me?.status==="aboard"&&Date.now()+offset<state.deadline;
 for(const id of ["stay","escape"]){$(id).disabled=!active;const chosen=active&&(pending||state.ownChoice?.choice)===id;$(id).classList.toggle("selected",chosen);const pressed=String(chosen);if($(id).getAttribute("aria-pressed")!==pressed)$(id).setAttribute("aria-pressed",pressed)}const choice=pending||state.ownChoice?.choice;const feedback=active?(choice?(pending?"Sending":"Accepted")+": "+(choice==="stay"?"Stay aboard":"Escape")+" · change before timer ends":"No choice = automatic escape"):state.phase==="dive"&&me?.status==="escaped"?"You are safe. Watch the remaining crew.":"";if($("choiceFeedback").textContent!==feedback)$("choiceFeedback").textContent=feedback;}
function renderReceipt(s,me){
 const receipt=$("diveSummary"),resolved=me&&["escaped","lost"].includes(me.status)&&s.phase!=="lobby";receipt.hidden=!resolved;
 if(!resolved){receiptKey="";return}
 const k=[s.match,s.round,me.status,me.earned].join(":");if(k===receiptKey)return;receiptKey=k;
 const lost=me.status==="lost",base=me.basePoints??me.earned,solo=me.soloLaunchBonus||0,close=me.closeCallBonus||0,entry=(me.dives||[]).find(d=>d.round===s.round);
 receipt.dataset.result=lost?"lost":"escaped";$("receiptTitle").textContent=lost?"Hull collapsed":close?"Close call":solo?"Solo launch":"Escaped";$("diveScore").textContent=lost?"0 pts":"+"+me.earned+" pts";
 $("diveScoreNote").textContent=lost?"Previous dives stay banked.":[base+" base",solo?"+1 Solo Launch":"",close?"+2 Close Call":""].filter(Boolean).join(" · ");
 const depth=entry?.depth||s.last?.depth||s.depth,parts=lost?["Dive "+s.round]:["Banked at "+depth+" m"];
 $("receiptBonuses").replaceChildren(...parts.map(v=>{const chip=document.createElement("span");chip.textContent=v;return chip}));drawPortrait($("receiptPortrait"),me);receipt.classList.remove("receipt-arrive");void receipt.offsetWidth;receipt.classList.add("receipt-arrive");
}
function renderCheckpointNews(s){
 const n=$("checkpointNews"),last=s.last;if(!last||!last.escaped.length&&!last.imploded){n.hidden=true;newsKey="";return}
 const k=[s.match,s.round,last.depth,last.imploded].join(":");if(k===newsKey)return;newsKey=k;const byId=new Map(s.players.map(p=>[p.id,p]));
 const names=last.escaped.slice(0,3).map(id=>byId.get(id)?.name||"Diver"),extra=last.escaped.length-names.length;const launch=names.length?names.join(", ")+(extra?" +"+extra:"")+" escaped at "+last.depth+" m":"";
 const lost=last.imploded?(last.lost.length+" aboard lost this dive's points"):"";n.textContent=[launch,lost].filter(Boolean).join(" · ");n.hidden=!n.textContent;
}
function renderTutorial(s,me){
 const training=!!session.tutorial,g=$("tutorialGuide");g.hidden=!training;if(!training){delete $("game").dataset.tutorial;return} $("game").dataset.tutorial="true";$("tutorialFinish").hidden=s.phase!=="finished";
 let title,text,step;if(s.phase==="lobby"){step="TRAINING · 1 DIVE";title="Meet your training crew";text="Start when ready. Pebble and Fin follow a scripted route. Practice scores do not count."}
 else if(s.phase==="finished"){step="TRAINING COMPLETE";title=me?.status==="escaped"?"You made it!":"Hull collapsed";text=me?.status==="escaped"?"You banked "+me.earned+" training points. In a real match, six dives add up. Go again or join a real crew.":"Staying through a collapse earns zero for this dive. Escape before it to keep points. Try again or join a real crew.";try{localStorage.setItem("up-tutorial-complete","1")}catch{}$("start").hidden=true;$("status").textContent="Training complete"}
 else if(me?.status==="escaped"){step="SAFE IN YOUR POD";title="Watch the crew";text="Your points are safe. Watch the remaining crew."}
 else if(s.turn===0){step="STEP 1 OF 3";title="Try STAY";text="Bank 1 point now, or stay to reach 3. The first crossing is safe. Change your choice before time runs out."}
 else if(s.turn===1){step="STEP 2 OF 3";title="Try another STAY";text="Pebble has escaped. Risk 3 points to aim for 6. Hull risk varies each dive."}
 else{step="STEP 3 OF 3";title="Try ESCAPE";text="Bank 6 points. Sole launch +1; escape just before a collapse +2. This training crossing is scripted."}
 if($("tutorialStep").textContent!==step){$("tutorialStep").textContent=step;$("tutorialTitle").textContent=title;$("tutorialText").textContent=text}
}
function renderLounge(s){
 const show=!session.tutorial&&(s.phase==="lobby"||s.phase==="finished");$("crewLounge").hidden=!show;if(!show){loungeKey="";loungeFlashUntil=0;return}
 const roster=s.players.filter(p=>p.connected!==false).sort((a,b)=>a.id===b.id?0:a.id===session.id?-1:b.id===session.id?1:a.id===s.host?-1:b.id===s.host?1:Number(!!a.bot)-Number(!!b.bot)||a.id.localeCompare(b.id));
 const humans=roster.filter(p=>!p.bot).length,bots=roster.length-humans,need=Math.max(0,3-roster.length),isHost=s.host===session.id;
 $("loungeTitle").textContent=s.phase==="finished"?"Rematch":s.publicRoom?"Finding players":bots?"Practice crew":"Waiting for players";
 $("loungeCount").textContent=humans+" human"+(humans===1?"":"s")+(bots?" + "+bots+" bots":"");
 $("loungeNote").textContent=Date.now()<loungeFlashUntil?loungeFlash:need?"Need "+need+" more diver"+(need===1?"":"s")+" to begin.":s.phase==="finished"?(isHost?"Start a rematch when your crew is ready.":"Waiting for the host to rematch."):s.publicRoom?"Starts automatically.":isHost?"Ready to start.":"Waiting for the host.";
 $("loungeInvite").hidden=!!session.local||!!s.publicRoom;$("loungeRoomCode").hidden=!!session.local||!!s.publicRoom;$("loungeCode").textContent=session.local?"":session.code;
 const key=JSON.stringify([s.host,...roster.map(p=>[p.id,p.name,p.bot,p.appearance])]);if(key===loungeKey)return;loungeKey=key;
 const nodes=roster.map((q,i)=>{const card=document.createElement("div");card.className="lounge-diver"+(q.id===session.id?" own":"");if(i<12){const c=document.createElement("canvas");c.width=c.height=100;c.setAttribute("aria-hidden","true");drawPortrait(c,q);card.append(c)}else{const c=document.createElement("div");c.className="lounge-initial";c.textContent=q.name.slice(0,1);card.append(c)}const name=document.createElement("strong");name.textContent=q.name;const tag=document.createElement("small");tag.textContent=q.id===session.id?(isHost?"YOU · HOST":"YOU"):q.id===s.host?"HOST":q.bot?"BOT":"CREW";card.append(name,tag);return card});
 $("loungeCrew").replaceChildren(...nodes);
}
function render(s){const openRescue=!session.tutorial&&enteredRescue(state,s,session.id);state=s;scene.receive(s,session.id);audio.update(s,session.id);const key=[s.match,s.round,s.turn,s.phase].join(":");if(key!==turnKey){turnKey=key;seq=s.ownChoice?.seq||0;pending=null;err(null);if(s.phase==="dive"&&s.players.some(p=>p.id===session.id&&p.status==="aboard")){closePanels();setView("cabin");window.scrollTo(0,0)}}
 seq=Math.max(seq,s.ownChoice?.seq||0);
 if(s.ownChoice?.seq===seq){if(pending&&s.ownChoice.choice===pending)audio.cue(pending==="escape"?"escapeChoice":"stayChoice");pending=null;}
 const me=s.players.find(p=>p.id===session.id),aboard=s.players.filter(p=>p.status==="aboard").length;
 $("game").dataset.phase=s.phase;$("game").dataset.choosing=String(s.phase==="dive"&&me?.status==="aboard");
 const watching=s.phase==="dive"&&me?.status!=="aboard",outsideAvailable=s.phase==="dive"||s.phase==="break";
 $("rescueButton").hidden=!watching;if(currentView()==="rescue"&&!watching||currentView()==="outside"&&!outsideAvailable)setView("cabin");if(openRescue)setView("rescue");
 $("cameraButton").hidden=!outsideAvailable&&currentView()==="cabin";
 const target=s.phase==="break"?$("roundResults"):$("resultsHome");if($("results").parentNode!==target)target.append($("results"));
 $("room").textContent=session.tutorial?"GUIDED TRAINING":session.local?"OFFLINE PRACTICE":"ROOM "+session.code;$("round").textContent=s.phase==="lobby"?"READY ROOM":"DIVE "+s.round+"/"+s.rounds;$("count").textContent=s.phase==="lobby"?s.players.length+" crew":aboard+" aboard";$("total").textContent=(me?.total||0)+" points";
 $("start").hidden=s.host!==session.id||!["lobby","finished"].includes(s.phase)||s.publicRoom&&s.phase==="lobby";$("start").disabled=startBusy||s.players.length<3;$("start").textContent=s.phase==="finished"?"Rematch":"Start dive";
 $("actions").hidden=s.phase!=="dive"||me?.status!=="aboard";$("outsideView").hidden=s.phase==="lobby"||s.phase==="finished";$("outsideStatus").textContent=s.last?.imploded&&s.phase!=="dive"?"Hull collapsed":s.phase==="break"?"Crew recovered":aboard+" aboard · "+s.players.filter(p=>p.status==="escaped").length+" safe";$("round").style.setProperty("--dive-progress",(s.phase==="lobby"?0:s.round/(s.rounds||6)*100)+"%");$("soloBadge").hidden=!(s.phase==="dive"&&aboard===1);renderReceipt(s,me);renderCheckpointNews(s);
 $("ocean").classList.toggle("danger",s.phase==="dive"&&s.depth>=400);$("ocean").classList.toggle("boom",!!s.last?.imploded&&s.phase!=="dive");
 $("decisionLabel").textContent=s.phase==="break"?"Next dive":s.phase==="finished"?"Expedition complete":s.phase==="lobby"?"Waiting for crew":"Next checkpoint";
 $("expeditionName").textContent=s.phase==="lobby"?"Ready room":destinationAt(s.round).name;$("expeditionName").title=s.phase==="lobby"?"Ready room":destinationAt(s.round).caption;$("ocean").classList.toggle("mega",aboard>32||s.phase==="lobby"&&s.players.length>32);$("stayReward").textContent="Next: "+s.nextPoints+" pts";$("stayRisk").textContent="Risk "+s.points+" pts";$("escapeReward").textContent="Bank "+s.points+" pts";
 const ek=eventKey(s);if(ek!==renderedEvent){renderedEvent=ek;const banner=$("eventBanner");banner.textContent=s.last?.imploded?"HULL FAILURE":aboard<=4&&s.phase==="dive"?"":s.last?.escaped.length?s.last.escaped.length+" ESCAPE"+(s.last.escaped.length===1?" POD":" PODS")+" LAUNCHED":aboard===1&&s.phase==="dive"?"LAST DIVER ABOARD":"";banner.classList.remove("reveal");void banner.offsetWidth;if(banner.textContent)banner.classList.add("reveal");}
 const leader=Math.max(0,...s.players.filter(p=>p.status!=="spectator").map(p=>p.total));
 const statusText=s.phase==="lobby"?(s.publicRoom?"Finding players…":"Waiting for players"):s.phase==="finished"?"Winners: "+s.players.filter(p=>p.total===leader&&p.status!=="spectator").map(p=>p.name).join(", "):s.phase==="break"?(s.last?.imploded?"Hull collapsed":"All escaped"):""+(me?.status==="aboard"?(aboard===1?"Last aboard":""):me?.status==="escaped"?"Escaped":me?.status==="lost"?"Hull failure.":"Spectating");
 if($("status").textContent!==statusText)$("status").textContent=statusText;
 renderSocial(s,session.id);renderLounge(s);if(watching)rescueScene.receive(s,session.id);renderDiveDeck(s,session.id,scene,rescueScene);if(!session.tutorial){recordMatch(s,session);renderVictory(s,session.id)}else{$("results").hidden=true;resetVictory()}renderTutorial(s,me);
 renderButtons();
}
async function poll(){if(!session||polling)return;polling=true;const e=epoch;try{const start=Date.now(),s=await api(roomPath("state")+(!session.local&&state&&onlineEndpoint?"?since="+state.revision:""));if(e===epoch){offset=s.serverNow-(start+Date.now())/2;connection("");if(s.unchanged&&state){if(JSON.stringify(state.ownChoice)!==JSON.stringify(s.ownChoice)){render({...state,serverNow:s.serverNow,ownChoice:s.ownChoice})}}else render(s)}}catch(error){if(e===epoch){if(error.message==="Room or session not found"){epoch++;session=null;state=null;localStorage.removeItem("up-session");readyRoom();err(Error("That room has closed. Join another crew."))}else connection("Reconnecting… Check your network. The dive timer continues.")}}finally{polling=false}}
setInterval(poll,onlineEndpoint?850:400);
function frame(){if(state){const s=state,remain=Math.max(0,s.deadline-Date.now()-offset),fraction=s.deadline>s.started?Math.max(0,Math.min(1,1-remain/(s.deadline-s.started))):0;
 $("timer").textContent=s.phase==="dive"? (remain/1000).toFixed(1)+"s":s.phase==="break"?Math.ceil(remain/1000)+"s":s.phase==="lobby"&&s.queueDeadline?"Starts in "+Math.max(0,Math.ceil((s.queueDeadline-Date.now()-offset)/1000))+"s":"";
 $("progress").style.width=(fraction*100)+"%";
 $("depth").textContent=(s.phase==="dive"?Math.floor(s.depth+fraction*100):s.last?.imploded?s.last.depth+100:s.depth)+"m";
 const liveDepth=s.phase==="dive"?s.depth+fraction*100:s.last?.imploded?s.last.depth+100:s.depth;const level=s.phase==="lobby"?0:hullStage(liveDepth);$("hullMeter").dataset.stage=String(level);$("hullCaption").textContent=s.last?.imploded&&s.phase!=="dive"?"Collapsed":hullLabels[level];$("ocean").style.setProperty("--pressure",String(Math.max(0,Math.min(1,(s.depth-100)/600))));$("progress").classList.toggle("urgent",s.phase==="dive"&&remain<1700);const count=s.last?.escaped?.length||0,age=(performance.now()-Math.max(scene.escapeAt,scene.impact-(count?450:0)))/1000,beat=checkpointBeat(s.phase,fraction,age,count,!!s.last?.imploded),caption=checkpointCaption(beat,count);if(currentView()==="cabin"){scene.draw(s,fraction);drawExterior($("diveExterior"),s,fraction,scene);$("travelStatus").textContent=caption}if(currentView()==="outside")$("outsideStatus").textContent=caption;if(currentView()==="outside"&&!$("outsideView").hidden)drawExterior($("outsideScene"),s,fraction,scene);if(currentView()==="rescue"&&!$("spectatorDeck").hidden){$("rescueLiveClock").textContent=(remain/1000).toFixed(1)+"s";const ids=rescueScene.previewIds||[];rescueScene.draw({...s,players:s.players.filter(p=>ids.includes(p.id))},fraction);drawRescueParty($("partyScene"),s,session.id,scene.motion,Number($("partyScene").dataset.page||0))}audio.tick(s,remain,session.id);renderButtons()}else if(!session){preview.players=[{id:"menu-diver",name:$("name").value||"Diver",status:"ready",appearance:profile()}];drawExterior($("lobbyScene"),preview,0,lobbyScene);}frameVictory(scene.motion);requestAnimationFrame(frame)}
requestAnimationFrame(frame);if(session)enter(session);
