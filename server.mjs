import http from "node:http";
import {randomBytes,randomInt} from "node:crypto";
import {readFile} from "node:fs/promises";
import {Match,botProfile} from "./src/match.mjs";
const rooms=new Map(), limit=Number(process.env.MAX_ROOMS||100);
const token=()=>randomBytes(24).toString("hex");
const cleanName=v=>String(v||"Diver").trim().slice(0,24)||"Diver";
const now=()=>Date.now();
function send(res,code,data){res.writeHead(code,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data))}
async function body(req){let data="";for await(const chunk of req){data+=chunk;if(data.length>8192)throw Error("Request too large")}return JSON.parse(data||"{}")}
function join(room,name,identity){
 const key=token(),id=randomBytes(8).toString("hex");room.game.add(id,cleanName(name),false,identity);room.tokens.set(key,id);room.seen.set(id,now());room.touched=now();return {code:room.code,key,id};
}
function makeRoom(capacity,publicRoom=false){if(rooms.size>=limit)throw Error("Server busy");let code;do{code=String(randomInt(100000,1000000))}while(rooms.has(code));const room={code,game:new Match({capacity,publicRoom}),tokens:new Map(),seen:new Map(),touched:now()};rooms.set(code,room);return room}
function capacityOf(v){return [12,32,100].includes(v)?v:12}
function auth(req,code){
 const room=rooms.get(code),key=(req.headers.authorization||"").replace(/^Bearer /,""),id=room?.tokens.get(key);
 if(!room||!id||!room.game.players.has(id))throw Error("Room or session not found");room.touched=now();room.seen.set(id,now());room.game.connected(id,true);return {room,id,key};
}
const staticFiles={"/":["index.html","text/html"],"/app.js":["app.js","text/javascript"],"/style.css":["style.css","text/css"],"/usability.css":["usability.css","text/css"],"/scene.js":["scene.js","text/javascript"],"/local-practice.mjs":["local-practice.mjs","text/javascript"],"/runtime-config.js":["runtime-config.js","text/javascript"],"/social.js":["social.js","text/javascript"],"/audio.js":["audio.js","text/javascript"],"/logbook.js":["logbook.js","text/javascript"],"/rescue-view.js":["rescue-view.js","text/javascript"],"/victory.js":["victory.js","text/javascript"],"/career-ledger.js":["career-ledger.js","text/javascript"],"/round-awards.js":["round-awards.js","text/javascript"],"/cosmetics.js":["cosmetics.js","text/javascript"]};
// Only explicit native WebView origins may call the API cross-origin.
const nativeOrigins=new Set((process.env.NATIVE_ORIGINS||"capacitor://localhost,https://localhost").split(",").map(v=>v.trim()).filter(Boolean));
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,"http://localhost"),path=url.pathname,method=req.method;
  if(path.startsWith("/api/")&&req.headers.origin){res.setHeader("Vary","Origin");if(nativeOrigins.has(req.headers.origin)){res.setHeader("Access-Control-Allow-Origin",req.headers.origin);res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");res.setHeader("Access-Control-Allow-Headers","Authorization,Content-Type");res.setHeader("Access-Control-Max-Age","600");if(method==="OPTIONS"){res.writeHead(204);return res.end()}}else if(method==="OPTIONS")return send(res,403,{error:"Origin not allowed"});}
  if(method==="GET"&&path==="/match.mjs"){res.writeHead(200,{"Content-Type":"text/javascript","X-Content-Type-Options":"nosniff"});return res.end(await readFile(new URL("./src/match.mjs",import.meta.url)))}
  // Exact file allowlist for the locally bundled acoustic bank (also copied into native builds).
  if(method==="GET"&&/^\/sounds\/(?:guitar-(?:low|mid|high)\.mp3|piano-(?:low|mid|high)\.mp3|(?:wood|bubble|creak|thump)\.wav)$/.test(path)){const file=path.slice(1);res.writeHead(200,{"Content-Type":file.endsWith(".mp3")?"audio/mpeg":"audio/wav","X-Content-Type-Options":"nosniff","Cache-Control":"public,max-age=86400"});return res.end(await readFile(new URL("./public/"+file,import.meta.url)))}
  if(method==="GET"&&staticFiles[path]){const [file,type]=staticFiles[path];res.writeHead(200,{"Content-Type":type,"X-Content-Type-Options":"nosniff"});return res.end(await readFile(new URL("./public/"+file,import.meta.url)))}
  if(method==="GET"&&path==="/health")return send(res,200,{ok:true,rooms:rooms.size});
  if(method==="POST"&&["/api/rooms","/api/queue"].includes(path)){
   const b=await body(req),capacity=capacityOf(b.capacity),publicRoom=path==="/api/queue";
   let room=publicRoom?[...rooms.values()].find(r=>r.game.publicRoom&&r.game.phase==="lobby"&&r.game.capacity===capacity&&r.game.players.size<capacity):null;
   if(!room)room=makeRoom(capacity,publicRoom);
   const session=join(room,b.name,b.identity);
   const bots=publicRoom?0:Math.max(0,Math.min(capacity-1,Math.floor(Number(b.bots)||0)));
   for(let i=1;i<=bots;i++){const p=botProfile(i);room.game.add("bot-"+i,p.name,true,p.appearance,p.style)}
   return send(res,201,session);
  }
  const match=path.match(/^\/api\/rooms\/(\d{6})\/(join|state|start|choice|react|identity|leave)$/);
  if(!match)return send(res,404,{error:"Not found"});
  const [,code,action]=match;
  if(method==="POST"&&action==="join"){
   const room=rooms.get(code);if(!room)throw Error("Room not found");
   const b=await body(req);return send(res,200,join(room,b.name,b.identity));
  }
  const {room,id,key}=auth(req,code),g=room.game;g.advance(now());
  if(method==="GET"&&action==="state")return send(res,200,g.snapshot(id,now()));
  if(method==="POST"&&action==="start"){g.start(id,now());return send(res,200,g.snapshot(id,now()))}
  if(method==="POST"&&action==="choice"){const data=await body(req);return send(res,200,g.submit(id,data,now()))}
  if(method==="POST"&&action==="react")return send(res,200,{ok:g.react(id,(await body(req)).code,now())});
  if(method==="POST"&&action==="identity")return send(res,200,g.setIdentity(id,await body(req)));
  if(method==="POST"&&action==="leave"){g.leave(id);room.tokens.delete(key);room.seen.delete(id);return send(res,200,{ok:true})}
  return send(res,405,{error:"Method not allowed"});
 }catch(e){if(!res.headersSent)send(res,400,{error:e.message||"Invalid request"});else res.end()}
});
const timer=setInterval(()=>{const t=now();for(const [code,room] of rooms){const g=room.game;for(const [id,at] of room.seen){if(t-at>20000)g.connected(id,false);if(g.phase==="lobby"&&t-at>90000){g.leave(id);room.seen.delete(id);for(const [key,value] of room.tokens)if(value===id)room.tokens.delete(key)}}g.advance(t);if(t-room.touched>30*60*1000||g.phase==="lobby"&&!room.tokens.size)rooms.delete(code)}},50);
server.on("close",()=>clearInterval(timer));
server.listen(Number(process.env.PORT||3000),"0.0.0.0",()=>console.log("Under Pressure listening on",server.address().port));
