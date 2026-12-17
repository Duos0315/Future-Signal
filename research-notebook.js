import { validateResearchRecord, DATA_STATES, KNOWLEDGE_STATES, EVIDENCE_STATES } from "./scripts/lib/research-status.mjs";
import { assessSourceAuthenticity } from "./scripts/lib/research-trust.mjs";
import { parseResearchSources, validateResearchBackup, mergeResearchRecords } from "./scripts/lib/research-notebook.mjs";
const $=id=>document.getElementById(id),KEY="future-signal:research-notebook:v1";
const fields=["ai","robotics","quantum","iot","electronics","nanotech","energy","space","biotech"];
let records=[],storageRecoveryRequired=false;
const el=(tag,value)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=String(value);return node;};
function download(name,content){const url=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=el("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function fillSelect(id,values){const select=$(id);for(const value of values){const option=el("option",value.replaceAll("_"," "));option.value=value;select.append(option);}}
function parseLines(value){return value.split("\n").map(x=>x.trim()).filter(Boolean);}
function persist(){
 if(storageRecoveryRequired)return false;
 try{localStorage.setItem(KEY,JSON.stringify(records));return true;}
 catch{return false;}
}
function buildRecord(){
 const dataStatus=$("research-data-status").value,sources=parseResearchSources($("research-sources").value);
 const provenance={inputRecordIds:parseLines($("research-input-ids").value),assumptions:parseLines($("research-assumptions").value),isRealObservation:dataStatus==="OBSERVED",isSynthetic:dataStatus==="SYNTHETIC"};
 const method=$("research-method").value.trim();if(method)provenance.method=method;
 if(dataStatus==="SYNTHETIC"){provenance.modelVersion=$("research-model-version").value.trim();provenance.seed=$("research-seed").value.trim();provenance.generatedAt=new Date().toISOString();}
 if(dataStatus==="UNKNOWN")provenance.unknownReason=$("research-unknown-reason").value.trim();
 return {schemaVersion:"1.0.0",recordId:"FS-REC-"+crypto.randomUUID().toUpperCase(),fieldId:$("research-field").value,createdAt:new Date().toISOString(),knowledgeState:$("research-knowledge-state").value,dataStatus,evidenceStatus:$("research-evidence-status").value,statement:$("research-statement").value.trim(),sources,provenance,limitations:parseLines($("research-limitations").value)};
}
function render(){
 const list=$("research-record-list");list.replaceChildren();
 $("export-research-records").disabled=storageRecoveryRequired;
 $("research-record-count").textContent=records.length+" LOCAL RECORDS";
 if(!records.length){list.append(el("p","No research records saved on this device yet."));return;}
 for(const record of records.slice().reverse().slice(0,30)){
  const article=el("article");article.className="research-record-card";
  const heading=el("h4",record.statement);const meta=el("p",record.fieldId.toUpperCase()+" · "+record.knowledgeState+" · "+record.dataStatus+" · "+record.evidenceStatus);
  const sourceChecks=record.sources.map(assessSourceAuthenticity);\n  const sourceState=sourceChecks.length&&sourceChecks.every(item=>item.humanReviewRecorded)?"HUMAN REVIEW RECORDED · NOT AUTHENTICATED":"SOURCE METADATA UNVERIFIED";\n  const summary=el("p",record.sources.length+" source(s) · "+record.provenance.inputRecordIds.length+" lineage input(s) · "+record.limitations.length+" limitation(s) · "+sourceState);
  const button=el("button","Export record JSON");button.type="button";button.addEventListener("click",()=>download(record.recordId+".json",JSON.stringify(record,null,2)));
  article.append(heading,meta,summary,button);list.append(article);
 }
 window.FUTURE_SIGNAL_RESEARCH_RECORDS=records.slice();
 window.dispatchEvent(new Event("future-signal:research-updated"));
}
function updateDataGuidance(){
 const status=$("research-data-status").value;
 const guidance={
 OBSERVED:"Requires at least one HTTPS source. Mark this only for a real measurement or source record.",
 DERIVED:"Requires input record IDs and a method describing the calculation.",
 IMPUTED:"Requires input record IDs, a method and explicit assumptions about missing values.",
 SYNTHETIC:"Requires a model version and seed. This is generated data, never a real observation.",
 HYPOTHETICAL:"Requires explicit assumptions. This is a scenario, not observed evidence.",
 UNKNOWN:"Requires a reason explaining why reliable information is unavailable."
 };
 $("research-data-guidance").textContent=guidance[status];
 $("research-source-fields").hidden=status!=="OBSERVED"&&status!=="DERIVED"&&status!=="IMPUTED"&&status!=="SYNTHETIC"&&status!=="HYPOTHETICAL";
 $("research-unknown-fields").hidden=status!=="UNKNOWN";
 $("research-synthetic-fields").hidden=status!=="SYNTHETIC";
 $("research-method-fields").hidden=!["DERIVED","IMPUTED","SYNTHETIC"].includes(status);
 $("research-lineage-fields").hidden=!["DERIVED","IMPUTED"].includes(status);
 $("research-assumptions-fields").hidden=!["IMPUTED","HYPOTHETICAL"].includes(status);
}
function init(){
 if(!$("research-notebook"))return;
 fillSelect("research-field",fields);fillSelect("research-knowledge-state",KNOWLEDGE_STATES);fillSelect("research-data-status",DATA_STATES);fillSelect("research-evidence-status",EVIDENCE_STATES);
 try{
  const raw=localStorage.getItem(KEY);
  if(raw!==null){
   const saved=JSON.parse(raw);
   if(!Array.isArray(saved)||saved.length>200||!saved.every(validateResearchRecord)||new Set(saved.map(record=>record.recordId)).size!==saved.length)throw new Error("Stored notebook is invalid.");
   records=saved;
  }
 }catch{records=[];storageRecoveryRequired=true;}
 $("research-data-status").addEventListener("change",updateDataGuidance);
 $("research-record-form").addEventListener("submit",event=>{
  event.preventDefault();
  try{if(storageRecoveryRequired)throw new Error("Stored research data is unreadable. Import a valid research backup to recover it; the original stored data has been preserved.");const record=buildRecord();if(!validateResearchRecord(record))throw new Error("Record is incomplete or violates the selected evidence/data policy. Check the required provenance fields.");const previous=records;records=[...records,record].slice(-200);if(!persist()){records=previous;throw new Error("Browser storage is unavailable or full. Existing records were preserved; export a backup before continuing.");}$("research-notebook-status").textContent="Record saved locally as "+record.recordId+". Source links are references only; publisher authenticity and scientific validity are not established. Use the shared submission form to contribute it for human review.";event.target.reset();updateDataGuidance();render();}
  catch(error){$("research-notebook-status").textContent=error.message;}
 });
 $("export-research-records").addEventListener("click",()=>download("future-signal-research-records.json",JSON.stringify({product:"FUTURE//SIGNAL",schemaVersion:1,exportedAt:new Date().toISOString(),records},null,2)));
 $("import-research-records").addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  try{
   if(file.size>1_000_000)throw new Error("Research backup exceeds the 1 MB import limit.");
   const payload=JSON.parse(await file.text()),checked=validateResearchBackup(payload);
   if(!checked.valid)throw new Error(checked.error+" No records were imported.");
   const incoming=checked.records,previous=records,wasRecoveryRequired=storageRecoveryRequired;records=mergeResearchRecords(storageRecoveryRequired?[]:records,incoming);storageRecoveryRequired=false;
   if(!persist()){records=previous;storageRecoveryRequired=wasRecoveryRequired;throw new Error("Could not save imported records to browser storage. Existing records were preserved.");}
   $("research-notebook-status").textContent=incoming.length+" structurally valid record(s) imported or updated locally. Source authenticity and scientific validity remain unestablished.";
   render();
  }catch(error){$("research-notebook-status").textContent=error.message||"Could not import research backup.";}
  finally{event.target.value="";}
 });
 render();updateDataGuidance();
 if(storageRecoveryRequired)$("research-notebook-status").textContent="Recovery required: saved notebook data is unreadable. Import a valid backup before creating new records. The original stored data has not been overwritten.";
}
init();
