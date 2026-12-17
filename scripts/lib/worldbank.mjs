export const WORLD_BANK_API="https://api.worldbank.org/v2";
export const WORLD_BANK_SOURCE_ID=2;
export const INDICATOR_CATALOG=[
 {code:"SP.POP.TOTL",name:"Population, total",unit:"people",description:"Total population"},
 {code:"EG.ELC.ACCS.ZS",name:"Access to electricity",unit:"% of population",description:"Share of population with access to electricity"},
 {code:"EG.USE.ELEC.KH.PC",name:"Electric power consumption",unit:"kWh per capita",description:"Electric power consumption per person"},
 {code:"EN.ATM.CO2E.PC",name:"CO2 emissions",unit:"metric tons per capita",description:"Carbon dioxide emissions per person"},
 {code:"NY.GDP.MKTP.CD",name:"GDP (current US$)",unit:"current US$",description:"Gross domestic product at current prices"},
 {code:"NY.GDP.MKTP.KD.ZG",name:"GDP growth",unit:"annual %",description:"Annual GDP growth rate"},
 {code:"FP.CPI.TOTL.ZG",name:"Inflation, consumer prices",unit:"annual %",description:"Annual consumer price inflation"}
];
const countryPattern=/^[A-Z0-9]{3}$/;
const indicatorPattern=/^[A-Z0-9]{2}(?:\.[A-Z0-9]+)+$/;
function validYear(value,name){if(!Number.isInteger(value)||value<1960||value>2100)throw new RangeError(name+" must be an integer from 1960 to 2100");}
export function buildWorldBankUrl({country="PAK",indicator="SP.POP.TOTL",startYear=2000,endYear=new Date().getUTCFullYear()}={}){
 const code=String(country).trim().toUpperCase(),series=String(indicator).trim().toUpperCase();
 if(!countryPattern.test(code))throw new TypeError("country must be a three-character ISO code");
 if(!indicatorPattern.test(series))throw new TypeError("indicator code is invalid");
 validYear(startYear,"startYear");validYear(endYear,"endYear");
 if(startYear>endYear)throw new RangeError("startYear must not be later than endYear");
 const url=new URL(WORLD_BANK_API+"/country/"+encodeURIComponent(code)+"/indicator/"+encodeURIComponent(series));
 url.searchParams.set("format","json");url.searchParams.set("date",startYear+":"+endYear);url.searchParams.set("per_page","1000");url.searchParams.set("source",String(WORLD_BANK_SOURCE_ID));
 return url.href;
}
export async function fetchWorldBankIndicator({country="PAK",indicator="SP.POP.TOTL",startYear=2000,endYear=new Date().getUTCFullYear(),fetchImpl=globalThis.fetch,signal,timeoutMs=15000}={}){
 if(typeof fetchImpl!=="function")throw new TypeError("A Fetch-compatible function is required");
 if(!Number.isInteger(timeoutMs)||timeoutMs<1000||timeoutMs>60000)throw new RangeError("timeoutMs must be an integer from 1000 to 60000");
 const countryCode=String(country).trim().toUpperCase();
 const seriesCode=String(indicator).trim().toUpperCase();
 const url=buildWorldBankUrl({country:countryCode,indicator:seriesCode,startYear,endYear});
 const timeoutSignal=AbortSignal.timeout(timeoutMs);
 const requestSignal=signal?AbortSignal.any([signal,timeoutSignal]):timeoutSignal;
 const response=await fetchImpl(url,{headers:{Accept:"application/json"},signal:requestSignal});
 if(!response||response.ok!==true)throw new Error("World Bank request failed"+(response?.status?" (HTTP "+response.status+")":""));
 let payload;try{payload=await response.json();}catch{throw new Error("World Bank returned invalid JSON");}
 if(!Array.isArray(payload)||!payload[0]||!Array.isArray(payload[1]))throw new Error(payload?.[0]?.message?.[0]?.value||"World Bank response did not contain an indicator series");
 const rows=payload[1];
 if(!rows.length)throw new Error("No observations were returned for this country and indicator");
 const first=rows[0];
 if(!first||!first.indicator||!first.country||
    String(first.country.id||"").toUpperCase()!==countryCode||
    String(first.indicator.id||"").toUpperCase()!==seriesCode){
  throw new Error("World Bank response identity did not match the requested country and indicator");
 }
 const catalog=INDICATOR_CATALOG.find(x=>x.code===seriesCode);
 const seenYears=new Set();
 const observations=rows.map((row,index)=>{
  if(!row||!row.country||!row.indicator||
     String(row.country.id||"").toUpperCase()!==countryCode||
     String(row.indicator.id||"").toUpperCase()!==seriesCode){
   throw new Error("World Bank returned a row for an unexpected country or indicator at index "+index);
  }
  if(typeof row.date!=="string"||!/^\\d{4}$/.test(row.date)){
   throw new Error("World Bank returned an invalid observation year at index "+index);
  }
  const year=Number(row.date);
  if(year<startYear||year>endYear)throw new Error("World Bank returned an observation outside the requested period");
  if(seenYears.has(year))throw new Error("World Bank returned a duplicate observation year: "+year);
  seenYears.add(year);
  let value=null;
  if(row.value!==null){
   if(typeof row.value==="number")value=row.value;
   else if(typeof row.value==="string"&&row.value.trim()!=="")value=Number(row.value);
   else throw new Error("World Bank returned an invalid observation value for "+year);
   if(!Number.isFinite(value))throw new Error("World Bank returned a non-finite observation value for "+year);
  }
  return{year,value,unit:row.unit||catalog?.unit||"",observationStatus:row.obs_status||null,footnote:row.note||null};
 }).sort((a,b)=>a.year-b.year);
 const valid=observations.filter(x=>x.value!==null);
 return{
  provider:"The World Bank",
  dataset:"World Development Indicators",
  sourceId:WORLD_BANK_SOURCE_ID,
  country:{code:countryCode,name:first.country.value||countryCode},
  indicator:{code:seriesCode,name:first.indicator.value||catalog?.name||indicator,unit:catalog?.unit||first.unit||""},
  requestedPeriod:{startYear,endYear},
  retrievedAt:new Date().toISOString(),
  sourceUrl:url,
  apiMetadata:{page:payload[0].page??null,pages:payload[0].pages??null,total:payload[0].total??null,lastUpdated:payload[0].lastupdated??null},
  coverage:{returned:observations.length,withValues:valid.length,missing:observations.length-valid.length,firstYear:observations[0]?.year??null,lastYear:observations.at(-1)?.year??null},
  latestAvailable:valid.at(-1)||null,
  observations
 };
}
