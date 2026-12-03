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
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=500)errors.push(r.status()+" "+r.url())});
  await page.goto(url);
  await page.locator("#practice").waitFor({state:"visible"});
  await page.screenshot({path:"visual-playtest/"+label+"-lobby.png",fullPage:true});
  await page.locator("#practice").click();
  await page.locator("#start").waitFor({state:"visible"});
  await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("8"));
  await page.locator("#start").click();
  await page.waitForFunction(()=>!document.querySelector("#stay").disabled&&document.querySelector("#round").textContent.includes("DIVE 1"));
  await page.waitForFunction(()=>{const c=document.querySelector("#scene");return c.width>300&&c.height>100&&c.getContext("2d").getImageData(30,30,1,1).data[3]>0});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,"No horizontal overflow");
  await page.screenshot({path:"visual-playtest/"+label+"-dive.png",fullPage:true});
  await page.locator("#escape").click();
  await page.waitForFunction(()=>document.querySelector("#total").textContent==="1 points",{},{timeout:12000});
  await page.screenshot({path:"visual-playtest/"+label+"-escaped.png",fullPage:true});
  await page.close();
 }
 assert.deepEqual(errors,[],"Browser runtime errors");
 console.log("Mobile and desktop lobby, animated canvas, decision, banked score and responsive layout verified.");
} finally {if(browser)await browser.close();server.kill();}
