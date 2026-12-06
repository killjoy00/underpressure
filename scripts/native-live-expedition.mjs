// Actual packaged client, native Android HTTPS origin, real private live room.
// Local static-file interception only: no API response mocks, no simulated clocks.
import { chromium } from "playwright";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import assert from "node:assert/strict";
const pin=JSON.parse(await readFile("edge/live-release.json","utf8"));
const origin="https://localhost", endpoint=pin.origin, root=resolve("dist");
assert.equal(endpoint,"https://deep-trouble-multiplayer.killjoy00.workers.dev");
const config=await readFile("dist/runtime-config.js","utf8");
assert.equal(config,'export const nativeBuild=true;\nexport const onlineEndpoint='+JSON.stringify(endpoint)+';\n');
const health=await fetch(endpoint+"/health").then(r=>r.json());
assert.equal(health.revision,pin.source_sha);
assert.equal(health.ok,true);
const output="native-acceptance";
await mkdir(output,{recursive:true});
let browser;
const pages=[], sessions=[], errors=[], rounds=[];
const mime={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".svg":"image/svg+xml",".mp3":"audio/mpeg",".wav":"audio/wav",".woff2":"font/woff2"};
async function safeScreenshot(page,name){
 // Never archive the private room code, invite links or session tokens.
 await page.screenshot({path:output+"/"+name+".png",fullPage:true,mask:[page.locator("#room"),page.locator("#loungeRoomCode"),page.locator("#code")]});
}
async function newClient(label,viewport){
 const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
 await context.route("https://localhost/**",async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin){await route.abort();return}
  const name=decodeURIComponent(url.pathname==="/"?"/index.html":url.pathname);
  const file=resolve(root,"."+name);
  if(!file.startsWith(root+sep)){await route.fulfill({status:403,body:"Forbidden"});return}
  try{if(!(await stat(file)).isFile())throw Error("not file");await route.fulfill({status:200,path:file,contentType:mime[extname(file)]||"application/octet-stream"})}
  catch{await route.fulfill({status:404,body:"Not found"})}
 });
 const page=await context.newPage();pages.push(page);
 page.on("pageerror",()=>errors.push(label+": JavaScript exception"));
 page.on("requestfailed",r=>{if(r.url().startsWith(endpoint+"/api/")&&r.failure()?.errorText!=="net::ERR_ABORTED")errors.push(label+": live API request failed")});
 await page.goto(origin+"/");
 await page.locator("#create").waitFor({state:"visible"});
 assert.equal(await page.locator("#create").isEnabled(),true);
 assert.equal(await page.locator("#onlineNote").isVisible(),false);
 assert.equal(await page.locator("#offline").isVisible(),false);
 assert.match(await page.locator("#practice").innerText(),/offline with animal rivals/);
 await page.locator("#name").fill(label);
 return page
}
async function session(page){
 const s=await page.evaluate(()=>JSON.parse(localStorage.getItem("up-session")||"null"));
 assert.ok(s&&s.key&&s.code&&s.id);
 sessions.push(s);return s
}
async function waitRound(page,r,turn){
 await page.waitForFunction(({r,turn})=>{
  const q=id=>document.getElementById(id);
  const depth=parseInt(q("depth").textContent,10);
  return q("round").textContent==="DIVE "+r+"/6"&&!q("actions").hidden&&!q("escape").disabled&&depth>=(turn+1)*100&&depth<(turn+2)*100
 },{r,turn},{timeout:35000})
}
async function decide(page,choice){
 await page.locator("#"+choice).click({timeout:3500});
 await page.waitForFunction(()=>document.querySelector("#choiceFeedback").textContent.startsWith("Selected:"),{},{timeout:3500})
}
async function state(s){
 const r=await fetch(endpoint+"/api/rooms/"+s.code+"/state",{headers:{Authorization:"Bearer "+s.key},signal:AbortSignal.timeout(10000)});
 assert.equal(r.status,200);return r.json()
}
async function total(page,n){await page.waitForFunction(n=>document.querySelector("#total").textContent===n+" points",n,{timeout:12000})}
try{
 browser=await chromium.launch({headless:true});
 const host=await newClient("QA Captain",{width:390,height:844}), b=await newClient("QA Fin",{width:844,height:390}), c=await newClient("QA Pebble",{width:412,height:915});
 await safeScreenshot(host,"portrait-lobby");
 await safeScreenshot(b,"landscape-lobby");
 await host.locator("#create").click();await host.locator("#game").waitFor({state:"visible"});
 const a=await session(host);
 for(const page of [b,c]){await page.locator("#code").fill(a.code);await page.locator("#join").click();await page.locator("#game").waitFor({state:"visible"});const s=await session(page);assert.ok(s.code===a.code,"Joined different room")}
 assert.equal(new Set(sessions.map(s=>s.id)).size,3);
 await host.waitForFunction(()=>document.querySelectorAll("#loungeCrew .lounge-diver").length===3);
 await safeScreenshot(host,"private-crew");
 await host.locator("#start").click();
 await Promise.all(pages.map(p=>waitRound(p,1,0)));
 await Promise.all([decide(host,"stay"),decide(b,"escape"),decide(c,"escape")]);
 // No hazard on first crossing. Two escape; host becomes last aboard.
 await host.locator("#soloBadge").waitFor({state:"visible",timeout:12000});
 await b.locator("#partyOcean").waitFor({state:"visible",timeout:4000});
 await host.reload();
 await host.locator("#soloBadge").waitFor({state:"visible",timeout:4500});
 await waitRound(host,1,1);
 await decide(host,"escape");
 await safeScreenshot(b,"rescue-party");
 await Promise.all([total(host,4),total(b,1),total(c,1)]);
 let snap=await state(a);
 assert.equal(snap.players.find(p=>p.id===a.id).dives[0].soloLaunchBonus,1);
 rounds.push({round:1,host:4,crew:[1,1]});
 console.log("PASS live native-origin UI: room join, private decisions, spectator, reconnect and Solo Launch");
 for(let r=2;r<=6;r++){
  await Promise.all(pages.map(p=>waitRound(p,r,0)));
  // Early exit by all three: deterministic point award, no random hull outcome.
  await Promise.all(pages.map(p=>decide(p,"escape")));
  await Promise.all([total(host,r+3),total(b,r),total(c,r)]);
  rounds.push({round:r,host:r+3,crew:[r,r]})
 }
 await Promise.all(pages.map(p=>p.locator("#victoryStage").waitFor({state:"visible",timeout:12000})));
 snap=await state(a);
 assert.equal(snap.phase,"finished");assert.equal(snap.players.length,3);
 for(const s of sessions){const p=snap.players.find(q=>q.id===s.id);assert.equal(p.dives.length,6);assert.equal(p.total,s.id===a.id?9:6)}
 for(let i=0;i<pages.length;i++){
  const record=await pages[i].evaluate(()=>JSON.parse(localStorage.getItem("up-logbook-v2")));
  assert.equal(record.recent.length,1);assert.equal(record.recent[0].mode,"online");
  assert.equal(record.recent[0].total,i===0?9:6)
 }
 await safeScreenshot(host,"portrait-final");
 await safeScreenshot(b,"landscape-final");
 await host.reload();await host.locator("#victoryStage").waitFor({state:"visible",timeout:10000});
 assert.equal(await host.evaluate(()=>JSON.parse(localStorage.getItem("up-logbook-v2")).recent.length),1);
 await host.locator("#start").click();
 await host.waitForFunction(()=>document.querySelector("#round").textContent==="DIVE 1/6"&&document.querySelector("#total").textContent==="0 points",{},{timeout:10000});
 assert.equal((await state(a)).match,2);
 assert.deepEqual(errors,[]);
 const report={ok:true,scope:"actual packaged web client with Android native origin; Chromium, not native WebView",backend_sha:pin.source_sha,clients:3,rounds,reconnect:true,soloLaunch:true,logbookOnline:true,duplicateReceiptPrevented:true,rematch:true,publicQueueUsed:false};
 await writeFile(output+"/receipt.json",JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify(report))
}finally{
 // Bounded private test room, including partial setup and failure. Do not print tokens.
 await Promise.allSettled(sessions.map(s=>fetch(endpoint+"/api/rooms/"+s.code+"/leave",{method:"POST",headers:{Authorization:"Bearer "+s.key,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(5000)})));
 if(browser)await browser.close()
}
