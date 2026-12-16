import test from "node:test";
import assert from "node:assert/strict";
import { getWorldHealth } from "../scripts/lib/world-health.mjs";

const signal = { id:"FS-20261215", date:"2026-12-15", title:"Test", experiment:"Test experiment",
  question:"Test question", status:"hypothesis-prompt", world:{cycle:"2026-12-15"} };
const empty = { agentReports:[], missions:[], blueprints:[], events:[], evidence:[] };

test("fresh world reports components as ready or empty, never falsely active", () => {
  const result = getWorldHealth({signal,state:empty});
  assert.equal(result.items.length,6);
  assert.equal(result.items.find(x=>x.id==="daily-signal").state,"READY");
  assert.equal(result.items.find(x=>x.id==="agent-council").state,"READY");
  assert.equal(result.items.find(x=>x.id==="evidence-ledger").state,"EMPTY");
  assert.match(result.summary,/5\/6 components available/);
});

test("completed actions are reported only when matching local records exist", () => {
  const state = { ...empty, agentReports:[{signalId:signal.id}], missions:["scan"],
    blueprints:[{tests:2}], events:[{text:"Simulation result recorded"}],
    evidence:[{verification:"unverified"}] };
  const result = getWorldHealth({signal,state});
  assert.equal(result.items.find(x=>x.id==="agent-council").state,"COMPLETED");
  assert.equal(result.items.find(x=>x.id==="mission-board").state,"IN PROGRESS");
  assert.equal(result.items.find(x=>x.id==="blueprint-engine").state,"COMPLETED");
  assert.equal(result.items.find(x=>x.id==="simulation-engine").state,"COMPLETED");
  assert.equal(result.items.find(x=>x.id==="evidence-ledger").state,"UNVERIFIED");
});

test("invalid daily signal is not labelled ready", () => {
  const result = getWorldHealth({signal:{...signal,world:{cycle:"2026-12-14"}},state:empty});
  assert.equal(result.items[0].state,"UNAVAILABLE");
});
