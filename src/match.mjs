export const points=[1,3,6,10,15,21,28];
// Baseline ladder. Every dive samples its own private hull fragility multiplier.
// Neither the multiplier nor its conditional risks are included in snapshots.
export const hazards=[0,.05,.1,.25,.4,.6,.6];
export const pointsAt=turn=>(turn+1)*(turn+2)/2;
export const hazardAt=(turn,fragility=1)=>hazards[Math.min(turn,hazards.length-1)]*fragility;
export const escapeBonuses=Object.freeze({closeCall:2,soloLaunch:1});
export const animals=["otter","axolotl","cat","frog","penguin","rabbit","pufferfish","crab","seal","shark","turtle","octopus","golden_otter","moon_axolotl"];
export const suits=["sunshine","mint","coral","lavender","sky","rose","lime","lemon","navy","peach","plum","ice","treasure","midnight"];
export const accessories=["none","captain","beanie","bow","crown","snorkel","flower","headphones","pearl","lantern"];
export const podStyles=["classic","bubble","rocket","teacup","shell","jelly"];
export const emotes=Object.freeze({wave:"Wave",dance:"Dance",salute:"Salute",facepalm:"Facepalm",heart:"Heart",cry:"Cry",flex:"Flex",yawn:"Yawn"});
export const reactions=Object.freeze({stay:"I'm staying!",escape:"Everybody out!",trust:"Trust me.",chicken:"Chicken!",cheer:"You got this!",panic:"Oh no!",laugh:"Ha ha!",respect:"Respect!",...emotes});
const personalities=[{name:"Captain Clam",style:"Steady"},{name:"Pebble",style:"Cautious"},{name:"Fin",style:"Daredevil"},{name:"Miso",style:"Sneaky"},{name:"Bubbles",style:"Cheerleader"},{name:"Waffles",style:"Reckless"},{name:"Pip",style:"Careful"}];
function hash(id){let n=2166136261;for(const c of String(id))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n}
export function appearance(id,value={}){const h=hash(id);return {animal:animals.includes(value?.animal)?value.animal:animals[(h>>>8)%12],suit:suits.includes(value?.suit)?value.suit:suits[h%12],accessory:accessories.includes(value?.accessory)?value.accessory:"none",pod:podStyles.includes(value?.pod)?value.pod:"classic"}}
export function botProfile(i){const p=personalities[(i-1)%personalities.length];return {...p,name:p.name+(i>personalities.length?" "+Math.ceil(i/personalities.length):""),appearance:{animal:animals[(i-1)%12],suit:suits[(i-1)%12],accessory:accessories[i%8],pod:podStyles[(i-1)%4]}}}
function resetStats(p){p.total=0;p.earned=0;p.deepest=0;p.early=0;p.implosions=0;p.soloEscapes=0;p.closeCalls=0;p.soloLaunches=0;p.basePoints=0;p.closeCallBonus=0;p.soloLaunchBonus=0;p.status="ready";p.previousRank=null;p.rank=null;p.dives=[]}
export function standings(players){const sorted=[...players].filter(p=>p.status!=="spectator").sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id));return sorted.map((p,i)=>({id:p.id,rank:i&&p.total===sorted[i-1].total?sorted.findIndex(q=>q.total===p.total)+1:i+1}))}
export class Match{
 constructor({capacity=100,turnMs=6500,breakMs=20000,rounds=6,random=Math.random,riskRandom=random,publicRoom=false}={}){
  Object.assign(this,{capacity,turnMs,breakMs,rounds,random,riskRandom,publicRoom,players:new Map(),phase:"lobby",match:0,round:0,turn:0,started:0,deadline:0,revision:0,last:null,choices:new Map(),host:null,messages:[],messageId:0,lastReaction:new Map(),queueDeadline:0,solo:null,soloOutcome:null});
 }
 add(id,name,bot=false,identity={},personality=""){
  if(this.players.has(id)||this.players.size>=this.capacity)throw Error("Room full or duplicate player");
  const p={id,name,bot,appearance:appearance(id,identity),personality,connected:true};resetStats(p);
  if(this.phase!=="lobby")p.status="spectator";
  this.players.set(id,p);if(!this.host&&!bot)this.host=id;this.revision++;return p;
 }
 setIdentity(id,identity){const p=this.players.get(id);if(!p||p.departed||!["lobby","finished"].includes(this.phase))throw Error("Choose your animal before the dive");p.appearance=appearance(id,identity);this.revision++;return p.appearance}
 connected(id,value){const p=this.players.get(id);if(!p||p.departed)return;if(p.connected!==value){p.connected=value;if(!value)this.choices.delete(id);this.revision++;if(!value&&this.host===id){const replacement=[...this.players.values()].find(q=>!q.bot&&!q.departed&&q.connected);if(replacement)this.host=replacement.id}else if(value&&!this.host&&!p.bot)this.host=id}}
 leave(id){const p=this.players.get(id);if(!p)return;
  p.departed=true;p.connected=false;this.choices.delete(id);
  if(["lobby","finished"].includes(this.phase))this.players.delete(id);
  if(this.host===id)this.host=[...this.players.values()].find(q=>!q.bot&&!q.departed&&q.connected)?.id??null;
  this.revision++;
 }
 react(id,code,now){
  const p=this.players.get(id);if(!p||p.departed||!Object.hasOwn(reactions,code))throw Error("Invalid reaction");
  if(now-(this.lastReaction.get(id)??-Infinity)<1600)throw Error("Give the crew a moment!");
  this.lastReaction.set(id,now);this.messages.push({id:++this.messageId,player:id,code,at:now});this.messages=this.messages.filter(m=>now-m.at<=12000).slice(-24);this.revision++;return true;
 }
 start(id,now){
  if(id!==this.host||!["lobby","finished"].includes(this.phase))throw Error("Only the host can start or rematch");
  for(const [key,p] of this.players)if(p.departed||!p.connected&&!p.bot)this.players.delete(key);
  if(this.players.size<3)throw Error("At least 3 crew members required");
  this.match++;this.matchStarted=now;this.round=0;this.queueDeadline=0;this.messages=[];this.lastReaction.clear();
  for(const p of this.players.values())resetStats(p);
  this.begin(now);
 }
 begin(now){
  this.round++;this.turn=0;this.phase="dive";this.last=null;this.solo=null;this.soloOutcome=null;
  this.fragility=.65+.70*Math.max(0,Math.min(1,this.riskRandom()));
  for(const p of this.players.values())if(p.status!=="spectator"){p.status=p.departed?"left":!p.connected&&!p.bot?"away":"aboard";p.earned=0;p.basePoints=0;p.closeCallBonus=0;p.soloLaunchBonus=0;p.previousRank=p.rank;}
  this.open(now);
 }
 open(now){
  this.started=now;this.deadline=now+this.turnMs;this.choices.clear();
  for(const p of this.players.values())if(p.bot&&p.status==="aboard"){
   const stay=[.96,.86,.72,.54,.35,.15][this.turn]??.10;
   // Personalities affect only bot play, never scoring, failure distribution or human rules.
   const bias=({Cautious:-.14,Careful:-.09,Daredevil:.14,Reckless:.09,Sneaky:.04,Cheerleader:0,Steady:0})[p.personality]??0;
   this.choices.set(p.id,{choice:this.random()<Math.max(0,Math.min(1,stay+bias))?"stay":"escape",seq:0});
  }
  // A bot's public bluff is deterministic from public turn/identity, independent of its private choice.
  const bots=[...this.players.values()].filter(p=>p.bot&&p.status!=="spectator");
  if(bots.length&&this.turn>0){const bot=bots[(this.round+this.turn)%bots.length];const code=bot.status!=="aboard"?"cheer":(["stay","trust","chicken","panic"][(this.round+this.turn)%4]);try{this.react(bot.id,code,now)}catch{}}
  this.revision++;
 }
 submit(id,{match,round,turn,choice,seq},now){
  const p=this.players.get(id);if(this.phase!=="dive"||p?.status!=="aboard"||p.departed||!p.connected||now>=this.deadline||match!==this.match||round!==this.round||turn!==this.turn)throw Error("Decision window closed");
  if(!["stay","escape"].includes(choice)||!Number.isSafeInteger(seq)||seq<1)throw Error("Invalid decision");
  const prev=this.choices.get(id);if(prev&&seq<=prev.seq){if(seq===prev.seq&&choice===prev.choice)return prev;throw Error("Stale decision");}
  const accepted={choice,seq};this.choices.set(id,accepted);return accepted;
 }
 advance(now){
  if(this.phase==="lobby"&&this.publicRoom){
   const waiting=[...this.players.values()].filter(p=>p.connected&&!p.departed&&!p.bot);
   if(waiting.length<3){if(this.queueDeadline){this.queueDeadline=0;this.revision++}return false}
   if(!this.queueDeadline){this.queueDeadline=now+8000;this.revision++}
   if(waiting.length>=this.capacity||now>=this.queueDeadline){this.host=waiting[0].id;this.start(this.host,now);return true}
   return false;
  }
  if(this.phase==="break"&&now>=this.deadline){this.begin(now);return true;}
  if(this.phase!=="dive"||now<this.deadline)return false;
  const escaped=[],lost=[];
  for(const p of this.players.values())if(p.status==="aboard"&&(this.choices.get(p.id)?.choice??"escape")==="escape"){
   p.status="escaped";escaped.push(p.id);
  }
  const aboard=[...this.players.values()].filter(p=>p.status==="aboard");
  // Resolve the shared crossing before calculating escape bonuses. Timeout escapes
  // keep base points but earn neither bonus; no reward is revealed before lock.
  const risk=hazardAt(this.turn,this.fragility);
  const failed=aboard.length>0&&risk>0&&this.random()<risk;
  const bonuses=[];
  for(const id of escaped){const p=this.players.get(id),explicit=this.choices.get(id)?.choice==="escape";
   p.basePoints=pointsAt(this.turn);p.closeCallBonus=explicit&&failed?escapeBonuses.closeCall:0;p.soloLaunchBonus=explicit&&escaped.length===1?escapeBonuses.soloLaunch:0;
   p.earned=p.basePoints+p.closeCallBonus+p.soloLaunchBonus;p.total+=p.earned;p.deepest=Math.max(p.deepest,(this.turn+1)*100);if(this.turn===0)p.early++;
   if(p.closeCallBonus)p.closeCalls++;if(p.soloLaunchBonus)p.soloLaunches++;
   p.dives.push({round:this.round,depth:(this.turn+1)*100,points:p.earned,basePoints:p.basePoints,closeCallBonus:p.closeCallBonus,soloLaunchBonus:p.soloLaunchBonus,outcome:"escaped",solo:this.solo===id});
   if(this.solo===id){p.soloEscapes++;this.soloOutcome={id,escaped:true,points:p.earned,depth:(this.turn+1)*100};}
   if(p.closeCallBonus||p.soloLaunchBonus)bonuses.push({id,closeCall:p.closeCallBonus,soloLaunch:p.soloLaunchBonus});
  }
  if(failed)for(const p of aboard){p.status="lost";p.implosions++;p.dives.push({round:this.round,depth:(this.turn+2)*100,points:0,outcome:"lost",solo:this.solo===p.id});lost.push(p.id);if(this.solo===p.id)this.soloOutcome={id:p.id,escaped:false,points:0,depth:(this.turn+2)*100};}
  this.last={depth:(this.turn+1)*100,escaped,lost,bonuses,imploded:failed,at:now};
  this.choices.clear();for(const r of standings(this.players.values()))this.players.get(r.id).rank=r.rank;
  if(failed||!aboard.length){this.phase=this.round===this.rounds?"finished":"break";this.started=now;this.deadline=this.phase==="break"?now+this.breakMs:0;this.revision++;}
  else{this.turn++;if(aboard.length===1)this.solo=aboard[0].id;this.open(now);}
  return true;
 }
 snapshot(id,now){return {serverNow:now,capacity:this.capacity,publicRoom:this.publicRoom,queueDeadline:this.queueDeadline,host:this.host,phase:this.phase,match:this.match,matchStarted:this.matchStarted??0,round:this.round,rounds:this.rounds,turn:this.turn,depth:(this.turn+1)*100,points:pointsAt(this.turn),nextPoints:pointsAt(this.turn+1),started:this.started,deadline:this.deadline,revision:this.revision,last:this.last,solo:this.solo,soloOutcome:this.soloOutcome,messages:this.messages.filter(m=>now-m.at<=12000),players:[...this.players.values()].map(p=>({...p,appearance:{...p.appearance},dives:p.dives.map(d=>({...d}))})),ownChoice:this.choices.get(id)??null}}
}
