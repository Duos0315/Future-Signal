export const TASK_SCHEMA="https://future-signal.github.io/schemas/agent-task.v1.json";
export const RESULT_SCHEMA="https://future-signal.github.io/schemas/agent-result.v1.json";
const idPattern=/^[A-Za-z0-9][A-Za-z0-9._:-]{2,119}$/;
const safeText=(value,max=12000)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
const httpsUrl=value=>{if(typeof value!=="string")return false;try{return new URL(value).protocol==="https:"&&Boolean(new URL(value).hostname);}catch{return false;}};
export function createAgentTask({taskId,createdAt=new Date().toISOString(),fieldId,role="researcher",objective,context="",expectedOutput=["summary","findings","sources","limitations"],createdBy="FUTURE//SIGNAL browser client"}={}){
 const task={schema: TASK_SCHEMA,schemaVersion:"1.0.0",taskId,createdAt,createdBy,project:"FUTURE//SIGNAL",fieldId,role,objective,context,permissions:{network:"external-agent-policy",filesystem:"none",writeBack:"none",autonomousActions:false},evidencePolicy:{separateObservationFromInference:true,syntheticDataMustBeLabelled:true,unknownAllowed:true,claimsRequireSources:true},expectedOutput,status:"ready_for_external_agent"};
 if(!validateAgentTask(task))throw new TypeError("Agent task is invalid");
 return task;
}
export function validateAgentTask(task){
 return Boolean(task&&task.schema===TASK_SCHEMA&&task.schemaVersion==="1.0.0"&&idPattern.test(task.taskId||"")&&typeof task.createdAt==="string"&&!Number.isNaN(Date.parse(task.createdAt))&&safeText(task.createdBy,120)&&task.project==="FUTURE//SIGNAL"&&/^[a-z0-9-]+$/.test(task.fieldId||"")&&safeText(task.role,80)&&safeText(task.objective)&&typeof task.context==="string"&&task.context.length<=20000&&task.permissions?.network==="external-agent-policy"&&task.permissions?.filesystem==="none"&&task.permissions?.autonomousActions===false&&task.permissions?.writeBack==="none"&&task.evidencePolicy?.separateObservationFromInference===true&&task.evidencePolicy?.syntheticDataMustBeLabelled===true&&task.evidencePolicy?.unknownAllowed===true&&task.evidencePolicy?.claimsRequireSources===true&&Array.isArray(task.expectedOutput)&&task.expectedOutput.length>0&&task.expectedOutput.every(x=>typeof x==="string"&&x.length<=80)&&task.status==="ready_for_external_agent");
}
export function validateAgentResult(result,{taskId}={}){
 return Boolean(result&&result.schema===RESULT_SCHEMA&&result.schemaVersion==="1.0.0"&&idPattern.test(result.resultId||"")&&idPattern.test(result.taskId||"")&&(!taskId||result.taskId===taskId)&&typeof result.generatedAt==="string"&&!Number.isNaN(Date.parse(result.generatedAt))&&safeText(result.agent,120)&&["completed","partial","blocked"].includes(result.status)&&safeText(result.summary,12000)&&Array.isArray(result.findings)&&result.findings.length<=100&&result.findings.every(f=>f&&safeText(f.claim,4000)&&["observed","derived","inference","hypothesis","synthetic","unknown"].includes(f.claimType)&&Array.isArray(f.sourceUrls)&&f.sourceUrls.every(httpsUrl))&&Array.isArray(result.limitations)&&result.limitations.every(x=>safeText(x,2000))&&result.permissions?.externalActionsTaken===false);
}
