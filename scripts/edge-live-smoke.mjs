// Explicit small production smoke only. Never create bots/100 synthetic accounts.
import assert from "node:assert/strict";
const origin=process.env.GAME_API_URL;if(!origin||new URL(origin).protocol!=="https:")throw Error("HTTPS GAME_API_URL required");
const results=[],sessions=[];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function req(path,s,data,extra={}){const resp=await fetch(origin+path,{method:data===undefined?"GET":"POST",headers:{...(s?{Authorization:"Bearer "+s.key}:{}),...(data===undefined?{}:{"Content-Type":"application/json"}),...extra},body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(15000)});const body=await resp.json();return {resp,body}}
async function ok(path,s,data,extra){const {resp,body}=await req(path,s,data,extra);assert.ok(resp.ok,path+": "+(body.error||resp.status));return body}
const path=(s,a)=>"/api/rooms/"+s.code+"/"+a;
try{
 const health=await ok("/health");assert.equal(health.service,"deep-trouble-multiplayer");assert.equal(health.storage,"durable-room-sqlite");if(process.env.EXPECTED_SHA)assert.equal(health.revision,process.env.EXPECTED_SHA);
 const h=await ok("/api/rooms",null,{capacity:12,name:"QA Diver A"},{"Origin":"capacitor://localhost"});sessions.push(h);
 for(let i=0;i<2;i++)sessions.push(await ok(path(h,"join"),null,{name:"QA Diver "+(i+2)},{"Origin":"https://localhost"}));
 assert.equal(new Set(sessions.map(s=>s.id)).size,3);
 const g=await ok(path(h,"start"),h,{});assert.equal(g.players.length,3);assert.equal(g.phase,"dive");
 const choices=sessions.map((s,i)=>ok(path(s,"choice"),s,{match:g.match,round:g.round,turn:g.turn,choice:i===0?"stay":"escape",seq:1}));await Promise.all(choices);
 const views=await Promise.all(sessions.map(s=>ok(path(s,"state"),s)));
 assert.deepEqual(views.map(v=>v.ownChoice.choice),["stay","escape","escape"]);assert.ok(views.every(v=>!v.choices&&!v.fragility&&v.players.every(p=>!Object.hasOwn(p,"choice"))));
 const delta=await ok(path(h,"state")+"?since="+views[0].revision,h);assert.equal(delta.unchanged,true);
 const blocked=await req(path(h,"state"),{key:"0".repeat(48)});assert.equal(blocked.resp.status,401);
 await sleep(Math.max(0,g.deadline-Date.now()+800));const next=await ok(path(h,"state"),h);assert.ok(next.revision>g.revision);assert.equal(next.ownChoice,null);assert.equal(next.players.filter(p=>p.status==="escaped").length,2);
 const later=await ok(path(h,"state"),h);assert.equal(later.players.length,3);
 console.log(JSON.stringify({ok:true,health,clients:3,privateChoiceIsolation:true,delta:true,deadlineAdvanced:true,reconnect:true,invalidTokenRejected:true}));
}finally{await Promise.allSettled(sessions.map(s=>req(path(s,"leave"),s,{})))}
