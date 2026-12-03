import http from "node:http";
import {randomBytes,randomInt} from "node:crypto";
import {readFile} from "node:fs/promises";
import {Match} from "./src/match.mjs";
const rooms=new Map(), limit=Number(process.env.MAX_ROOMS||100);
const token=()=>randomBytes(24).toString("hex");
const cleanName=v=>String(v||"Diver").trim().slice(0,24)||"Diver";
const now=()=>Date.now();
function send(res,code,data){res.writeHead(code,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data))}
async function body(req){let data="";for await(const chunk of req){data+=chunk;if(data.length>8192)throw Error("Request too large")}return JSON.parse(data||"{}")}
function join(room,name){
 const key=token(), id=randomBytes(8).toString("hex");room.game.add(id,cleanName(name));room.tokens.set(key,id);room.touched=now();return {code:room.code,key,id};
}
function auth(req,code){
 const room=rooms.get(code),key=(req.headers.authorization||"").replace(/^Bearer /,""),id=room?.tokens.get(key);
 if(!room||!id)throw Error("Room or session not found");room.touched=now();return {room,id};
}
const staticFiles={"/":["index.html","text/html"],"/app.js":["app.js","text/javascript"],"/style.css":["style.css","text/css"],"/scene.js":["scene.js","text/javascript"],"/local-practice.mjs":["local-practice.mjs","text/javascript"],"/runtime-config.js":["runtime-config.js","text/javascript"]};
// Only explicit native WebView origins may call the API cross-origin.
const nativeOrigins=new Set((process.env.NATIVE_ORIGINS||"capacitor://localhost,https://localhost").split(",").map(v=>v.trim()).filter(Boolean));
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,"http://localhost"),path=url.pathname,method=req.method;
  if(path.startsWith("/api/")&&req.headers.origin){res.setHeader("Vary","Origin");if(nativeOrigins.has(req.headers.origin)){res.setHeader("Access-Control-Allow-Origin",req.headers.origin);res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");res.setHeader("Access-Control-Allow-Headers","Authorization,Content-Type");res.setHeader("Access-Control-Max-Age","600");if(method==="OPTIONS"){res.writeHead(204);return res.end()}}else if(method==="OPTIONS")return send(res,403,{error:"Origin not allowed"});}
  if(method==="GET"&&path==="/match.mjs"){res.writeHead(200,{"Content-Type":"text/javascript","X-Content-Type-Options":"nosniff"});return res.end(await readFile(new URL("./src/match.mjs",import.meta.url)))}
  if(method==="GET"&&staticFiles[path]){const [file,type]=staticFiles[path];res.writeHead(200,{"Content-Type":type,"X-Content-Type-Options":"nosniff"});return res.end(await readFile(new URL("./public/"+file,import.meta.url)))}
  if(method==="GET"&&path==="/health")return send(res,200,{ok:true,rooms:rooms.size});
  if(method==="POST"&&path==="/api/rooms"){
   const b=await body(req);if(rooms.size>=limit)throw Error("Server busy");
   let code;do{code=String(randomInt(100000,1000000))}while(rooms.has(code));
   const capacity=[12,32,100].includes(b.capacity)?b.capacity:12;
   const room={code,game:new Match({capacity}),tokens:new Map(),touched:now()};
   const session=join(room,b.name);rooms.set(code,room);
   const bots=Math.max(0,Math.min(capacity-1,Math.floor(Number(b.bots)||0)));
   for(let i=1;i<=bots;i++)room.game.add("bot-"+i,"Bot "+i,true);
   return send(res,201,session);
  }
  const match=path.match(/^\/api\/rooms\/(\d{6})\/(join|state|start|choice)$/);
  if(!match)return send(res,404,{error:"Not found"});
  const [,code,action]=match;
  if(method==="POST"&&action==="join"){
   const room=rooms.get(code);if(!room)throw Error("Room not found");
   return send(res,200,join(room,(await body(req)).name));
  }
  const {room,id}=auth(req,code),g=room.game;g.advance(now());
  if(method==="GET"&&action==="state")return send(res,200,g.snapshot(id,now()));
  if(method==="POST"&&action==="start"){g.start(id,now());return send(res,200,g.snapshot(id,now()))}
  if(method==="POST"&&action==="choice"){const data=await body(req);return send(res,200,g.submit(id,data,now()))}
  return send(res,405,{error:"Method not allowed"});
 }catch(e){if(!res.headersSent)send(res,400,{error:e.message||"Invalid request"});else res.end()}
});
const timer=setInterval(()=>{for(const [code,room] of rooms){room.game.advance(now());if(now()-room.touched>30*60*1000)rooms.delete(code)}},50);
server.on("close",()=>clearInterval(timer));
server.listen(Number(process.env.PORT||3000),"0.0.0.0",()=>console.log("Under Pressure listening on",server.address().port));
