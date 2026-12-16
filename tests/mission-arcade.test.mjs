import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAchievements, getAchievementStatus } from "../scripts/lib/mission-arcade.mjs";
import { SPECIALIST_ROLES } from "../scripts/lib/agent-council.mjs";
const report=outputs=>({signalId:"FS-20261216",outputs});
const complete=()=>SPECIALIST_ROLES.map(role=>({name:role.name,title:role.title,text:"A bounded role output."}));
const status=state=>getAchievementStatus({blueprints:[],evidence:[],events:[],missions:[],achievements:[],exportCount:0,...state}).find(item=>item.id==="first-scan").unlocked;
test("frontier scout achievement requires all four distinct registered specialist outputs",()=>{assert.equal(status({agentReports:[]}),false);assert.equal(status({agentReports:[report(complete().slice(0,1))]}),false);assert.equal(status({agentReports:[report([...complete().slice(0,3),{...complete()[0]}])]}),false);assert.equal(status({agentReports:[report([...complete().slice(0,3),{name:"UNREGISTERED",title:"Role",text:"Output"}])]}),false);assert.equal(status({agentReports:[report(complete())]}),true);});
test("incomplete imported council reports cannot award frontier scout XP",()=>{const partial={agentReports:[report(complete().slice(0,2))],blueprints:[],evidence:[],events:[],missions:[],achievements:[],exportCount:0};assert.equal(evaluateAchievements(partial).unlocked.some(item=>item.id==="first-scan"),false);const full={...partial,agentReports:[report(complete())]};assert.equal(evaluateAchievements(full).unlocked.some(item=>item.id==="first-scan"),true);});
