export const SPECIALIST_ROLES=[
{id:"scout",name:"NOVA / SCOUT",title:"HORIZON SCANNER",prompt:s=>"RESEARCH INTAKE: "+(s.domain||"unknown domain")+". Frontier question: "+(s.question||s.title)+". Unknowns to map: "+(s.variables||[]).join(", ")+". Separate established context from unanswered questions; list what primary evidence is still needed.",fallback:"Map the unknown boundary."},
{id:"systems",name:"ATLAS / SYSTEMS",title:"SYSTEMS ARCHITECT",prompt:(s,prior)=>"SYSTEM MAP: inputs "+(s.variables||[]).join(", ")+". Proposed process: "+(s.experiment||"Define an observable output")+". NOVA handoff: "+(prior[0]?.text||"No scout context")+". Convert the frontier question into components, dependencies, feedback loops and measurable outputs.",fallback:"Map inputs, outputs and dependencies."},
{id:"skeptic",name:"ECHO / SKEPTIC",title:"COUNTER-HYPOTHESIS",prompt:(s,prior)=>"INDEPENDENT CHALLENGE: "+(s.caveat||"Evidence is not yet established")+". Review previous handoffs: "+prior.map(x=>x.name+": "+x.text).join(" | ")+". Identify unsupported assumptions, competing explanations and one observation that would falsify the leading explanation.",fallback:"Write a falsification test."},
{id:"builder",name:"FORGE / BUILDER",title:"PROTOTYPE DESIGNER",prompt:(s,prior)=>"EXPERIMENT DESIGN: "+(s.experiment||s.title)+". Inputs to measure: "+(s.variables||[]).join(", ")+". Council handoffs: "+prior.map(x=>x.name+": "+x.text).join(" | ")+". Propose a bounded test with a baseline, one changed factor, outcome metric, required evidence and explicit model limitations.",fallback:"Turn one variable into a controlled test."}
];
export function runSpecialistCouncil(signal,roles=SPECIALIST_ROLES){
 if(!signal||typeof signal!=="object"||!Array.isArray(roles)||roles.length===0)throw new TypeError("A signal and specialist role list are required");
 const outputs=[];
 for(const role of roles){
  if(!role||!role.id||!role.name||!role.title||typeof role.prompt!=="function")throw new TypeError("Every specialist needs an id, name, title and prompt function");
  const prior=outputs.map(item=>({name:item.name,text:item.text}));
  const text=role.prompt(signal,prior);
  if(typeof text!=="string"||!text.trim())throw new TypeError("Specialist output must be non-empty text");
  outputs.push({id:role.id,name:role.name,title:role.title,text});
 }
 return outputs;
}
