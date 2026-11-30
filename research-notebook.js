import { validateResearchRecord, DATA_STATES, KNOWLEDGE_STATES, EVIDENCE_STATES } from "./scripts/lib/research-status.mjs";
const $=id=>document.getElementById(id),KEY="future-signal:research-notebook:v1";
const fields=["ai","robotics","quantum","iot","electronics","nanotech","energy","space","biotech"];
let records=[];
const el=(tag,value)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=String(value);return node;};
function download(name,content){const url=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=el("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function fillSelect(id,values){const select=$(id);for(const value of values){const option=el("option",value.replaceAll("_"," "));option.value=value;select.append(option);}}
function parseLines(value){return value.split("\n").map(x=>x.trim()).filter(Boolean);}
function parseSources(value){
 const lines=parseLines(value);if(lines.length>20)throw new Error("A research record can contain at most 20 sources.");
 return lines.map((line,index)=>{
  const parts=line.split("|").map(x=>x.trim());if(parts.length<2||parts.length>3)throw new Error("Source line "+(index+1)+" must contain a title, URL and optional source type.");
  const [title,url,type="unspecified"]=parts;
  if(!title||!url||url.length>2000)throw new Error("Source line "+(index+1)+" must use: title | https://source.example | source type");
  let parsed;try{parsed=new URL(url);}catch{throw new Error("Source line "+(index+1)+" has an invalid URL.");}
  if(parsed.protocol!=="https:"||!parsed.hostname||parsed.username||parsed.password)throw new Error("Source line "+(index+1)+" must use a safe HTTPS URL without credentials.");
  return {title,url:parsed.href,sourceType:type.slice(0,100)};
 });
}
function persist(){
 try{localStorage.setItem(KEY,JSON.stringify(records));return true;}
 catch{return false;}
}
function buildRecord(){
 const dataStatus=$("research-data-status").value,sources=parseSources($("research-sources").value);
 const provenance={inputRecordIds:parseLines($("research-input-ids").value),assumptions:parseLines($("research-assumptions").value),isRealObservation:dataStatus==="OBSERVED",isSynthetic:dataStatus==="SYNTHETIC"};
 const method=$("research-method").value.trim();if(method)provenance.method=method;
 if(dataStatus==="SYNTHETIC"){provenance.modelVersion=$("research-model-version").value.trim();provenance.seed=$("research-seed").value.trim();provenance.generatedAt=new Date().toISOString();}
 if(dataStatus==="UNKNOWN")provenance.unknownReason=$("research-unknown-reason").value.trim();
 return {schemaVersion:"1.0.0",recordId:"FS-REC-"+Date.now().toString(36).toUpperCase(),fieldId:$("research-field").value,createdAt:new Date().toISOString(),knowledgeState:$("research-knowledge-state").value,dataStatus,evidenceStatus:$("research-evidence-status").value,statement:$("research-statement").value.trim(),sources,provenance,limitations:parseLines($("research-limitations").value)};
}
function render(){
 const list=$("research-record-list");list.replaceChildren();
 $("research-record-count").textContent=records.length+" LOCAL RECORDS";
 if(!records.length){list.append(el("p","No research records saved on this device yet."));return;}
 for(const record of records.slice().reverse().slice(0,30)){
  const article=el("article");article.className="research-record-card";
  const heading=el("h4",record.statement);const meta=el("p",record.fieldId.toUpperCase()+" · "+record.knowledgeState+" · "+record.dataStatus+" · "+record.evidenceStatus);
  const summary=el("p",record.sources.length+" source(s) · "+record.provenance.inputRecordIds.length+" lineage input(s) · "+record.limitations.length+" limitation(s)");
  const button=el("button","Export record JSON");button.type="button";button.addEventListener("click",()=>download(record.recordId+".json",JSON.stringify(record,null,2)));
  article.append(heading,meta,summary,button);list.append(article);
 }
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
 try{const saved=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(saved))records=saved.filter(validateResearchRecord);}catch{records=[];}
 $("research-data-status").addEventListener("change",updateDataGuidance);
 $("research-record-form").addEventListener("submit",event=>{
  event.preventDefault();
  try{const record=buildRecord();if(!validateResearchRecord(record))throw new Error("Record is incomplete or violates the selected evidence/data policy. Check the required provenance fields.");records.push(record);records=records.slice(-200);if(!persist())throw new Error("Browser storage is unavailable or full. Export existing records before continuing.");$("research-notebook-status").textContent="Record saved locally as "+record.recordId+". It has not been independently verified or published.";event.target.reset();updateDataGuidance();render();}
  catch(error){$("research-notebook-status").textContent=error.message;}
 });
 $("export-research-records").addEventListener("click",()=>download("future-signal-research-records.json",JSON.stringify({product:"FUTURE//SIGNAL",schemaVersion:1,exportedAt:new Date().toISOString(),records},null,2)));
 $("import-research-records").addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  try{
   if(file.size>1_000_000)throw new Error("Research backup exceeds the 1 MB import limit.");
   const payload=JSON.parse(await file.text()),incoming=Array.isArray(payload)?payload:payload?.records;
   if(!Array.isArray(incoming)||incoming.length>200||!incoming.every(validateResearchRecord))throw new Error("Backup must contain up to 200 structurally valid research records. No records were imported.");
   const merged=new Map(records.map(record=>[record.recordId,record]));
   for(const record of incoming)merged.set(record.recordId,record);
   const previous=records;records=[...merged.values()].slice(-200);
   if(!persist()){records=previous;throw new Error("Could not save imported records to browser storage. Existing records were preserved.");}
   $("research-notebook-status").textContent=incoming.length+" validated record(s) imported or updated locally. Their evidence remains unverified.";
   render();
  }catch(error){$("research-notebook-status").textContent=error.message||"Could not import research backup.";}
  finally{event.target.value="";}
 });
 render();updateDataGuidance();
}
init();
