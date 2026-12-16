import { SPECIALIST_ROLES } from "./agent-council.mjs";

const hasCompleteCouncilReport = state => Array.isArray(state?.agentReports) &&
  state.agentReports.some(report => {
    if (!report || typeof report.signalId !== "string" || !report.signalId.trim() ||
        !Array.isArray(report.outputs) || report.outputs.length !== SPECIALIST_ROLES.length) return false;
    const names = report.outputs.map(output => output?.name);
    return new Set(names).size === SPECIALIST_ROLES.length &&
      SPECIALIST_ROLES.every(role => report.outputs.some(output =>
        output?.name === role.name &&
        typeof output.title === "string" && output.title.trim() &&
        typeof output.text === "string" && output.text.trim()
      ));
  });

const definitions=[
 {id:"first-scan",name:"Frontier Scout",description:"Run the specialist council at least once.",requirement:"Complete a frontier scan",reward:15,done:hasCompleteCouncilReport},
 {id:"blueprint-maker",name:"Blueprint Maker",description:"Create your first system blueprint.",requirement:"Create one blueprint",reward:15,done:s=>s.blueprints.length>=1},
 {id:"modular-architect",name:"Modular Architect",description:"Expand a blueprint to at least four modules.",requirement:"Build four modules in one blueprint",reward:25,done:s=>s.blueprints.some(b=>b.components.length>=4)},
 {id:"system-integrator",name:"System Integrator",description:"Connect the first and latest modules with a cross-link.",requirement:"Add a cross-link to a blueprint",reward:25,done:s=>s.blueprints.some(b=>b.connections.some(link=>link.relation==="cross-link"))},
 {id:"stress-tester",name:"Stress Tester",description:"Run a blueprint stress test.",requirement:"Complete one blueprint test",reward:20,done:s=>s.blueprints.some(b=>b.tests>=1)},
 {id:"iterative-researcher",name:"Iterative Researcher",description:"Repeat a blueprint test to compare design iterations.",requirement:"Complete three blueprint tests on one blueprint",reward:35,done:s=>s.blueprints.some(b=>b.tests>=3)},
 {id:"evidence-curator",name:"Evidence Curator",description:"Attach a human-supplied source to a signal.",requirement:"Attach one source reference",reward:20,done:s=>s.evidence.length>=1},
 {id:"critical-skeptic",name:"Critical Skeptic",description:"Attach a source that challenges a hypothesis.",requirement:"Attach a challenging source",reward:30,done:s=>s.evidence.some(item=>item.relation==="challenges")},
 {id:"archive-keeper",name:"Archive Keeper",description:"Build a persistent local history of research actions.",requirement:"Record ten activity entries",reward:25,done:s=>s.events.filter(event=>!String(event?.text||"").startsWith("Achievement unlocked:")).length>=10},
 {id:"cycle-complete",name:"Cycle Complete",description:"Complete all three daily directives in one world cycle.",requirement:"Clear all three daily missions",reward:40,done:s=>["scan","prototype","discover"].every(id=>s.missions.includes(id))},
 {id:"world-backup",name:"World Keeper",description:"Export a backup of your local universe.",requirement:"Export your world record",reward:15,done:s=>s.exportCount>=1}
];
export const ARCADE_ACHIEVEMENTS=definitions.map(({id,name,description,requirement,reward})=>({id,name,description,requirement,reward}));
export function getAchievementStatus(state){
 const unlocked=new Set(Array.isArray(state?.achievements)?state.achievements:[]);
 return definitions.map(({done,...achievement})=>({...achievement,unlocked:unlocked.has(achievement.id)||Boolean(done(state||{}))}));
}
export function evaluateAchievements(state){
 const existing=new Set(Array.isArray(state?.achievements)?state.achievements:[]);
 const unlocked=definitions.filter(item=>!existing.has(item.id)&&item.done(state||{})).map(({id,name,reward})=>({id,name,reward}));
 return {unlocked,xpAwarded:unlocked.reduce((sum,item)=>sum+item.reward,0)};
}
