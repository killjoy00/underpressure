// Record a real playable match, using fixed test-only RNG for a reproducible 900m implosion after surviving 800m.
// Eight scripted participants use the normal API and real 6.5-second decision windows.
import { chromium } from "playwright";
import { spawn, execFileSync } from "node:child_process";
import { mkdir, writeFile, stat } from "node:fs/promises";
import assert from "node:assert/strict";
const port=3221,url="http://localhost:"+port,dir="gameplay-preview";
await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,["--input-type=module","-e",'let draws=-1;Math.random=()=>{draws++;return draws===0?.5:draws%7===0?.01:.999};await import("./server.mjs")'],{env:{...process.env,PORT:String(port)},stdio:"inherit"});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,timeout=15000){const end=Date.now()+timeout;while(Date.now()<end){try{const x=await fn();if(x)return x}catch{}await wait(100)}throw Error("Timed out")}
async function api(path,data,session){const r=await fetch(url+path,{method:data===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(session?{Authorization:"Bearer "+session.key}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});const j=await r.json();if(!r.ok)throw Error(j.error||String(r.status));return j}
const state=s=>api("/api/rooms/"+s.code+"/state",undefined,s);
const act=(s,k,data)=>api("/api/rooms/"+s.code+"/"+k,data,s);
let browser,context,page,video,recStart=0,audioStart=0;
const errors=[];
try{
 await until(async()=>(await fetch(url+"/health")).ok);
 browser=await chromium.launch({headless:true,args:["--autoplay-policy=no-user-gesture-required"]});
 context=await browser.newContext({viewport:{width:540,height:960},deviceScaleFactor:1,recordVideo:{dir,size:{width:540,height:960}}});
 await context.addInitScript(()=>{
  const original=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(destination,...args){
   if(destination===this.context.destination&&!window.demoAudio){
    const stream=this.context.createMediaStreamDestination();original.call(this,stream);
    window.demoAudio=stream;
   }
   return original.call(this,destination,...args);
  };
  window.beginDemoAudio=()=>{if(!window.demoAudio)return false;window.demoChunks=[];window.demoRecorder=new MediaRecorder(window.demoAudio.stream,{mimeType:"audio/webm;codecs=opus"});window.demoRecorder.ondataavailable=e=>window.demoChunks.push(e.data);window.demoRecorder.start();return true};
  window.endDemoAudio=()=>new Promise(resolve=>{const r=window.demoRecorder;if(!r){resolve(null);return}r.onstop=async()=>{const blob=new Blob(window.demoChunks,{type:"audio/webm"});const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(",")[1]);reader.readAsDataURL(blob)};r.stop()});
 });
 recStart=Date.now();page=await context.newPage();video=page.video();page.on("pageerror",e=>errors.push(e.message));await page.goto(url);
 // Use the visible lobby flow; the name, wardrobe and room controls are in dialogs.
 await page.locator("#openProfile").click();
 await page.locator("#name").fill("Captain Otter");
 await page.locator("[data-close=profileDialog]").click();
 await page.locator("#lockerButton").click();
 await page.locator("#wardrobeButton").click();await page.locator('[data-tab="accessory"]').click();await page.locator("#wardrobeOptions button").filter({hasText:"Captain"}).click();await page.locator("#applyLook").click();
 await page.locator("[data-close=lockerMenu]").click();
 await page.locator("#crewButton").click();
 await page.locator("#create").click();await page.locator("#game").waitFor({state:"visible"});const host=await page.evaluate(()=>JSON.parse(localStorage.getItem("up-session")));
 const names=["Fin","Miso","Pebble","Bubbles","Pip","Waffles","Shelly"];
 const animals=["shark","cat","penguin","axolotl","rabbit","octopus","turtle"],suits=["sky","coral","mint","lavender","rose","plum","lime"];
 const friends=await Promise.all(names.map((name,i)=>act(host,"join",{name,identity:{animal:animals[i],suit:suits[i],accessory:["snorkel","bow","beanie","flower","headphones","crown","none"][i],pod:["rocket","bubble","teacup","classic"][i%4]}})));
 // Fit the actual game panel in the recording, not a separately rendered scene.
 await page.evaluate(()=>{document.querySelector("#game").scrollIntoView({block:"start"});document.querySelector("#game").style.marginTop="0"});
 await until(async()=> (await state(host)).players.length===8);
 await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("8"));
 await page.locator("#start").scrollIntoViewIfNeeded();await page.evaluate(()=>{window.scrollTo(0,0)});
 audioStart=Date.now();await until(async()=>page.evaluate(()=>window.beginDemoAudio()));
 await page.locator("#start").click();
 let key="",seen=[],heart=0;
 for(let i=0;i<650;i++){
  const s=await state(host);
  if(s.phase==="dive"){
   const k=s.match+":"+s.round+":"+s.turn;if(s.round!==1)throw Error("unexpected next dive");
   if(k!==key){key=k;const aboard=s.players.filter(p=>p.status==="aboard");seen.push(aboard.length);console.log("Preview checkpoint",s.depth,"aboard",aboard.length);
    // Host controls are clicked as a real player. Other participants send normal authenticated choices.
    await page.locator("#stay").click({timeout:3000});
    const stayFriends=s.turn===0?7:s.turn===1?3:s.turn===2?2:s.turn===3?1:0;
    await Promise.all(friends.map(async(q,idx)=>{if(aboard.some(p=>p.id===q.id))await act(q,"choice",{match:s.match,round:s.round,turn:s.turn,choice:idx<stayFriends?"stay":"escape",seq:1})}));
    if(s.turn>=2){const cheering=friends.at(-1);await act(cheering,"react",{code:s.turn===2?"cheer":s.turn===4?"heart":"panic"}).catch(()=>{})}
    await page.evaluate(()=>window.scrollTo(0,0));
   }
   if(Date.now()-heart>1200){heart=Date.now();await Promise.all(friends.map(q=>state(q)))}
  }else if(s.phase==="break"||s.phase==="finished"){
   assert.ok(s.last.imploded);assert.equal(s.last.depth,800);assert.equal(s.players.find(p=>p.id===host.id).earned,0);await page.waitForFunction(()=>document.querySelector("#ocean").classList.contains("boom"));await wait(2700);await page.screenshot({path:dir+"/implosion.png"});break
  }
  await wait(100);
 }
 assert.ok(seen.includes(4)&&seen.includes(3)&&seen.includes(2)&&seen.includes(1),"Final four to last aboard captured");
 const sound=await page.evaluate(()=>window.endDemoAudio());assert.ok(sound,"Audio captured");await writeFile(dir+"/sound.webm",Buffer.from(sound,"base64"));assert.deepEqual(errors,[]);
 await context.close();const raw=await video.path();
 // Keep one continuous real game recording. Sync the actual recorded WebAudio to the captured browser video.
 const duration=path=>Number(execFileSync("ffprobe",["-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",path],{encoding:"utf8"}).trim());
 const videoDuration=duration(raw),audioDuration=duration(dir+"/sound.webm");const offset=Math.max(0,videoDuration-audioDuration);
 console.log("End-aligned capture",JSON.stringify({videoDuration,audioDuration,offset,wallOffset:(audioStart-recStart)/1000}));
 execFileSync("ffmpeg",["-y","-ss",offset.toFixed(3),"-i",raw,"-i",dir+"/sound.webm","-map","0:v:0","-map","1:a:0","-c:v","libx264","-preset","fast","-crf","21","-pix_fmt","yuv420p","-af","loudnorm=I=-19:TP=-2:LRA=9,apad","-ar","48000","-c:a","aac","-b:a","128k","-movflags","+faststart","-shortest",dir+"/under-pressure-gameplay.mp4"],{stdio:"inherit"});
 const probe=execFileSync("ffprobe",["-v","error","-show_entries","stream=codec_type,codec_name:format=duration","-of","json",dir+"/under-pressure-gameplay.mp4"],{encoding:"utf8"});console.log(probe);assert.ok((await stat(dir+"/under-pressure-gameplay.mp4")).size>10000);
}finally{if(browser)await browser.close();server.kill()}
