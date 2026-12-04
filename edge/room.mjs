import {Match,botProfile} from "../src/match.mjs";
const MINUTE=60000,IDLE=30*MINUTE;
export const capacityOf=v=>[12,32,100].includes(v)?v:12;
export const hex=(bytes=24)=>Array.from(crypto.getRandomValues(new Uint8Array(bytes)),x=>x.toString(16).padStart(2,"0")).join("");
export const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
export const roomCode=()=>String(100000+Math.floor(random()*900000));
const maps=["players","choices","lastReaction"];
const safeName=v=>(typeof v==="string"?v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,24):"")||"Diver";
const fail=(status,error)=>({status,body:{error}});
const success=(body,status=200)=>({status,body});
export function serializeGame(g){
 const data={};for(const [key,value] of Object.entries(g)){if(typeof value==="function")continue;data[key]=value instanceof Map?[...value]:value}
 return data;
}
export function restoreGame(data){
 const g=new Match({capacity:capacityOf(data.capacity),random,riskRandom:random,publicRoom:data.publicRoom===true});
 for(const [k,v] of Object.entries(data)){if(k==="random"||k==="riskRandom")continue;g[k]=maps.includes(k)?new Map(v):v}return g;
}
export class RoomState{
 constructor(data){this.game=data?restoreGame(data.game):null;this.tokens=new Map(data?.tokens??[]);this.seen=new Map(data?.seen??[]);this.lastTouch=data?.lastTouch??0;this.dirty=false;this.lastSeenSave=data?.lastTouch??0}
 serialize(){return this.game?{game:serializeGame(this.game),tokens:[...this.tokens],seen:[...this.seen],lastTouch:this.lastTouch}:null}
 persist(now,write){if(!this.dirty&&now-this.lastSeenSave<5000)return;write(this.serialize());this.dirty=false;this.lastSeenSave=now}
 clear(){this.game=null;this.tokens.clear();this.seen.clear();this.lastTouch=0;this.dirty=true}
 advance(now){
  const g=this.game;if(!g)return;
  if(now-this.lastTouch>IDLE){this.clear();return}
  const rev=g.revision;
  for(const [id,at] of this.seen){
   if(now-at>20000)g.connected(id,false);
   if(g.phase==="lobby"&&now-at>90000){g.leave(id);this.seen.delete(id);for(const [digest,value] of this.tokens)if(value===id)this.tokens.delete(digest);this.dirty=true}
  }
  g.advance(now);if(g.revision!==rev)this.dirty=true;
  if(g.phase==="lobby"&&!this.tokens.size)this.clear()
 }
 nextAlarm(now){
  if(!this.game)return null;
  const g=this.game;let at=this.lastTouch+IDLE+1;
  if(g.phase==="dive"||g.phase==="break")at=Math.min(at,g.deadline);
  if(g.phase==="lobby"&&g.queueDeadline)at=Math.min(at,g.queueDeadline);
  for(const [id,seen] of this.seen){if(g.players.get(id)?.connected)at=Math.min(at,seen+20001);if(g.phase==="lobby")at=Math.min(at,seen+90001)}
  return Math.max(now+100,at)
 }
 join(code,digest,name,identity,now){
  if(!this.game||this.game.players.size>=this.game.capacity)return fail(409,"Room full or unavailable");
  if(typeof digest!=="string"||!/^[a-f0-9]{64}$/.test(digest))return fail(400,"Invalid session");
  const id=hex(8);this.game.add(id,safeName(name),false,identity);this.tokens.set(digest,id);this.seen.set(id,now);this.lastTouch=now;this.dirty=true;
  return success({code,id},201);
 }
 create(code,digest,data,now){
  this.advance(now);if(this.game)return fail(409,"Room code occupied");
  const capacity=capacityOf(data.capacity),publicRoom=data.publicRoom===true;this.game=new Match({capacity,publicRoom,random,riskRandom:random});
  const result=this.join(code,digest,data.name,data.identity,now);
  if(result.status!==201){this.clear();return result}
  const bots=publicRoom?0:Math.max(0,Math.min(capacity-1,Math.floor(Number(data.bots)||0)));
  for(let i=1;i<=bots;i++){const p=botProfile(i);this.game.add("bot-"+i,p.name,true,p.appearance,p.style)}
  return result;
 }
 request(code,action,digest,data,now){
  this.advance(now);
  const g=this.game;if(!g)return fail(404,"Room or session not found");
  if(action==="join"||action==="queueJoin"){
   if(action==="queueJoin"&&(!g.publicRoom||g.phase!=="lobby"))return fail(409,"Room unavailable");
   return this.join(code,digest,data.name,data.identity,now)
  }
  const id=this.tokens.get(digest);if(!id||!g.players.has(id))return fail(401,"Room or session not found");
  const rev=g.revision;this.lastTouch=now;this.seen.set(id,now);g.connected(id,true);
  if(g.revision!==rev)this.dirty=true;
  try{
   switch(action){
   case "state":{const snapshot=g.snapshot(id,now);if(data.since===snapshot.revision)return success({unchanged:true,revision:snapshot.revision,serverNow:now,ownChoice:snapshot.ownChoice});return success(snapshot)}
   case "start":g.start(id,now);this.dirty=true;return success(g.snapshot(id,now));
   case "choice":{const accepted=g.submit(id,data,now);this.dirty=true;return success(accepted)}
   case "react":{const ok=g.react(id,data.code,now);this.dirty=true;return success({ok})}
   case "identity":{const look=g.setIdentity(id,data);this.dirty=true;return success(look)}
   case "leave":g.leave(id);this.tokens.delete(digest);this.seen.delete(id);this.dirty=true;if(g.phase==="lobby"&&!this.tokens.size)this.clear();return success({ok:true});
   default:return fail(404,"Not found");
   }
  }catch(e){return fail(400,e instanceof Error?e.message:"Invalid request")}
 }
}
