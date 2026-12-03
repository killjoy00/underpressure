// Offline practice is isolated from remote sessions and cannot submit scores to the server.
import {Match,botProfile} from "./match.mjs";
export class LocalPractice {
 constructor({name="Diver",capacity=12,bots=7,identity={},clock=Date.now,random=Math.random}={}){
  this.clock=clock;this.match=new Match({capacity,random});this.id="local-you";this.code="practice";this.runId=globalThis.crypto?.randomUUID?.()||String(clock())+"-"+Math.random().toString(36).slice(2);
  this.match.add(this.id,String(name).trim().slice(0,24)||"Diver",false,identity);
  for(let i=1;i<=Math.min(bots,capacity-1);i++){const p=botProfile(i);this.match.add("local-bot-"+i,p.name,true,p.appearance,p.style)}
 }
 session(){return {id:this.id,code:this.code,local:true,runId:this.runId}}
 request(action,data){const now=this.clock();const m=this.match;m.advance(now);
  if(action==="state")return m.snapshot(this.id,now);
  if(action==="start"){m.start(this.id,now);return m.snapshot(this.id,now)}
  if(action==="choice")return m.submit(this.id,data,now);
  if(action==="react")return m.react(this.id,data.code,now);
  if(action==="identity")return m.setIdentity(this.id,data);
  throw Error("Unknown practice action");
 }
}
