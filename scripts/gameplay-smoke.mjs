// Real browser + HTTP match at production timing. No mocked game state or accelerated rules.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const port=3220,url="http://localhost:"+port;
const server=spawn(process.execPath,["server.mjs"],{env:{...process.env,PORT:String(port)},stdio:"inherit"});
let browser;const errors=[];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function request(path,data,session){const r=await fetch(url+path,{method:data===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(session?{Authorization:"Bearer "+session.key}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});const j=await r.json();return {ok:r.ok,data:j}}
const state=async session=>(await request("/api/rooms/"+session.code+"/state",undefined,session)).data;
const act=(session,action,data)=>request("/api/rooms/"+session.code+"/"+action,data,session);
async function until(fn,timeout=16000){const end=Date.now()+timeout;while(Date.now()<end){const value=await fn();if(value)return value;await sleep(150)}throw Error("Timed out waiting for actual game state")}
try{
 await until(async()=>{try{return (await fetch(url+"/health")).ok}catch{return false}});
 browser=await chromium.launch({headless:true});
 const host=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});host.on("pageerror",e=>errors.push(e.message));await host.goto(url);
 await host.locator("#openProfile").click();await host.locator("#name").fill("Captain");
 await host.locator("[data-close=profileDialog]").click();await host.locator("#lockerButton").click();await host.locator("#victoryButton").click();await host.getByRole("button",{name:/Last Aboard Locked/}).click();assert.equal(await host.locator("#equipVictory").isDisabled(),true);await host.locator("#closeVictory").click();
 await host.locator("#wardrobeButton").click();await host.locator("#wardrobeOptions button").filter({hasText:"Golden Otter"}).click();assert.equal(await host.locator("#applyLook").isDisabled(),true);await host.locator("#wardrobeOptions button").filter({hasText:"Octopus"}).click();assert.equal(await host.locator("#applyLook").isEnabled(),true);await host.locator('button[data-tab="suit"]').click();await host.locator("#wardrobeOptions button").filter({hasText:"Plum"}).click();await host.locator('button[data-tab="accessory"]').click();await host.locator("#wardrobeOptions button").filter({hasText:"Crown"}).click();await host.locator('button[data-tab="pod"]').click();await host.locator("#wardrobeOptions button").filter({hasText:"Teacup"}).click();await host.locator("#applyLook").click();await host.locator("[data-close=lockerMenu]").click();
 await host.locator("#crewButton").click();await host.locator("#create").click();await host.locator("#game").waitFor({state:"visible"});const a=await host.evaluate(()=>JSON.parse(localStorage.getItem("up-session")));
 const join=async name=>(await request("/api/rooms/"+a.code+"/join",{name})).data;
 const b=await join("Fin"),c=await join("Pebble");
 assert.ok(b.key&&c.key);await host.waitForFunction(()=>document.querySelectorAll("#loungeCrew .lounge-diver").length===3);assert.equal(await host.locator("#loungeCode").textContent(),a.code);assert.match(await host.locator("#loungeTitle").textContent(),/Waiting for players/);assert.match(await host.locator("#loungeCrew").textContent(),/Captain/);await host.locator("#chatButton").click();await host.locator('[data-code="wave"]').click();await host.locator("#chatButton").click();await until(async()=>{const s=await state(b);return s.messages.some(m=>m.code==="wave")});await sleep(1700);const rescued=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});rescued.on("pageerror",e=>errors.push(e.message));await rescued.addInitScript(session=>localStorage.setItem("up-session",JSON.stringify(session)),b);await rescued.goto(url);await host.waitForFunction(()=>document.querySelector("#count").textContent.includes("3"));
 assert.deepEqual((await state(a)).players.find(p=>p.id===a.id).appearance,{animal:"octopus",suit:"plum",accessory:"crown",pod:"teacup"});
 // Heartbeat the other real sessions; these clients deliberately let the timeout default to escape.
 const heartbeat=setInterval(()=>Promise.all([state(b),state(c)]).catch(()=>{}),1200);
 try {
 await host.locator("#start").click();await host.locator("#stay").waitFor({state:"visible"});assert.equal(await host.locator("#crewLounge").isVisible(),false);await host.locator("#cameraButton").click();await host.locator("#outsideView").waitFor({state:"visible"});assert.ok(await host.locator("#outsideScene").evaluate(c=>c.width>0&&c.height>0));await host.locator("#cameraButton").click();await host.locator("#stay").click();
 await until(async()=>{const s=await state(a);return s.ownChoice?.choice==="stay"&&s});
 await host.locator("#chatButton").click();await host.locator('[data-code="dance"]').click();await host.locator("#chatButton").click();
 const observed=await until(async()=>{const snap=await state(b);return snap.messages.some(m=>m.code==="dance")&&snap});assert.equal(observed.ownChoice,null);assert.ok(!("failure" in observed));assert.ok(observed.messages.some(m=>m.code==="dance"));
 const late=await join("Late");assert.equal((await state(late)).players.find(p=>p.id===late.id).status,"spectator");
 assert.equal((await act(late,"choice",{match:1,round:1,turn:0,choice:"stay",seq:1})).ok,false);
 await host.locator("#soloBadge").waitFor({state:"visible",timeout:12000});
 assert.match(await host.locator("#soloBadge").textContent(),/LAST ABOARD/);
 await rescued.locator("#rescueButton").waitFor({state:"visible",timeout:8000});await rescued.locator("#rescueLive").waitFor({state:"visible",timeout:4000});assert.match(await rescued.locator("#rescueLiveStatus").textContent(),/pts to bank/);assert.match(await rescued.locator("#rescueStandings").textContent(),/You: #/);await rescued.locator("#rescueButton").click();assert.equal(await rescued.locator("#game").getAttribute("data-view"),"cabin");await rescued.locator("#rescueButton").click();await rescued.locator("#partyOcean").waitFor({state:"visible",timeout:4000});assert.ok(await rescued.locator("#partyScene").evaluate(c=>c.width>0&&c.height>0));await rescued.locator("[data-party-code=heart]").click();
 await host.waitForFunction(()=>document.querySelector("#feed").textContent.includes("Heart"));
 assert.equal(await host.locator("#liveChatter").count(),0,"Spectator reactions must not cover the dive scene");
 // Reconnect the actual host while the sole survivor. The secret choice and chosen look remain valid.
 await host.reload();await host.locator("#soloBadge").waitFor({state:"visible",timeout:4000});
 await host.locator("#escape").click();await host.waitForFunction(()=>document.querySelector("#total").textContent==="4 points",{},{timeout:12000});
 assert.match(await host.locator("#diveScoreNote").textContent(),/Solo Launch/);assert.equal(await host.locator("#receiptTitle").textContent(),"Solo launch");assert.equal(await host.locator("#diveScore").textContent(),"+4 pts");assert.match(await host.locator("#receiptBonuses").textContent(),/200 m/);assert.match(await host.locator("#checkpointNews").textContent(),/escaped at 200 m/);console.log("PASS: real private room, identity, private choice, rescue pod party, spectator emote, solo spotlight, reload, solo escape bonus");
 for(let round=2;round<=6;round++){
  await host.waitForFunction(r=>document.querySelector("#round").textContent==="DIVE "+r+"/6"&&!document.querySelector("#escape").disabled,round,{timeout:30000});
  await host.locator("#escape").click();await host.waitForFunction(n=>document.querySelector("#total").textContent===n+" points",round+3,{timeout:12000});
 }
 await host.locator("#victoryStage").waitFor({state:"visible",timeout:10000});
 assert.match(await host.locator("#victoryWinner").textContent(),/You/);
 const final=await state(a);assert.equal(final.phase,"finished");assert.equal(final.players.find(p=>p.id===a.id).total,9);assert.equal(final.players.find(p=>p.id===a.id).dives.length,6);assert.equal(final.players.find(p=>p.id===b.id).total,6);
 const log=await host.evaluate(()=>JSON.parse(localStorage.getItem("up-logbook-v2")));assert.equal(log.recent.length,1);assert.equal(log.recent[0].total,9);assert.equal(log.stats.all.matches,1);assert.equal(log.stats.all.best,9);assert.equal(log.receipts.length,1);
 await host.locator("#resultVictory").click();await host.getByRole("button",{name:/Last Aboard Unlocked/}).click();assert.equal(await host.locator("#equipVictory").isEnabled(),true);await host.locator("#equipVictory").click();await host.locator("#closeVictory").click();
 const v=await host.evaluate(()=>JSON.parse(localStorage.getItem("up-victories")));assert.equal(v.selected,"spotlight");assert.ok(v.unlocked.includes("salute")&&v.unlocked.includes("bubble"));
 await host.locator("#start").click();await host.waitForFunction(()=>document.querySelector("#round").textContent==="DIVE 1/6"&&document.querySelector("#total").textContent==="0 points",{},{timeout:8000});assert.equal((await state(a)).match,2);
 console.log("PASS: six real dives, scores, winner animation, earned unlocks, logbook, rematch");
 }finally{clearInterval(heartbeat)}
 // Guided training is an isolated engine session and cannot award career progress.
 const learner=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});learner.on("pageerror",e=>errors.push(e.message));await learner.goto(url);await learner.locator("#diveButton").click();await learner.locator("#tutorial").click();await learner.locator("#tutorialGuide").waitFor({state:"visible"});await learner.locator("#start").click();for(const [step,choice] of [[1,"stay"],[2,"stay"],[3,"escape"]]){await learner.waitForFunction(n=>document.querySelector("#tutorialStep").textContent==="STEP "+n+" OF 3",step,{timeout:12000});await learner.locator("#"+choice).click()}await learner.locator("#tutorialFinish").waitFor({state:"visible",timeout:12000});assert.equal(await learner.locator("#diveScore").textContent(),"+9 pts");const trainingLog=await learner.evaluate(()=>JSON.parse(localStorage.getItem("up-logbook-v2")));assert.equal(trainingLog.stats.all.matches,0);assert.equal(trainingLog.recent.length,0);assert.equal(trainingLog.receipts.length,0);await learner.locator("#tutorialDone").click();await learner.locator("#diveButton").click();await learner.locator("#tutorial").waitFor({state:"visible"});assert.match(await learner.locator("#tutorialButtonTitle").textContent(),/Replay/);await learner.close();console.log("PASS: guided first dive, actual choices and bonuses, no career progression");
 // Actual public matchmaking and offline browser entry.
 const queue=async name=>(await request("/api/queue",{name,capacity:12})).data;
 const [q1,q2,q3]=await Promise.all([queue("Queue1"),queue("Queue2"),queue("Queue3")]);assert.equal(q1.code,q2.code);assert.equal(q1.code,q3.code);await until(async()=>{const s=await state(q1);return s.phase==="dive"&&s});console.log("PASS: public queue automatically starts with three players");
 const offline=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});offline.on("pageerror",e=>errors.push(e.message));await offline.goto(url);await offline.locator("#diveButton").click();await offline.locator("#openPlayOptions").click();await offline.locator("#botCount").selectOption("2");await offline.locator("#offline").click();await offline.locator("#start").click();await offline.locator("#escape").waitFor({state:"visible"});await offline.locator("#escape").click();await offline.waitForFunction(()=>/^[12] points$/.test(document.querySelector("#total").textContent),{},{timeout:12000});await offline.locator("#gameMenuButton").click();await offline.locator("#leave").click();await offline.locator("#lobby").waitFor({state:"visible"});console.log("PASS: offline play, configurable bots, escape, return to menu");
 assert.deepEqual(errors,[],"Browser runtime errors");
}finally{if(browser)await browser.close();server.kill()}
