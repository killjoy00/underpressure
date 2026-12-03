// Offline practice is isolated from remote sessions and cannot submit scores to the server.
import {Match} from "./match.mjs";
export class LocalPractice {
 constructor({name="Diver",capacity=12,bots=7,clock=Date.now,random=Math.random}={}){
  this.clock=clock;this.match=new Match({capacity,random});this.id="local-you";this.code="practice";
  this.match.add(this.id,String(name).trim().slice(0,24)||"Diver");
  for(let i=1;i<=Math.min(bots,capacity-1);i++)this.match.add("local-bot-"+i,"Bot "+i,true);
 }
 session(){return {id:this.id,code:this.code,local:true}}
 request(action,data){const now=this.clock();const m=this.match;m.advance(now);
  if(action==="state")return m.snapshot(this.id,now);
  if(action==="start"){m.start(this.id,now);return m.snapshot(this.id,now)}
  if(action==="choice")return m.submit(this.id,data,now);
  throw Error("Unknown practice action");
 }
}
