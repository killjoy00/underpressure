// Actual local packaged app; no production rooms, no accelerated rules.
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
const port=3221,url="http://localhost:"+port;
const server=spawn(process.execPath,["server.mjs"],{env:{...process.env,PORT:String(port)},stdio:"inherit"});
let browser;const out="visual-playtest/usability",errors=[];
await mkdir(out,{recursive:true});
try{
 for(let i=0;i<60;i++){try{if((await fetch(url+"/health")).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true});
 for(const [name,width,height] of [["small-phone",320,568],["phone",390,844],["short-landscape",667,375],["landscape",844,390],["tablet",768,1024],["desktop",1280,900]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900,deviceScaleFactor:1,reducedMotion:"reduce"});
  page.on("pageerror",e=>errors.push(e.message));const loaded=page.waitForResponse(r=>r.url().endsWith("/usability.css"));await page.goto(url);assert.equal((await loaded).status(),200,"Usability stylesheet must actually load");assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--ui-tap").trim()),"48px");
  assert.equal(await page.locator("#motion").getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator("#motion").isDisabled(),true);
  await page.screenshot({path:out+"/"+name+"-home.png"});assert.equal(await page.evaluate(()=>["diveButton","crewButton","lockerButton","logButton","openProfile"].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1})),true,name+" home controls offscreen");await page.locator("#crewButton").click();await page.locator("#openJoin").click();
  await page.locator("#code").fill("12x");await page.locator("#join").click();assert.equal(await page.locator("#code").getAttribute("aria-invalid"),"true");assert.match(await page.locator("#joinError").innerText(),/six-digit/);await page.locator("[data-close=joinDialog]").click();await page.locator("[data-close=crewDialog]").click();await page.locator("#lockerButton").click();
  await page.locator("#wardrobeButton").click();await page.locator('button[data-tab="animal"]').focus();await page.keyboard.press("ArrowRight");assert.equal(await page.locator('button[data-tab="suit"]').getAttribute("aria-selected"),"true");
  assert.equal(await page.locator("#closeWardrobe").evaluate(b=>b.getBoundingClientRect().height>=48),true);
  await page.locator("#closeWardrobe").click();await page.locator("[data-close=lockerMenu]").click();await page.locator("#diveButton").click();await page.locator("#openPlayOptions").click();await page.locator("#botCount").selectOption("2");
  await page.locator("#offline").click();await page.locator("#start").click();
  await page.waitForFunction(()=>document.querySelector("#game").dataset.choosing==="true"&&!document.querySelector("#escape").disabled);
  await page.waitForFunction(()=>document.querySelector("#diveExterior").hasAttribute("data-pose"));
  const geometry=await page.evaluate(()=>{const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,escape:rect("escape"),stay:rect("stay"),scene:rect("ocean")}});
  assert.ok(geometry.scrollWidth<=width+1,name+" horizontal overflow");
  for(const id of ["escape","stay"]){const b=geometry[id];assert.ok(b.height>=48&&b.width>=48,name+" small decision");assert.ok(b.top>=0&&b.bottom<=height+1,name+" decision offscreen "+JSON.stringify(geometry))}
  assert.ok(geometry.scene.height>=140,name+" scene too short");assert.ok(await page.locator("#diveExterior").isVisible());assert.ok(await page.locator("#scene").isVisible());assert.equal(await page.locator("#diveExterior").getAttribute("data-pose"),"0.000");
  assert.ok(await page.locator("#fewBadge").isVisible());
  assert.ok(await page.evaluate(()=>document.querySelector("#fewBadge").getBoundingClientRect().bottom<=document.querySelector("#scene").getBoundingClientRect().top),name+" final crew badge overlaps the cabin");
  assert.ok(geometry.escape.left<geometry.stay.left,name+" action order");
  await page.screenshot({path:out+"/"+name+"-decision.png"});await page.locator("#scoreButton").click();assert.equal(await page.locator("#ocean").isVisible(),false);assert.equal(await page.locator("#auxScores").isVisible(),true);assert.equal(await page.evaluate(()=>document.getElementById("escape").getBoundingClientRect().bottom<=innerHeight),true,name+" scores block decisions");await page.locator("#scoreButton").click();
  await page.locator("#escape").click();await page.waitForFunction(()=>document.querySelector("#escape").getAttribute("aria-pressed")==="true");
  await page.waitForFunction(()=>/^[12] points$/.test(document.querySelector("#total").textContent),{},{timeout:12000});
  console.log("PASS "+name+" "+JSON.stringify(geometry));
  await page.close()
 }
 assert.deepEqual(errors,[]);
}finally{if(browser)await browser.close();server.kill()}
