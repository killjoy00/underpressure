import test from "node:test";import assert from "node:assert/strict";import {RoomState} from "../edge/room.mjs";
const key=i=>i.toString(16).padStart(64,"0"),code="123456",base=100000;
test("persistent room recovery, token isolation, exact choices and six-dive state",()=>{
 let r=new RoomState();assert.equal(r.create(code,key(1),{capacity:12,name:"A"},base).status,201);
 assert.equal(r.request(code,"join",key(2),{name:"B"},base).status,201);assert.equal(r.request(code,"join",key(3),{name:"C"},base).status,201);
 assert.equal(r.create(code,key(9),{capacity:12},base).status,409);
 assert.equal(r.request(code,"start",key(2),{},base).status,400);
 const started=r.request(code,"start",key(1),{},base);assert.equal(started.status,200);
 const choice={match:started.body.match,round:started.body.round,turn:started.body.turn,choice:"stay",seq:1};
 assert.equal(r.request(code,"choice",key(1),choice,base+1).status,200);
 assert.equal(r.request(code,"state",key(2),{},base+2).body.ownChoice,null);
 let persisted;r.persist(base+2,data=>persisted=JSON.stringify(data));r=new RoomState(JSON.parse(persisted));
 const a=r.request(code,"state",key(1),{},base+3).body,b=r.request(code,"state",key(2),{},base+3).body;
 assert.equal(a.ownChoice.choice,"stay");assert.equal(b.ownChoice,null);assert.equal(a.fragility,undefined);assert.equal(a.choices,undefined);
 assert.equal(r.request(code,"state",key(1),{since:a.revision},base+4).body.unchanged,true);
 assert.equal(r.request(code,"state",key(9),{},base+4).status,401);
 const next=r.nextAlarm(base+4);assert.equal(next,base+6500);r.advance(next);assert.equal(r.game.turn,1);assert.equal(r.game.choices.size,0);
 // Real serialization rehydration retains the exact deadline after a process restart.
 const deadline=r.game.deadline;r.persist(next,data=>persisted=JSON.stringify(data));r=new RoomState(JSON.parse(persisted));assert.equal(r.game.deadline,deadline);
 r.advance(base+31*60000);assert.equal(r.game,null);
});
test("public queue admits only lobby humans and starts automatically",()=>{
 const r=new RoomState();r.create(code,key(1),{capacity:12,publicRoom:true,bots:7},base);r.request(code,"queueJoin",key(2),{},base);r.request(code,"queueJoin",key(3),{},base);r.advance(base+1);r.advance(base+8002);assert.equal(r.game.phase,"dive");assert.equal(r.game.players.size,3);assert.equal(r.request(code,"queueJoin",key(4),{},base+8003).status,409)
});
test("100 distinct players, authenticated state, persistence and no private leakage",()=>{
 const r=new RoomState();r.create(code,key(1),{capacity:100},base);
 for(let i=2;i<=100;i++)assert.equal(r.request(code,"join",key(i),{},base).status,201);
 assert.equal(r.request(code,"join",key(101),{},base).status,409);
 const g=r.request(code,"start",key(1),{},base).body;
 for(let i=1;i<=100;i++){assert.equal(r.request(code,"choice",key(i),{match:g.match,round:g.round,turn:g.turn,choice:i%2?"stay":"escape",seq:1},base+1).status,200)}
 const recovered=new RoomState(JSON.parse(JSON.stringify(r.serialize())));
 for(let i=1;i<=100;i++){const s=recovered.request(code,"state",key(i),{},base+3).body;assert.equal(s.ownChoice.choice,i%2?"stay":"escape");assert.equal(s.players.length,100);assert.ok(s.players.every(p=>!Object.hasOwn(p,"choice")))}
 recovered.advance(base+6500);assert.equal([...recovered.game.players.values()].filter(p=>p.status==="escaped").length,50)
});
