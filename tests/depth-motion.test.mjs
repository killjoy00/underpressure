import test from "node:test";import assert from "node:assert/strict";import {diveMotion} from "../public/scene.js";
test("descent is continuous across checkpoints and grows with depth",()=>{let previous=-1;for(let d=100;d<=800;d++){const m=diveMotion(d,.15,true,false);assert.ok(m.travel>previous);assert.ok(m.tilt>0&&m.drop>0);previous=m.travel}assert.equal(diveMotion(200,1).travel,diveMotion(200,0).travel);assert.ok(diveMotion(750).dark>diveMotion(200).dark)});
test("reduced motion removes pose and kick without concealing depth",()=>{const m=diveMotion(350,.15,true,true);assert.equal(m.tilt,0);assert.equal(m.drop,0);assert.equal(m.pulse,0);assert.equal(m.travel,diveMotion(300).travel);assert.equal(diveMotion(375,0,true,true).travel,m.travel);assert.ok(m.dark>0)});

import {checkpointBeat,checkpointCaption,visiblePods} from "../public/scene.js";
test("public checkpoint beats, including simultaneous escape and collapse",()=>{
 assert.equal(checkpointBeat("dive",.1,10,0,false),"approach");
 assert.equal(checkpointBeat("dive",.25,10,0,false),"decision");
 assert.equal(checkpointBeat("dive",.1,.1,3,false),"release");
 assert.equal(checkpointBeat("break",1,.2,3,true),"release");
 assert.equal(checkpointBeat("break",1,.45,3,true),"collapse");
 assert.equal(checkpointBeat("break",1,3,3,false),"complete");
 assert.equal(checkpointCaption("release",1),"1 pod released");
 assert.equal(checkpointCaption("release",100),"100 pods released");
});
test("representative Mega pod budget retains own pod and does not mutate results",()=>{
 const ids=Array.from({length:100},(_,i)=>String(i+1).padStart(3,"0"));
 const shown=visiblePods(ids,"100");assert.equal(shown.length,12);assert.equal(shown[0],"100");assert.equal(ids.length,100);
 assert.deepEqual(visiblePods(["a","b"],"b"),["b","a"]);
});
