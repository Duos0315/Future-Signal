export const TASK_SCHEMA="https://future-signal.github.io/schemas/agent-task.v1.json";
export const RESULT_SCHEMA="https://future-signal.github.io/schemas/agent-result.v1.json";
const idPattern=/^[A-Za-z0-9][A-Za-z0-9._:-]{2,119}$/;
const safeText=(value,max=12000)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
const validCalendarDateTime=value=>{
 if(typeof value!=="string")return false;
 const match=/^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.\\d{1,3})?(Z|[+-]\\d{2}:\\d{2})$/.exec(value);
 if(!match)return false;
 const [,yearText,monthText,dayText,hourText,minuteText,secondText,zone]=match;
 const year=Number(yearText),month=Number(monthText),day=Number(dayText),hour=Number(hourText),minute=Number(minuteText),second=Number(secondText);
 const leap=year%4===0&&(year%100!==0||year%400===0);
 const monthDays=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
 if(month<1||month>12||day<1||day>monthDays[month-1]||hour>23||minute>59||second>59)return false;
 if(zone!=="Z"){const offsetHour=Number(zone.slice(1,3)),offsetMinute=Number(zone.slice(4,6));if(offsetHour>23||offsetMinute>59)return false;}
 return Number.isFinite(Date.parse(value));
};
const dateTime=validCalendarDateTime;
const httpsUrl=value=>{
 if(typeof value!=="string"||value.length>2048)return false;
 try{const url=new URL(value);return url.protocol==="https:"&&Boolean(url.hostname)&&!url.username&&!url.password;}catch{return false;}
};
const exactKeys=(value,keys)=>value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const TASK_KEYS=["schema","schemaVersion","taskId","createdAt","createdBy","project","fieldId","role","objective","context","permissions","evidencePolicy","expectedOutput","status"];
const RESULT_KEYS=["schema","schemaVersion","resultId","taskId","generatedAt","agent","status","summary","findings","limitations","permissions"];
export function createAgentTask({taskId,createdAt=new Date().toISOString(),fieldId,role="researcher",objective,context="",expectedOutput=["summary","findings","sources","limitations"],createdBy="FUTURE//SIGNAL browser client"}={}){
 const task={schema:TASK_SCHEMA,schemaVersion:"1.0.0",taskId,createdAt,createdBy,project:"FUTURE//SIGNAL",fieldId,role,objective,context,permissions:{network:"external-agent-policy",filesystem:"none",writeBack:"none",autonomousActions:false},evidencePolicy:{separateObservationFromInference:true,syntheticDataMustBeLabelled:true,unknownAllowed:true,claimsRequireSources:true},expectedOutput,status:"ready_for_external_agent"};
 if(!validateAgentTask(task))throw new TypeError("Agent task is invalid");
 return task;
}
export function validateAgentTask(task){
 return Boolean(exactKeys(task,TASK_KEYS)&&task.schema===TASK_SCHEMA&&task.schemaVersion==="1.0.0"&&idPattern.test(task.taskId||"")&&dateTime(task.createdAt)&&safeText(task.createdBy,120)&&task.project==="FUTURE//SIGNAL"&&/^[a-z0-9-]+$/.test(task.fieldId||"")&&safeText(task.role,80)&&safeText(task.objective)&&typeof task.context==="string"&&task.context.length<=20000&&exactKeys(task.permissions,["network","filesystem","writeBack","autonomousActions"])&&task.permissions.network==="external-agent-policy"&&task.permissions.filesystem==="none"&&task.permissions.autonomousActions===false&&task.permissions.writeBack==="none"&&exactKeys(task.evidencePolicy,["separateObservationFromInference","syntheticDataMustBeLabelled","unknownAllowed","claimsRequireSources"])&&task.evidencePolicy.separateObservationFromInference===true&&task.evidencePolicy.syntheticDataMustBeLabelled===true&&task.evidencePolicy.unknownAllowed===true&&task.evidencePolicy.claimsRequireSources===true&&Array.isArray(task.expectedOutput)&&task.expectedOutput.length>0&&task.expectedOutput.length<=20&&task.expectedOutput.every(x=>safeText(x,80))&&task.status==="ready_for_external_agent");
}
export function validateAgentResult(result,{taskId}={}){
 return Boolean(exactKeys(result,RESULT_KEYS)&&result.schema===RESULT_SCHEMA&&result.schemaVersion==="1.0.0"&&idPattern.test(result.resultId||"")&&idPattern.test(result.taskId||"")&&(!taskId||result.taskId===taskId)&&dateTime(result.generatedAt)&&safeText(result.agent,120)&&["completed","partial","blocked"].includes(result.status)&&safeText(result.summary,12000)&&Array.isArray(result.findings)&&result.findings.length<=100&&result.findings.every(f=>exactKeys(f,["claim","claimType","sourceUrls"])&&safeText(f.claim,4000)&&["observed","derived","inference","hypothesis","synthetic","unknown"].includes(f.claimType)&&Array.isArray(f.sourceUrls)&&f.sourceUrls.length<=20&&f.sourceUrls.every(httpsUrl))&&Array.isArray(result.limitations)&&result.limitations.length<=100&&result.limitations.every(x=>safeText(x,2000))&&exactKeys(result.permissions,["externalActionsTaken"])&&result.permissions.externalActionsTaken===false);
}
