export const KNOWLEDGE_STATES=["ESTABLISHED","KNOWN_UNKNOWN","UNMAPPED","POTENTIAL_UNEXPLORED","ANOMALY"];
export const DATA_STATES=["OBSERVED","DERIVED","IMPUTED","SYNTHETIC","HYPOTHETICAL","UNKNOWN"];
export const EVIDENCE_STATES=["UNREVIEWED","SOURCE_CHECKED","METHOD_REVIEWED","INDEPENDENTLY_REPLICATED"];
const text=(value,max=10000)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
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
const isoDate=value=>validCalendarDateTime(value)&&value.endsWith("Z");
const exact=(value,keys)=>value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const https=value=>{if(typeof value!=="string"||value.length>2048)return false;try{const url=new URL(value);return url.protocol==="https:"&&Boolean(url.hostname)&&!url.username&&!url.password;}catch{return false;}};
const sourceValid=source=>exact(source,Object.hasOwn(source||{},"sourceType")?["title","url","sourceType"]:["title","url"])&&text(source.title,500)&&https(source.url)&&(!Object.hasOwn(source,"sourceType")||typeof source.sourceType==="string"&&source.sourceType.length<=100);
export function validateResearchRecord(record){
 const recordKeys=["schemaVersion","recordId","fieldId","createdAt","knowledgeState","dataStatus","evidenceStatus","statement","sources","provenance","limitations"];
 if(!exact(record,recordKeys)||record.schemaVersion!=="1.0.0"||!text(record.recordId,120)||!/^[A-Za-z0-9][A-Za-z0-9._:-]{2,119}$/.test(record.recordId)||!/^[a-z0-9-]+$/.test(record.fieldId||"")||!isoDate(record.createdAt)||!KNOWLEDGE_STATES.includes(record.knowledgeState)||!DATA_STATES.includes(record.dataStatus)||!EVIDENCE_STATES.includes(record.evidenceStatus)||!text(record.statement)||!Array.isArray(record.sources)||record.sources.length>20||!record.sources.every(sourceValid)||new Set(record.sources.map(source=>source.url)).size!==record.sources.length||!Array.isArray(record.limitations)||record.limitations.length>100||!record.limitations.every(x=>text(x,2000)))return false;
 const p=record.provenance;
 const provenanceKeys=["inputRecordIds","assumptions","isRealObservation","isSynthetic"];
 const optional=["method","unknownReason","modelVersion","seed","generatedAt"];
 if(!p||typeof p!=="object"||Array.isArray(p)||Object.keys(p).some(key=>!provenanceKeys.includes(key)&&!optional.includes(key))||!provenanceKeys.every(key=>Object.hasOwn(p,key))||!Array.isArray(p.inputRecordIds)||p.inputRecordIds.length>100||!p.inputRecordIds.every(x=>text(x,120))||new Set(p.inputRecordIds).size!==p.inputRecordIds.length||!Array.isArray(p.assumptions)||p.assumptions.length>100||!p.assumptions.every(x=>typeof x==="string"&&x.length<=2000)||typeof p.isRealObservation!=="boolean"||typeof p.isSynthetic!=="boolean"||p.isRealObservation&&p.isSynthetic)return false;
 if(Object.hasOwn(p,"method")&&(!text(p.method,1000)))return false;
 if(Object.hasOwn(p,"unknownReason")&&!text(p.unknownReason,1000))return false;
 if(Object.hasOwn(p,"modelVersion")&&!text(p.modelVersion,120))return false;
 if(Object.hasOwn(p,"seed")&&!text(p.seed,200))return false;
 if(Object.hasOwn(p,"generatedAt")&&!isoDate(p.generatedAt))return false;
 if(record.dataStatus==="OBSERVED")return record.sources.length>0&&p.isRealObservation===true&&p.isSynthetic===false;
 if(record.dataStatus==="DERIVED")return p.isRealObservation===false&&p.isSynthetic===false&&p.inputRecordIds.length>0&&text(p.method,1000);
 if(record.dataStatus==="IMPUTED")return p.isRealObservation===false&&p.isSynthetic===false&&p.inputRecordIds.length>0&&text(p.method,1000)&&p.assumptions.length>0;
 if(record.dataStatus==="SYNTHETIC")return p.isRealObservation===false&&p.isSynthetic===true&&text(p.method,1000)&&text(p.modelVersion,120)&&text(p.seed,200)&&isoDate(p.generatedAt);
 if(record.dataStatus==="HYPOTHETICAL")return p.isRealObservation===false&&p.isSynthetic===false&&p.assumptions.length>0;
 return record.dataStatus==="UNKNOWN"&&p.isRealObservation===false&&p.isSynthetic===false&&text(p.unknownReason,1000);
}
