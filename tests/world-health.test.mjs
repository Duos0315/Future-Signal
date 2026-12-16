import test from "node:test";
import assert from "node:assert/strict";
import { getWorldHealth, isValidDailySignal } from "../scripts/lib/world-health.mjs";
import { SPECIALIST_ROLES } from "../scripts/lib/agent-council.mjs";

const signal = { id:"FS-20261215", date:"2026-12-15", domain:"SYSTEMS", family:"network",
  title:"Test", hook:"A test prompt", experiment:"Test experiment", variables:["a","b","c"],
  question:"Test question", caveat:"Synthetic only", status:"hypothesis-prompt",
  lenses:[{role:"Mapper",task:"Map"},{role:"Skeptic",task:"Challenge"},{role:"Builder",task:"Test"}],
  world:{version:1,cycle:"2026-12-15",biome:"ORBITAL FRONTIER",anomaly:"Test anomaly",
    modifier:{parameter:"pressure",delta:5,label:"Test anomaly",description:"Test modifier"}} };
const empty = { agentReports:[], missions:[], blueprints:[], events:[], evidence:[] };

test("valid daily signal passes the same structural contract as the generator", () => {
  assert.equal(isValidDailySignal(signal), true);
  const result = getWorldHealth({signal,state:empty});
  assert.equal(result.items[0].state,"READY");
  assert.match(result.summary,/5\/6 components available/);
});

test("malformed dates, IDs, variables, lenses and world metadata are unavailable", () => {
  const invalid = [
    {...signal,date:"2026-02-30",id:"FS-20260230"},
    {...signal,id:"FS-WRONG"},
    {...signal,variables:["only one"]},
    {...signal,lenses:[{role:"Mapper",task:"Map"}]},
    {...signal,world:{...signal.world,cycle:"2026-12-14"}},
    {...signal,world:{...signal.world,modifier:{...signal.world.modifier,delta:99}}},
    {...signal,family:"unknown"}
  ];
  for (const candidate of invalid) {
    assert.equal(isValidDailySignal(candidate),false);
    assert.equal(getWorldHealth({signal:candidate,state:empty}).items[0].state,"UNAVAILABLE");
  }
});

test("completed actions require a complete four-role council report and matching signal", () => {
  const complete = SPECIALIST_ROLES.map(role=>({name:role.name,title:role.title,text:"Output"}));
  const state = { ...empty, agentReports:[{signalId:signal.id,outputs:complete}], missions:["scan"],
    blueprints:[{tests:2}], events:[{text:"Simulation result recorded"}],
    evidence:[{verification:"unverified"}] };
  const result = getWorldHealth({signal,state});
  assert.equal(result.items.find(x=>x.id==="agent-council").state,"COMPLETED");
  assert.equal(result.items.find(x=>x.id==="mission-board").state,"IN PROGRESS");
  assert.equal(result.items.find(x=>x.id==="blueprint-engine").state,"COMPLETED");
  assert.equal(result.items.find(x=>x.id==="simulation-engine").state,"COMPLETED");
  assert.equal(result.items.find(x=>x.id==="evidence-ledger").state,"UNVERIFIED");
  assert.equal(getWorldHealth({signal:{...signal,id:"FS-OTHER"},state}).items.find(x=>x.id==="agent-council").state,"READY");
  assert.equal(getWorldHealth({signal,state:{...state,agentReports:[{signalId:signal.id,outputs:complete.slice(0,2)}]}}).items.find(x=>x.id==="agent-council").state,"READY");
  const duplicateRole = [...complete.slice(0,3), {...complete[0]}];
  assert.equal(getWorldHealth({signal,state:{...state,agentReports:[{signalId:signal.id,outputs:duplicateRole}]}}).items.find(x=>x.id==="agent-council").state,"READY");
  const unknownRole = [...complete.slice(0,3), {name:"UNREGISTERED / ROLE",title:"Role",text:"Output"}];
  assert.equal(getWorldHealth({signal,state:{...state,agentReports:[{signalId:signal.id,outputs:unknownRole}]}}).items.find(x=>x.id==="agent-council").state,"READY");
});

test("empty evidence is not misreported as verified or completed", () => {
  const result = getWorldHealth({signal,state:empty});
  assert.equal(result.items.find(x=>x.id==="evidence-ledger").state,"EMPTY");
});
