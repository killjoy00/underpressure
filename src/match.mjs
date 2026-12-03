export const points = [1,3,6,10,15,21,28];
export const hazards = [0,0.05,0.1,0.25,0.4,0.6,1];
export class Match {
 constructor({capacity=100,turnMs=6500,breakMs=4000,rounds=6,random=Math.random}={}){
  Object.assign(this,{capacity,turnMs,breakMs,rounds,random,players:new Map(),phase:"lobby",match:0,round:0,turn:0,started:0,deadline:0,revision:0,last:null,choices:new Map(),host:null});
 }
 add(id,name,bot=false){
  if(this.players.has(id)||this.players.size>=this.capacity)throw Error("Room full or duplicate player");
  this.players.set(id,{id,name,bot,total:0,earned:0,status:["lobby","finished"].includes(this.phase)?"ready":"spectator"});
  if(!this.host&&!bot)this.host=id;
  this.revision++;
 }
 start(id,now){
  if(id!==this.host||!["lobby","finished"].includes(this.phase))throw Error("Only the host can start or rematch");
  if(this.players.size<3)throw Error("At least 3 crew members required");
  this.match++;this.round=0;
  for(const p of this.players.values()){p.total=0;p.earned=0;p.status="ready";}
  this.begin(now);
 }
 begin(now){
  this.round++;this.turn=0;this.phase="dive";this.last=null;
  this.failure=hazards.findIndex(h=>this.random()<h)+1||points.length;
  for(const p of this.players.values())if(p.status!=="spectator"){p.status="aboard";p.earned=0;}
  this.open(now);
 }
 open(now){
  this.started=now;this.deadline=now+this.turnMs;this.choices.clear();
  for(const p of this.players.values())if(p.bot&&p.status==="aboard"){
   const stay=[.96,.86,.72,.54,.35,.15,0][this.turn];
   this.choices.set(p.id,{choice:this.random()<stay?"stay":"escape",seq:0});
  }
  this.revision++;
 }
 submit(id,{match,round,turn,choice,seq},now){
  const p=this.players.get(id);
  if(this.phase!=="dive"||p?.status!=="aboard"||now>=this.deadline||match!==this.match||round!==this.round||turn!==this.turn)throw Error("Decision window closed");
  if(!["stay","escape"].includes(choice)||!Number.isSafeInteger(seq)||seq<1)throw Error("Invalid decision");
  const prev=this.choices.get(id);
  if(prev&&seq<=prev.seq){if(seq===prev.seq&&choice===prev.choice)return prev;throw Error("Stale decision");}
  const accepted={choice,seq};this.choices.set(id,accepted);return accepted;
 }
 advance(now){
  if(this.phase==="break"&&now>=this.deadline){this.begin(now);return true;}
  if(this.phase!=="dive"||now<this.deadline)return false;
  const escaped=[],lost=[];
  for(const p of this.players.values())if(p.status==="aboard"&&(this.choices.get(p.id)?.choice??"escape")==="escape"){
   p.status="escaped";p.earned=points[this.turn];p.total+=p.earned;escaped.push(p.id);
  }
  const aboard=[...this.players.values()].filter(p=>p.status==="aboard");
  const failed=aboard.length>0&&this.turn+1===this.failure;
  if(failed)for(const p of aboard){p.status="lost";lost.push(p.id);}
  this.last={depth:(this.turn+1)*100,escaped,lost,imploded:failed,at:now};
  this.choices.clear();
  if(failed||!aboard.length){
   this.phase=this.round===this.rounds?"finished":"break";this.started=now;this.deadline=this.phase==="break"?now+this.breakMs:0;this.revision++;
  }else{this.turn++;this.open(now);}
  return true;
 }
 snapshot(id,now){
  return {serverNow:now,capacity:this.capacity,host:this.host,phase:this.phase,match:this.match,round:this.round,rounds:this.rounds,turn:this.turn,depth:(this.turn+1)*100,points:points[this.turn],nextPoints:points[this.turn+1]??null,started:this.started,deadline:this.deadline,revision:this.revision,last:this.last,players:[...this.players.values()].map(p=>({...p})),ownChoice:this.choices.get(id)??null};
 }
}
