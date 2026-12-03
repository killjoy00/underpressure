// Offline practice is isolated from remote sessions and cannot submit scores to the server.
import {Match,botProfile} from "./match.mjs";
export class LocalPractice {
 constructor({name="Diver",capacity=12,bots=7,identity={},clock=Date.now,random=Math.random,tutorial=false}={}){
  this.clock=clock;this.tutorial=tutorial;this.match=tutorial?new Match({capacity:3,rounds:1,random:()=>this.match.turn>=2?.001:.999,riskRandom:()=>.5}):new Match({capacity,random});if(tutorial){capacity=3;bots=2;const open=this.match.open.bind(this.match);this.match.open=now=>{open(now);for(const [id,p] of this.match.players)if(p.bot&&p.status==="aboard")this.match.choices.set(id,{choice:id==="local-bot-1"&&this.match.turn===0?"escape":"stay",seq:0});};}this.id="local-you";this.code="practice";this.runId=globalThis.crypto?.randomUUID?.()||String(clock())+"-"+Math.random().toString(36).slice(2);
  this.match.add(this.id,String(name).trim().slice(0,24)||"Diver",false,identity);
  for(let i=1;i<=Math.min(bots,capacity-1);i++){const p=tutorial?{name:i===1?"Pebble":"Fin",style:i===1?"Cautious":"Daredevil",appearance:{animal:i===1?"turtle":"shark",suit:i===1?"mint":"sky",accessory:i===1?"flower":"captain",pod:i===1?"teacup":"rocket"}}:botProfile(i);this.match.add("local-bot-"+i,p.name,true,p.appearance,p.style)}
 }
 session(){return {id:this.id,code:this.code,local:true,runId:this.runId,tutorial:this.tutorial}}
 request(action,data){const now=this.clock();const m=this.match;m.advance(now);
  if(action==="state")return {...m.snapshot(this.id,now),tutorial:this.tutorial};
  if(action==="start"){m.start(this.id,now);return {...m.snapshot(this.id,now),tutorial:this.tutorial}}
  if(action==="choice")return m.submit(this.id,data,now);
  if(action==="react")return m.react(this.id,data.code,now);
  if(action==="identity")return m.setIdentity(this.id,data);
  throw Error("Unknown practice action");
 }
}
