import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const port=3219,url="http://localhost:"+port;
const server=spawn(process.execPath,["server.mjs"],{env:{...process.env,PORT:String(port)},stdio:"inherit"});
const errors=[];
let browser;
try {
 for(let i=0;i<50;i++){try{if((await fetch(url+"/health")).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 await mkdir("visual-playtest",{recursive:true});
 browser=await chromium.launch({headless:true});
 for(const [label,viewport] of [["mobile",{width:390,height:844}],["desktop",{width:1280,height:900}]]){
  const page=await browser.newPage({viewport,deviceScaleFactor:1,isMobile:label==="mobile",hasTouch:label==="mobile"});
  page.on("pageerror",e=>{errors.push(e.message);console.error("Browser error:",e.message)});
  page.on("response",r=>{if(r.status()>=500)errors.push(r.status()+" "+r.url())});
  const moduleResponse=await page.request.get(url+"/rescue-view.js");assert.equal(moduleResponse.status(),200,"Rescue presentation module must be served");assert.match(moduleResponse.headers()["content-type"],/javascript/);
  await page.goto(url);
  await page.locator("#diveButton").waitFor({state:"visible"});
  await page.waitForFunction(()=>{const c=document.querySelector("#lobbyScene");return c.width>0&&c.getContext("2d").getImageData(20,20,1,1).data[3]>0});
  await page.screenshot({path:"visual-playtest/"+label+"-lobby.png",fullPage:true});
  await page.locator("#diveButton").click();await page.locator("#practice").click();
  await page.locator("#start").waitFor({state:"visible"});
  await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("8"));
  await page.locator("#start").click();
  await page.waitForFunction(()=>!document.querySelector("#stay").disabled&&document.querySelector("#round").textContent.includes("DIVE 1"));
  await page.waitForFunction(()=>{const c=document.querySelector("#scene");return c.width>300&&c.height>100&&c.dataset.renderedCrewCount==="8"&&c.getContext("2d").getImageData(30,30,1,1).data[3]>0});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,"No horizontal overflow");
  assert.equal(await page.evaluate(()=>document.querySelector("#escape").getBoundingClientRect().bottom<=innerHeight),true,"Escape button must be visible without scrolling");
  await page.waitForFunction(()=>Number(document.querySelector("#diveExterior").dataset.travel)>0);const travel=Number(await page.locator("#diveExterior").getAttribute("data-travel"));await page.waitForFunction(d=>Number(document.querySelector("#diveExterior").dataset.travel)>d+10,travel);assert.ok(await page.locator("#diveExterior").isVisible());
  await page.screenshot({path:"visual-playtest/"+label+"-dive.png",fullPage:true});
  await page.locator("#escape").click();
  await page.waitForFunction(()=>/^[12] points$/.test(document.querySelector("#total").textContent),{},{timeout:12000});
  await page.locator("#diveSummary").waitFor({state:"visible"});
  assert.equal(await page.locator("#liveChatter").count(),0,"Chat must not cover the cabin or exterior");
  assert.equal(await page.locator("#diveSummary").evaluate(el=>getComputedStyle(el).opacity),"1","Cash-out receipt must be readable immediately");
  assert.equal(await page.locator("#diveSummary").evaluate(el=>getComputedStyle(el).animationName),"none");
  await page.screenshot({path:"visual-playtest/"+label+"-escaped.png",fullPage:true});
  assert.equal(await page.locator("#diveSummary").isVisible(),true);
  await page.close();
 }
 // Capture deterministic deep/solo/failure compositions through public snapshot fixtures,
 // in a separate browser page; the production server still owns all actual scores.
 const fixture=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 fixture.on("pageerror",e=>errors.push(e.message));
 await fixture.addInitScript(()=>localStorage.setItem("up-session",JSON.stringify({code:"123456",key:"fixture",id:"you"})));
 let fixturePhase="dive",fixtureDepth=600;const start=Date.now();
 await fixture.route("**/api/rooms/123456/state",route=>{const now=Date.now(),failed=fixturePhase==="break";return route.fulfill({json:{serverNow:now,capacity:12,host:"you",phase:fixturePhase,match:1,round:4,rounds:6,turn:fixtureDepth/100-1,depth:fixtureDepth,points:fixtureDepth===600?21:28,nextPoints:fixtureDepth===600?28:36,started:now-2500,deadline:now+4000,revision:fixtureDepth+(failed?1:0),last:failed?{depth:700,at:start+1000,escaped:[],lost:["you"],imploded:true}:{depth:500,at:start,escaped:["p1","p2"],lost:[],imploded:false},players:[{id:"you",name:"Captain",total:19,earned:0,status:failed?"lost":"aboard"},{id:"p1",name:"Fin",total:32,earned:15,status:"escaped"},{id:"p2",name:"Bubble",total:25,earned:15,status:"escaped"}],messages:[{id:"fixture-chatter",player:"p1",code:"chicken",at:now}],ownChoice:null}})});
 await fixture.goto(url);
 await fixture.locator("#soloBadge").waitFor({state:"visible"});
 assert.equal(await fixture.locator("#eventBanner").isVisible(),false,"No banner collision during solo ride");
 assert.equal(await fixture.locator("#liveChatter").count(),0);
 await fixture.locator("#chatButton").click();
 await fixture.locator("#feed").waitFor({state:"visible"});
 assert.match(await fixture.locator("#feed").innerText(),/Fin\s*Chicken!/);
 await fixture.locator("#chatButton").click();
 await fixture.locator("#ocean").waitFor({state:"visible"});
 await fixture.waitForFunction(()=>{const c=document.querySelector("#scene");return c.getContext("2d").getImageData(30,30,1,1).data[3]>0});
 assert.ok(Number(await fixture.locator("#diveExterior").getAttribute("data-darkness"))>.75);await fixture.screenshot({path:"visual-playtest/mobile-crush-zone-solo.png",fullPage:true});
 fixtureDepth=700;fixturePhase="break";
 await fixture.waitForFunction(()=>document.querySelector("#status").textContent==="Hull collapsed");
 await fixture.screenshot({path:"visual-playtest/mobile-implosion.png",fullPage:true});
 await fixture.close();
 for(const count of [12,32,100]){const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});page.on("pageerror",e=>errors.push(e.message));await page.addInitScript(()=>localStorage.setItem("up-session",JSON.stringify({code:"123456",key:"fixture",id:"p0"})));await page.route("**/api/rooms/123456/state",route=>{const now=Date.now();return route.fulfill({json:{serverNow:now,capacity:100,host:"p0",phase:"dive",match:1,round:1,rounds:6,turn:1,depth:200,points:3,nextPoints:6,started:now-1500,deadline:now+5000,revision:1,last:null,players:Array.from({length:count},(_,i)=>({id:"p"+i,name:"Diver "+i,total:0,earned:0,status:"aboard"})),ownChoice:null}})});await page.goto(url);await page.waitForFunction(n=>document.querySelector("#scene").dataset.renderedCrewCount===String(n),count);assert.equal(await page.locator("#crew .crew").count(),count);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.equal(await page.evaluate(()=>document.querySelector("#escape").getBoundingClientRect().bottom<=innerHeight),true);await page.screenshot({path:"visual-playtest/mobile-"+count+"-crew.png",fullPage:true});await page.close();}
 assert.deepEqual(errors,[],"Browser runtime errors");
 console.log("Mobile and desktop lobby, animated canvas, decision, banked score and responsive layout verified.");
} finally {if(browser)await browser.close();server.kill();}
