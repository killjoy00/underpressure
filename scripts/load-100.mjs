// 100 independent authenticated HTTP sessions on the actual standalone server.
// This is not a Roblox client benchmark. No traffic leaves localhost.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { performance } from "node:perf_hooks";
import assert from "node:assert/strict";
const port=3229,base="http://127.0.0.1:"+port;
const proc=spawn(process.execPath,["server.mjs"],{env:{...process.env,PORT:String(port)},stdio:"inherit"});
const latencies=[];let bytes=0,requests=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(path,session,data){const t=performance.now();const resp=await fetch(base+path,{method:data===undefined?"GET":"POST",headers:{...(session?{Authorization:"Bearer "+session.key}:{}),...(data===undefined?{}:{"Content-Type":"application/json"})},body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(10000)});const raw=await resp.text();latencies.push(performance.now()-t);bytes+=Buffer.byteLength(raw);requests++;assert.ok(resp.ok,path+": "+raw.slice(0,500));return JSON.parse(raw)}
const route=(s,a)=>"/api/rooms/"+s.code+"/"+a;
const percentile=p=>{const a=[...latencies].sort((a,b)=>a-b);return Math.round(a[Math.ceil(a.length*p)-1]*10)/10};
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base+"/health")).ok){ready=true;break}}catch{}await sleep(50)}assert.ok(ready,"server health");
 const host=await api("/api/rooms",null,{name:"Host",capacity:100});
 const members=[host,...await Promise.all(Array.from({length:99},(_,i)=>api(route(host,"join"),null,{name:"Diver "+(i+1)})))];
 assert.equal(new Set(members.map(m=>m.id)).size,100);
 const first=await api(route(host,"start"),host,{});
 assert.equal(first.players.length,100);
 const initial=await Promise.all(members.map(m=>api(route(m,"state"),m)));
 assert.ok(initial.every(x=>x.players.length===100&&x.ownChoice===null));
 await Promise.all(members.map((m,i)=>api(route(m,"choice"),m,{match:first.match,round:first.round,turn:first.turn,choice:i%2?"escape":"stay",seq:1})));
 const views=await Promise.all(members.map(m=>api(route(m,"state"),m)));
 for(let i=0;i<views.length;i++){const v=views[i];assert.equal(v.ownChoice.choice,i%2?"escape":"stay");assert.equal(v.choices,undefined);assert.equal(v.fragility,undefined);assert.ok(v.players.every(p=>!Object.hasOwn(p,"choice")))}
 await Promise.all(members.map(m=>api(route(m,"react"),m,{code:"wave"})));
 while(Date.now()<first.deadline+150){await Promise.all(members.map(m=>api(route(m,"state"),m)));await sleep(400)}
 const after=await Promise.all(members.map(m=>api(route(m,"state"),m)));
 assert.ok(after.every(x=>x.players.length===100&&x.turn===first.turn+1&&x.players.filter(p=>p.status==="escaped").length===50));
 assert.ok(after.every(x=>x.ownChoice===null));
 console.log(JSON.stringify({test:"standalone HTTP 100 independent sessions",clients:100,requests,responseBytes:bytes,p50ms:percentile(.5),p95ms:percentile(.95),p99ms:percentile(.99),maxms:Math.round(Math.max(...latencies)),failed:0},null,2));
}finally{proc.kill();await once(proc,"exit")}
