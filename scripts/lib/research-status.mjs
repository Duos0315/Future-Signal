export const KNOWLEDGE_STATES=["ESTABLISHED","KNOWN_UNKNOWN","UNMAPPED","POTENTIAL_UNEXPLORED","ANOMALY"];
export const DATA_STATES=["OBSERVED","DERIVED","IMPUTED","SYNTHETIC","HYPOTHETICAL","UNKNOWN"];
export const EVIDENCE_STATES=["UNREVIEWED","SOURCE_CHECKED","METHOD_REVIEWED","INDEPENDENTLY_REPLICATED"];
const text=(value,max=10000)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
const isoDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)&&Number.isFinite(Date.parse(value));
const https=value=>{if(typeof value!=="string")return false;try{const url=new URL(value);return url.protocol==="https:"&&Boolean(url.hostname)&&!url.username&&!url.password;}catch{return false;}};
const sourceValid=source=>source&&typeof source==="object"&&text(source.title,500)&&https(source.url)&&(!("sourceType" in source)||typeof source.sourceType==="string"&&source.sourceType.length<=100);
export function validateResearchRecord(record){
 if(!record||typeof record!=="object"||record.schemaVersion!=="1.0.0"||!text(record.recordId,120)||!/^[A-Za-z0-9][A-Za-z0-9._:-]{2,119}$/.test(record.recordId)||!/^[a-z0-9-]+$/.test(record.fieldId||"")||!isoDate(record.createdAt)||!KNOWLEDGE_STATES.includes(record.knowledgeState)||!DATA_STATES.includes(record.dataStatus)||!EVIDENCE_STATES.includes(record.evidenceStatus)||!text(record.statement)||!Array.isArray(record.sources)||!record.sources.every(sourceValid)||!record.provenance||typeof record.provenance!=="object"||!Array.isArray(record.provenance.inputRecordIds)||!record.provenance.inputRecordIds.every(x=>text(x,120))||!Array.isArray(record.provenance.assumptions)||!record.provenance.assumptions.every(x=>typeof x==="string"&&x.length<=2000)||!Array.isArray(record.limitations)||!record.limitations.every(x=>text(x,2000)))return false;
 const p=record.provenance;
 if(typeof p.isRealObservation!=="boolean"||typeof p.isSynthetic!=="boolean"||p.isRealObservation&&p.isSynthetic)return false;
 if(record.dataStatus==="OBSERVED")return record.sources.length>0&&p.isRealObservation===true&&p.isSynthetic===false;
 if(record.dataStatus==="DERIVED")return p.isRealObservation===false&&p.isSynthetic===false&&p.inputRecordIds.length>0&&text(p.method,1000);
 if(record.dataStatus==="IMPUTED")return p.isRealObservation===false&&p.isSynthetic===false&&p.inputRecordIds.length>0&&text(p.method,1000)&&p.assumptions.length>0;
 if(record.dataStatus==="SYNTHETIC")return p.isRealObservation===false&&p.isSynthetic===true&&text(p.method,1000)&&text(p.modelVersion,120)&&text(p.seed,200)&&isoDate(p.generatedAt);
 if(record.dataStatus==="HYPOTHETICAL")return p.isRealObservation===false&&p.isSynthetic===false&&p.assumptions.length>0;
 return record.dataStatus==="UNKNOWN"&&p.isRealObservation===false&&p.isSynthetic===false&&text(p.unknownReason,1000);
}
