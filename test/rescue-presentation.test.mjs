import test from "node:test";
import assert from "node:assert/strict";
import {rescueView,enteredRescue} from "../public/rescue-view.js";
const player=(id,total,status="aboard")=>({id,name:id,total,status});
const snapshot=(players,extra={})=>({match:1,round:1,phase:"dive",points:6,players,...extra});
test("rescue follows only aboard crew, bounds mega previews and uses competition ranks",()=>{
 const s=snapshot([player("me",12,"escaped"),player("tie",12),player("leader",20),...Array.from({length:95},(_,i)=>player("bot"+i,0)),player("late",100,"spectator")],{ownChoice:{choice:"stay"},fragility:.7});
 const auto=rescueView(s,"me");
 assert.equal(auto.rank,2);assert.equal(auto.leaderTotal,20);assert.equal(auto.points,6);assert.equal(auto.previewIds.length,4);assert.ok(auto.previewIds.includes("leader"));
 const manual=rescueView(s,"me","tie");assert.deepEqual(manual.previewIds,["tie"]);assert.equal(manual.focusId,"tie");assert.equal(rescueView(s,"me","late").focusId,"");assert.equal(rescueView(s,"me","me").focusId,"");
 assert.equal("ownChoice" in auto,false);assert.equal("fragility" in auto,false);
});
test("automatic rescue opens once per escape, including rejoin, and never for a spectator or new dive",()=>{
 const a=snapshot([player("me",0),player("other",0)]);
 const b=snapshot([player("me",3,"escaped"),player("other",0)]);
 assert.equal(enteredRescue(a,b,"me"),true);assert.equal(enteredRescue(null,b,"me"),true);assert.equal(enteredRescue(b,b,"me"),false);
 assert.equal(enteredRescue(b,snapshot([player("me",3),player("other",0)],{round:2}),"me"),false);
 assert.equal(enteredRescue(null,snapshot([player("me",0,"spectator")]),"me"),false);
 assert.equal(rescueView({...b,phase:"break"},"me","other").watching,false);
 assert.deepEqual(rescueView(b,"me").previewIds,["other"]);
});
