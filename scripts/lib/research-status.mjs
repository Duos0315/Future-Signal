export const KNOWLEDGE_STATES=["ESTABLISHED","KNOWN_UNKNOWN","UNMAPPED","POTENTIAL_UNEXPLORED","ANOMALY"];
export const DATA_STATES=["OBSERVED","DERIVED","IMPUTED","SYNTHETIC","HYPOTHETICAL","UNKNOWN"];
export const EVIDENCE_STATES=["UNREVIEWED","SOURCE_CHECKED","METHOD_REVIEWED","INDEPENDENTLY_REPLICATED"];
const text=(value,max=10000)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
const https=value=>{try{return new URL(value).protocol==="https:"&&Boolean(new URL(value).hostname);}catch{return false;}};
export function validateResearchRecord(record){
 if(!record||record.schemaVersion!=="1.0.0"||!text(record.recordId,120)||!/^[a-z0-9-]+$/.test(record.fieldId||"")||!Number.isFinite(Date.parse(record.createdAt||""))||!KNOWLEDGE_STATES.includes(record.knowledgeState)||!DATA_STATES.includes(record.dataStatus)||!EVIDENCE_STATES.includes(record.evidenceStatus)||!text(record.statement)||!Array.isArray(record.sources)||!record.sources.every(s=>s&&text(s.title,500)&&https(s.url))||!record.provenance||!Array.isArray(record.provenance.inputRecordIds)||!Array.isArray(record.provenance.assumptions)||!Array.isArray(record.limitations)||!record.limitations.every(x=>text(x,2000)))return false;
 const p=record.provenance;
 if(record.dataStatus==="OBSERVED")return record.sources.length>0&&p.isRealObservation===true&&p.isSynthetic===false;
 if(record.dataStatus==="DERIVED")return p.isRealObservation===false&&p.isSynthetic===false&&p.inputRecordIds.length>0&&text(p.method,1000);
 if(record.dataStatus==="IMPUTED")return p.isRealObservation===false&&p.isSynthetic===false&&p.inputRecordIds.length>0&&text(p.method,1000)&&p.assumptions.length>0;
 if(record.dataStatus==="SYNTHETIC")return p.isRealObservation===false&&p.isSynthetic===true&&text(p.method,1000)&&text(p.modelVersion,120)&&text(p.seed,200)&&Number.isFinite(Date.parse(p.generatedAt||""));
 if(record.dataStatus==="HYPOTHETICAL")return p.isRealObservation===false&&p.isSynthetic===false&&p.assumptions.length>0;
 return record.dataStatus==="UNKNOWN"&&p.isRealObservation===false&&p.isSynthetic===false&&text(p.unknownReason,1000);
}
