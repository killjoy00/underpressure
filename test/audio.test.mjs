import test from "node:test";
import assert from "node:assert/strict";
import {DiveAudio} from "../public/audio.js";
function subject(){const a=Object.create(DiveAudio.prototype);a.voices=new Map();a.reset();a.played=[];a.cue=k=>a.played.push(k);return a}
const state={match:1,round:1,turn:3,phase:"dive",depth:400,players:[{id:"me",status:"aboard"},{id:"a",status:"aboard"}]};
test("one outcome sound for a simultaneous launch, bonus and implosion",()=>{const a=subject();const s={...state,phase:"break",last:{depth:400,at:1,escaped:["me"],imploded:true,bonuses:[{id:"me",closeCall:2}]}};a.update(s,"me");a.update(s,"me");assert.deepEqual(a.played,["bonus"])});
test("final resolution produces one victory flourish, not stacked fanfares",()=>{const a=subject();a.update({...state,phase:"finished",last:{depth:400,at:1,escaped:[],imploded:true,bonuses:[]}},"me");assert.deepEqual(a.played,["win"])});
test("remote emotes do not add audio",()=>{const a=subject();a.update({...state,messages:[{id:1,player:"a",code:"dance"}]},"me");assert.deepEqual(a.played,[])});
