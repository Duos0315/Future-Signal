import test from "node:test";
import assert from "node:assert/strict";
import {buildWorldBankUrl,fetchWorldBankIndicator,INDICATOR_CATALOG} from "../scripts/lib/worldbank.mjs";

test("World Bank URL uses v2 JSON, source 2 and validated parameters",()=>{const url=new URL(buildWorldBankUrl({country:"pak",indicator:"SP.POP.TOTL",startYear:2000,endYear:2024}));assert.equal(url.hostname,"api.worldbank.org");assert.equal(url.pathname,"/v2/country/PAK/indicator/SP.POP.TOTL");assert.equal(url.searchParams.get("format"),"json");assert.equal(url.searchParams.get("source"),"2");assert.equal(url.searchParams.get("date"),"2000:2024");});
test("World Bank URL rejects malformed country, indicator and year ranges",()=>{assert.throws(()=>buildWorldBankUrl({country:"Pakistan"}));assert.throws(()=>buildWorldBankUrl({indicator:"<script>"}));assert.throws(()=>buildWorldBankUrl({startYear:2050,endYear:2040}));assert.throws(()=>buildWorldBankUrl({startYear:1800}));});
test("World Bank adapter normalizes observations and reports missingness",async()=>{const payload=[{page:1,pages:1,total:3,lastupdated:"2026-10-01"},[{country:{id:"PAK",value:"Pakistan"},indicator:{id:"SP.POP.TOTL",value:"Population, total"},date:"2022",value:235824862,unit:"",obs_status:"",note:null},{country:{id:"PAK",value:"Pakistan"},indicator:{id:"SP.POP.TOTL",value:"Population, total"},date:"2021",value:null,unit:"",obs_status:"",note:null},{country:{id:"PAK",value:"Pakistan"},indicator:{id:"SP.POP.TOTL",value:"Population, total"},date:"2020",value:227196741,unit:"",obs_status:"",note:null}]];let requested="";const record=await fetchWorldBankIndicator({country:"PAK",indicator:"SP.POP.TOTL",startYear:2020,endYear:2022,fetchImpl:async url=>{requested=url;return{ok:true,json:async()=>payload};}});assert.equal(record.provider,"The World Bank");assert.equal(record.country.name,"Pakistan");assert.equal(record.observations[0].year,2020);assert.equal(record.observations[1].value,null);assert.equal(record.coverage.withValues,2);assert.equal(record.coverage.missing,1);assert.equal(record.latestAvailable.year,2022);assert.equal(record.apiMetadata.lastUpdated,"2026-10-01");assert.ok(requested.includes("format=json"));});
test("World Bank adapter reports HTTP and malformed response errors",async()=>{await assert.rejects(()=>fetchWorldBankIndicator({fetchImpl:async()=>({ok:false,status:503})}),/HTTP 503/);await assert.rejects(()=>fetchWorldBankIndicator({fetchImpl:async()=>({ok:true,json:async()=>({message:"bad"})})}),/did not contain/);});
test("indicator catalog contains only unique valid codes",()=>{const codes=INDICATOR_CATALOG.map(x=>x.code);assert.equal(new Set(codes).size,codes.length);assert.ok(codes.every(x=>/^[A-Z0-9]{2}(\.[A-Z0-9]+)+$/.test(x)));});

test("World Bank adapter normalizes lowercase indicator codes",async()=>{const payload=[{page:1,pages:1,total:1},[{country:{id:"PAK",value:"Pakistan"},indicator:{id:"SP.POP.TOTL",value:"Population, total"},date:"2020",value:220000000}]];const record=await fetchWorldBankIndicator({indicator:"sp.pop.totl",fetchImpl:async()=>({ok:true,json:async()=>payload})});assert.equal(record.indicator.code,"SP.POP.TOTL");});


test("World Bank requests always receive a bounded timeout signal",async()=>{
 let requestOptions;
 await fetchWorldBankIndicator({timeoutMs:5000,fetchImpl:async(_url,options)=>{requestOptions=options;return{ok:true,json:async()=>[{page:1,pages:1,total:0},[{country:{id:"PAK",value:"Pakistan"},indicator:{id:"SP.POP.TOTL",value:"Population"},date:"2020",value:1}]]};}});
 assert.ok(requestOptions.signal);
 assert.equal(requestOptions.signal.aborted,false);
 await assert.rejects(()=>fetchWorldBankIndicator({timeoutMs:100,fetchImpl:async()=>({ok:true,json:async()=>[]})}),/timeoutMs must be/);
});

test("World Bank adapter rejects mismatched identities, invalid years, duplicate years and non-finite values",async()=>{
 const row=(date,value=1,overrides={})=>({country:{id:"PAK",value:"Pakistan"},indicator:{id:"SP.POP.TOTL",value:"Population, total"},date,value,...overrides});
 const respond=rows=>async()=>({ok:true,json:async()=>[{page:1,pages:1,total:rows.length},rows]});
 await assert.rejects(()=>fetchWorldBankIndicator({startYear:2020,endYear:2022,fetchImpl:respond([row("2020",1,{country:{id:"IND",value:"India"}})])}),/identity did not match/);
 await assert.rejects(()=>fetchWorldBankIndicator({startYear:2020,endYear:2022,fetchImpl:respond([row("2019")])}),/outside the requested period/);
 await assert.rejects(()=>fetchWorldBankIndicator({startYear:2020,endYear:2022,fetchImpl:respond([row("2020"),row("2020",2)])}),/duplicate observation year/);
 await assert.rejects(()=>fetchWorldBankIndicator({startYear:2020,endYear:2022,fetchImpl:respond([row("2020","not-a-number")])}),/non-finite observation value/);
 await assert.rejects(()=>fetchWorldBankIndicator({startYear:2020,endYear:2022,fetchImpl:respond([row("20x0")])}),/invalid observation year/);
 await assert.rejects(()=>fetchWorldBankIndicator({startYear:2020,endYear:2022,fetchImpl:respond([row("2020",1,{indicator:{id:"NY.GDP.MKTP.CD",value:"GDP"}})])}),/identity did not match/);
});
