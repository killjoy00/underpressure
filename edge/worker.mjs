import {DurableObject} from "cloudflare:workers";
import {RoomState,capacityOf,hex,roomCode} from "./room.mjs";
const json=(body,status=200,headers={})=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...headers}});
const nativeOrigins=new Set(["capacitor://localhost","https://localhost"]);
const cors=origin=>nativeOrigins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Authorization,Content-Type","Access-Control-Max-Age":"600","Vary":"Origin"}:{"Vary":"Origin"};
const safeBody=async req=>{
 if(Number(req.headers.get("content-length")||0)>8192)throw Error("Request too large");
 if(!req.body)return {};
 const reader=req.body.getReader();let bytes=0;const chunks=[];try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>8192){await reader.cancel();throw Error("Request too large")}chunks.push(value)}}finally{reader.releaseLock()}
 const merged=new Uint8Array(bytes);let offset=0;for(const c of chunks){merged.set(c,offset);offset+=c.length}
 const result=JSON.parse(new TextDecoder().decode(merged)||"{}");if(!result||Array.isArray(result)||typeof result!=="object")throw Error("Invalid request");return result
};
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,"0")).join("");
const result=(r,headers,key)=>json(key&&r.status===201?{...r.body,key}:r.body,r.status,headers);
const stub=(env,code)=>env.ROOMS.getByName(code);
export class DiveRoom extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.ctx=ctx;
  this.sql=ctx.storage.sql;this.sql.exec("CREATE TABLE IF NOT EXISTS room (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL)");
  const row=this.sql.exec("SELECT data FROM room WHERE id=1").toArray()[0];this.room=new RoomState(row?JSON.parse(row.data):null);this.alarmAt=null;this.rate=new Map();
 }
 persist(now){this.room.persist(now,data=>{if(data)this.sql.exec("INSERT INTO room(id,data) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",JSON.stringify(data));else this.sql.exec("DELETE FROM room")})}
 async schedule(now){const at=this.room.nextAlarm(now);if(at===null){if(this.alarmAt!==null){this.alarmAt=null;await this.ctx.storage.deleteAlarm()}return}if(this.alarmAt===null||Math.abs(at-this.alarmAt)>1000||at<this.alarmAt-100){this.alarmAt=at;await this.ctx.storage.setAlarm(at)}}
 async create(code,key,data){const now=Date.now();const answer=this.room.create(code,key,data,now);this.persist(now);await this.schedule(now);return answer}
 async request(code,action,key,data){const now=Date.now();
  if(action!=="join"&&action!=="queueJoin"&&this.room.tokens.has(key)){let r=this.rate.get(key);if(!r||now-r.at>=1000){r={at:now,n:0};this.rate.set(key,r)}if(++r.n>12)return {status:429,body:{error:"Slow down"}}}
  const answer=this.room.request(code,action,key,data,now);this.persist(now);if(!this.room.game)this.rate.clear();else if(action==="leave")this.rate.delete(key);
  await this.schedule(now);return answer
 }
 async alarm(){this.alarmAt=null;const now=Date.now();this.room.advance(now);this.persist(now);if(!this.room.game){this.rate.clear();return}await this.schedule(now)}
}
export class QueueDirectory extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.sql.exec("CREATE TABLE IF NOT EXISTS directory(id INTEGER PRIMARY KEY CHECK(id=1), code TEXT, at INTEGER)");this.sql.exec("CREATE TABLE IF NOT EXISTS admission(scope TEXT PRIMARY KEY, slot INTEGER, n INTEGER)");this.chain=Promise.resolve()}
 // Sharded, fixed-window anonymous admissions. Store only daily hash, not IP,
 // and prune expired counters. Public queue does not receive caller IP at all.
 gate(scope,limit,slot){this.sql.exec("DELETE FROM admission WHERE slot<?",slot-2);const v=this.sql.exec("SELECT n,slot FROM admission WHERE scope=?",scope).toArray()[0];const n=v&&v.slot===slot?v.n+1:1;if(n>limit)return false;this.sql.exec("INSERT INTO admission(scope,slot,n) VALUES(?,?,?) ON CONFLICT(scope) DO UPDATE SET slot=excluded.slot,n=excluded.n",scope,slot,n);return true}
 async join(key,data){const work=async()=>{
  const row=this.sql.exec("SELECT code,at FROM directory WHERE id=1").toArray()[0];
  if(row&&Date.now()-row.at<30*60000){const r=await stub(this.env,row.code).request(row.code,"queueJoin",key,data);if(r.status===201)return r}
  for(let i=0;i<8;i++){const code=roomCode();const r=await stub(this.env,code).create(code,key,{...data,publicRoom:true,bots:0});if(r.status===201){this.sql.exec("INSERT INTO directory(id,code,at) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET code=excluded.code,at=excluded.at",code,Date.now());return r}if(r.status!==409)return r}
  return {status:503,body:{error:"Queue busy; retry shortly"}}
 };const task=this.chain.then(work,work);this.chain=task.then(()=>{},()=>{});return task}
}
export default {async fetch(req,env){
 const url=new URL(req.url),origin=req.headers.get("Origin")||"",headers=cors(origin);
 if(origin&&!nativeOrigins.has(origin)&&origin!==url.origin)return json({error:"Origin not allowed"},403,headers);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method==="GET"&&url.pathname==="/health")return json({ok:true,service:"deep-trouble-multiplayer",storage:"durable-room-sqlite",revision:env.RELEASE_SHA||"unknown"},200,headers);
 if(req.method==="GET"&&url.pathname==="/")return new Response("<!doctype html><meta name=viewport content='width=device-width'><title>Deep Trouble</title><h1>Deep Trouble multiplayer</h1><p>Open the Deep Trouble app to join your crew. Share the six-digit room code.</p>",{headers:{"Content-Type":"text/html;charset=utf-8","Cache-Control":"no-store"}});
 try{
  const isCreate=req.method==="POST"&&["/api/rooms","/api/queue"].includes(url.pathname),m=url.pathname.match(/^\/api\/rooms\/(\d{6})\/(join|state|start|choice|react|identity|leave)$/);
  if(!isCreate&&!m)return json({error:"Not found"},404,headers);
  const action=isCreate?"create":m[2];
  if((action==="state"&&req.method!=="GET")||(action!=="state"&&req.method!=="POST"))return json({error:"Method not allowed"},405,headers);
  const data=req.method==="POST"?await safeBody(req):{since:url.searchParams.has("since")?Number(url.searchParams.get("since")):null};
  if(isCreate||action==="join"){
   const ip=req.headers.get("CF-Connecting-IP")||"unknown",slot=Math.floor(Date.now()/60000),day=Math.floor(slot/1440);
   const network=await digest(day+":"+ip);const gate=env.DIRECTORY.getByName("admission:"+network.slice(0,2));const allowed=await gate.gate(network+(isCreate?":create":":join"),isCreate?20:120,slot);if(!allowed)return json({error:"Too many room requests; try again shortly"},429,headers);
   const key=hex(),hash=await digest(key);let r;
   if(isCreate&&url.pathname==="/api/queue")r=await env.DIRECTORY.getByName("public:"+capacityOf(data.capacity)).join(hash,data);
   else if(isCreate){for(let i=0;i<8;i++){const code=roomCode();r=await stub(env,code).create(code,hash,{...data,publicRoom:false});if(r.status!==409)break}}
   else r=await stub(env,m[1]).request(m[1],"join",hash,data);
   return result(r||{status:503,body:{error:"Room service busy"}},headers,key)
  }
  const token=req.headers.get("Authorization")?.match(/^Bearer ([a-f0-9]{48})$/)?.[1];
  if(!token)return json({error:"Room or session not found"},401,headers);
  const hash=await digest(token);return result(await stub(env,m[1]).request(m[1],action,hash,data),headers)
 }catch(e){if(e instanceof SyntaxError||e?.message==="Request too large"||e?.message==="Invalid request")return json({error:"Invalid request"},400,headers);console.warn(JSON.stringify({event:"multiplayer_request_failed"}));return json({error:"Service temporarily unavailable"},503,headers)}
}};
