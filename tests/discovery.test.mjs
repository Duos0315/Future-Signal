import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {toCsv} from "../scripts/lib/csv.mjs";
import {SPECIALIST_ROLES,runSpecialistCouncil,evaluateCouncilCompleteness} from "../scripts/lib/agent-council.mjs";
import {validateResearchRecord} from "../scripts/lib/research-status.mjs";
import {TECHNOLOGY_FIELDS,TECHNOLOGY_GRAPH_POSITIONS,validateTechnologyCatalog,validateTechnologyGraphPositions} from "../scripts/lib/technology-catalog.mjs";
import {createAgentTask,validateAgentTask,validateAgentResult,TASK_SCHEMA,RESULT_SCHEMA} from "../scripts/lib/agent-exchange.mjs";
import {DISCOVERY_FEEDS,parseDiscoveryFeed,decodeXml,fetchDiscoveryFeeds,mergeDiscoveryItems} from "../scripts/lib/discovery-feeds.mjs";
import {readAndVerifyFeedResponse} from "../scripts/lib/source-verification.mjs";
import {parseResearchSources,validateResearchBackup,mergeResearchRecords} from "../scripts/lib/research-notebook.mjs";
import {ARCADE_ACHIEVEMENTS,evaluateAchievements,getAchievementStatus} from "../scripts/lib/mission-arcade.mjs";
import {buildDiscoveryNetwork} from "../scripts/lib/discovery-network.mjs";
import {normalizeWorldState,validateWorldBackup} from "../scripts/lib/world-state.mjs";

test("technology atlas has unique fields, topics, frontier prompts and HTTPS sources",()=>{
 assert.equal(validateTechnologyCatalog(),true);
 assert.equal(new Set(TECHNOLOGY_FIELDS.map(x=>x.id)).size,TECHNOLOGY_FIELDS.length);
 for(const id of ["ai","robotics","quantum","iot","electronics","nanotech"])assert.ok(TECHNOLOGY_FIELDS.some(x=>x.id===id),id);
});
test("technology catalog rejects duplicate identifiers and unsafe source URLs",()=>{
 const duplicate=[...TECHNOLOGY_FIELDS,{...TECHNOLOGY_FIELDS[0]}];
 assert.equal(validateTechnologyCatalog(duplicate),false);
 const unsafe=TECHNOLOGY_FIELDS.map((x,i)=>i?x:{...x,sources:[{label:"bad",url:"javascript:alert(1)"}]});
 assert.equal(validateTechnologyCatalog(unsafe),false);
});
test("agent task contract creates bounded, non-autonomous research tasks",()=>{
 const task=createAgentTask({taskId:"FS-TASK-001",fieldId:"quantum",objective:"Compare quantum sensing benchmarks",context:"Use primary sources."});
 assert.equal(validateAgentTask(task),true);
 assert.equal(task.schema,TASK_SCHEMA);
 assert.equal(task.permissions.autonomousActions,false);
 assert.equal(task.permissions.writeBack,"none");
 assert.equal(task.evidencePolicy.syntheticDataMustBeLabelled,true);
 assert.equal(validateAgentTask({...task,permissions:{...task.permissions,autonomousActions:true}}),false);
});
test("agent result contract accepts labelled findings and rejects malformed or mismatched results",()=>{
 const result={schema:RESULT_SCHEMA,schemaVersion:"1.0.0",resultId:"FS-RESULT-001",taskId:"FS-TASK-001",generatedAt:"2026-11-30T00:00:00.000Z",agent:"External research agent",status:"partial",summary:"A preliminary comparison; independent review remains necessary.",findings:[{claim:"Example benchmark result",claimType:"observed",sourceUrls:["https://example.org/paper"]},{claim:"Possible explanation",claimType:"hypothesis",sourceUrls:[]}],limitations:["Only one source was inspected."],permissions:{externalActionsTaken:false}};
 assert.equal(validateAgentResult(result,{taskId:"FS-TASK-001"}),true);
 assert.equal(validateAgentResult(result,{taskId:"FS-TASK-002"}),false);
 assert.equal(validateAgentResult({...result,permissions:{externalActionsTaken:true}}),false);
 assert.equal(validateAgentResult({...result,findings:[{claim:"unlabelled",claimType:"fact",sourceUrls:[]}]}),false);
});
test("discovery feed parser accepts only HTTPS URLs from the configured source host",()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 const xml='<?xml version="1.0"?><rss><channel><item><title>Example &amp; discovery</title><link>https://arxiv.org/abs/2601.01234</link><pubDate>Mon, 30 Nov 2026 04:00:00 GMT</pubDate><description><![CDATA[A <b>careful</b> summary.]]></description></item><item><title>Bad host</title><link>https://evil.example/paper</link></item><item><title>Unsafe scheme</title><link>javascript:alert(1)</link></item></channel></rss>';
 const items=parseDiscoveryFeed(xml,source);
 assert.equal(items.length,1);
 assert.equal(items[0].title,"Example & discovery");
 assert.equal(items[0].summary,"A careful summary.");
 assert.equal(items[0].reviewStatus,"SOURCE_ITEM_NOT_REVIEWED");
 assert.equal(items[0].dataStatus,"EXTERNAL_SOURCE_METADATA");
});
test("discovery feed parser rejects credential-bearing and non-default-port URLs",()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 const xml='<rss><channel><item><title>Credential URL</title><link>https://user:secret@arxiv.org/abs/2601.01001</link></item><item><title>Alternate port</title><link>https://arxiv.org:8443/abs/2601.01002</link></item><item><title>Valid URL</title><link>https://arxiv.org/abs/2601.01003</link></item></channel></rss>';
 const items=parseDiscoveryFeed(xml,source);
 assert.deepEqual(items.map(item=>item.url),["https://arxiv.org/abs/2601.01003"]);
});

test("discovery merge drops unsafe, credential-bearing and non-HTTPS historical URLs",()=>{
 const items=mergeDiscoveryItems([
  {id:"safe",sourceId:"arxiv-frontier",url:"https://arxiv.org/abs/1",title:"Safe"},
  {id:"credentials",sourceId:"arxiv-frontier",url:"https://user:secret@arxiv.org/abs/2",title:"Credentials"},
  {id:"port",sourceId:"arxiv-frontier",url:"https://arxiv.org:8443/abs/3",title:"Port"},
  {id:"http",sourceId:"arxiv-frontier",url:"http://arxiv.org/abs/4",title:"HTTP"}
 ],[],{limit:10});
 assert.deepEqual(items.map(item=>item.id),["safe"]);
});

test("feed parser supports Atom links and XML entity decoding",()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 const xml='<feed><entry><title>Quantum &lt;systems&gt;</title><link href="https://arxiv.org/abs/2601.01235" rel="alternate"/><updated>2026-11-29T10:00:00Z</updated><summary>Line one &amp; line two</summary></entry></feed>';
 const items=parseDiscoveryFeed(xml,source);
 assert.equal(items.length,1);
 assert.equal(items[0].title,"Quantum <systems>");
 assert.equal(decodeXml("A &quot;test&quot; &#x1F680;"),'A "test" 🚀');
});
test("all public discovery feeds use HTTPS and an explicit host allow-list",()=>{
 assert.ok(DISCOVERY_FEEDS.length>=3);
 assert.ok(DISCOVERY_FEEDS.some(x=>x.id==="arxiv-frontier"&&x.url.includes("cat:cs.AI")&&x.url.includes("cat:cs.RO")&&x.url.includes("cat:quant-ph")));
 assert.ok(DISCOVERY_FEEDS.every(x=>x.url.startsWith("https://")&&x.hosts.length>0&&x.note));
});

test("CSV serializer quotes commas, quotes, newlines and empty cells",()=>{
 const csv=toCsv([["title","note","empty"],["A, B",'say "hello"',"x\ny"]]);
 assert.equal(csv,'"title","note","empty"\r\n"A, B","say ""hello""","x\ny"\r\n');
 assert.throws(()=>toCsv("not rows"));
});
test("technology atlas controls are present and linked to the browser module",async()=>{
 const html=await readFile("index.html","utf8"),module=await readFile("technology-universe.js","utf8");
 const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for(const id of ["technology-search","technology-count","technology-fields","technology-detail","technology-network","export-agent-task","import-agent-result","agent-exchange-status","agent-result-preview","discovery-status","discovery-feed-list"])assert.ok(ids.has(id),"missing "+id);
 assert.ok(html.includes('src="technology-universe.js"'));
 assert.ok(module.includes("renderNetwork"));
 assert.ok(module.includes("TECHNOLOGY_GRAPH_POSITIONS"));
 assert.ok(module.includes("if(!position)continue"));
 assert.ok(module.includes("validateAgentResult"));
});

test("discovery collector keeps successful feeds when another source is unavailable",async()=>{
 const sources=DISCOVERY_FEEDS.slice(0,2);
 const xml='<rss><channel><item><title>Test research lead</title><link>https://arxiv.org/abs/2601.01010</link><pubDate>Mon, 30 Nov 2026 04:00:00 GMT</pubDate><description>Summary</description></item></channel></rss>';
 const snapshot=await fetchDiscoveryFeeds({sources,now:()=>"2026-11-30T06:17:00.000Z",fetchImpl:async url=>{
  if(url.includes("cs.AI"))return {ok:true,text:async()=>xml};
  throw new Error("simulated feed outage");
 }});
 assert.equal(snapshot.retrievedAt,"2026-11-30T06:17:00.000Z");
 assert.equal(snapshot.items.length,1);
 assert.equal(snapshot.sources.filter(x=>x.status==="ok").length,1);
 assert.equal(snapshot.sources.find(x=>x.sourceId==="arxiv-frontier").itemCount,1);
 assert.equal(snapshot.sources.filter(x=>x.status==="unavailable").length,1);
});
test("discovery snapshots include byte-level SHA-256 provenance for each fetched feed",async()=>{
 const source=DISCOVERY_FEEDS[0];
 const xml='<feed><entry><title>Integrity fixture</title><link href="https://arxiv.org/abs/2601.01236"/><updated>2026-11-30T10:00:00Z</updated></entry></feed>';
 const snapshot=await fetchDiscoveryFeeds({sources:[source],now:()=>"2026-11-30T11:00:00.000Z",fetchImpl:async()=>({ok:true,text:async()=>xml})});
 const record=snapshot.sources[0].integrity;
 assert.equal(record.status,"FETCHED_FROM_ALLOWLISTED_HTTPS_HOST");
 assert.equal(record.scope,"retrieved_feed_payload");
 assert.match(record.sha256,/^[a-f0-9]{64}$/);
 assert.equal(record.publisherAuthenticated,false);
 assert.equal(record.claimsValidated,false);
 assert.equal(snapshot.items[0].sourceIntegrity.sha256,record.sha256);
});
test("feed transport verification rejects redirects to untrusted hosts and non-XML content",async()=>{
 const source=DISCOVERY_FEEDS[0];
 await assert.rejects(()=>readAndVerifyFeedResponse({ok:true,url:"https://evil.example/feed",headers:{get:()=> "application/atom+xml"},text:async()=>"x"},source),/allow-listed HTTPS host/);
 await assert.rejects(()=>readAndVerifyFeedResponse({ok:true,url:source.url,headers:{get:()=> "text/html"},text:async()=>"x"},source),/XML content type/);
});
test("feed transport verification rejects oversized payloads and malformed UTF-8",async()=>{
 const source=DISCOVERY_FEEDS[0];
 await assert.rejects(()=>readAndVerifyFeedResponse({ok:true,text:async()=>"12345"},source,{maxBytes:4}),/byte limit/);
 await assert.rejects(()=>readAndVerifyFeedResponse({ok:true,arrayBuffer:async()=>new Uint8Array([0xff,0xfe]).buffer},source),/UTF-8/);
});
test("feed transport verification records final allow-listed URL and exact content hash",async()=>{
 const source=DISCOVERY_FEEDS[0];
 const bytes=new TextEncoder().encode("abc");
 const result=await readAndVerifyFeedResponse({ok:true,url:"https://arxiv.org/api/feed",redirected:true,headers:{get:name=>name==="content-type"?"application/atom+xml; charset=utf-8":null},arrayBuffer:async()=>bytes.buffer},source,{retrievedAt:"2027-01-01T00:00:00.000Z"});
 assert.equal(result.integrity.finalUrl,"https://arxiv.org/api/feed");
 assert.equal(result.integrity.redirected,true);
 assert.equal(result.integrity.sha256,"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
 assert.equal(result.integrity.retrievedAt,"2027-01-01T00:00:00.000Z");
});
test("discovery collector fails closed when every configured feed is unavailable",async()=>{
 await assert.rejects(()=>fetchDiscoveryFeeds({sources:DISCOVERY_FEEDS.slice(0,2),fetchImpl:async()=>({ok:false,status:503})}),/All discovery feeds were unavailable/);
});
test("published task and result schemas are valid JSON and versioned",async()=>{
 const task=JSON.parse(await readFile("schemas/agent-task.v1.schema.json","utf8"));
 const result=JSON.parse(await readFile("schemas/agent-result.v1.schema.json","utf8"));
 const research=JSON.parse(await readFile("schemas/research-record.v1.schema.json","utf8"));
 assert.equal(task.$schema,"https://json-schema.org/draft/2020-12/schema");
 assert.equal(task.properties.schemaVersion.const,"1.0.0");
 assert.equal(result.properties.schemaVersion.const,"1.0.0");
 assert.ok(task.required.includes("permissions"));
 assert.ok(result.required.includes("findings"));
 assert.equal(research.properties.dataStatus.enum.includes("SYNTHETIC"),true);
 assert.equal(research.properties.knowledgeState.enum.includes("POTENTIAL_UNEXPLORED"),true);
});

test("every conceptual technology edge resolves to a known field",()=>{
 const ids=new Set(TECHNOLOGY_FIELDS.map(field=>field.id));
 for(const field of TECHNOLOGY_FIELDS)for(const edge of field.connections)assert.ok(ids.has(edge.fieldId),field.id+" -> "+edge.fieldId);
});

test("specialist council passes prior outputs through four sequential handoffs",()=>{
 const signal={domain:"ROBOTICS + ECOLOGY",question:"Can local agents coordinate?",title:"Coordination",variables:["agent count","coverage"],experiment:"Run a grid exploration",caveat:"Synthetic grid model only"};
 const outputs=runSpecialistCouncil(signal);
 assert.equal(outputs.length,4);
 assert.deepEqual(outputs.map(x=>x.id),["scout","systems","skeptic","builder"]);
 assert.ok(outputs[1].text.includes(outputs[0].text));
 assert.ok(outputs[2].text.includes(outputs[0].text));
 assert.ok(outputs[2].text.includes(outputs[1].text));
 assert.ok(outputs[3].text.includes(outputs[0].text));
 assert.ok(outputs[3].text.includes(outputs[2].text));
 assert.ok(SPECIALIST_ROLES.every(x=>x.fallback));
 assert.throws(()=>runSpecialistCouncil(null),/signal and specialist/);
});

test("discovery parser rejects HTML error pages and unbounded item limits",()=>{
 const source=DISCOVERY_FEEDS[0];
 assert.throws(()=>parseDiscoveryFeed("<html>rate limited</html>",source),/not RSS\/Atom XML/);
 assert.throws(()=>parseDiscoveryFeed("<rss></rss>",source,{limit:1000}),/limit must be/);
});

test("CSV serializer neutralizes formula-like untrusted text without altering numeric values",()=>{
 const csv=toCsv([["text","number"],["=SUM(1,2)",-3],["@cmd","42"]]);
 assert.ok(csv.includes('"\'=SUM(1,2)"'));
 assert.ok(csv.includes('"-3"'));
 assert.ok(csv.includes('"\'@cmd"'));
});

test("shared research ledger has public issue intake, read-only listing and safe rendering entry points",async()=>{
 const html=await readFile("index.html","utf8");
 const module=await readFile("research-community.js","utf8");
 for(const id of ["research-community","research-community-status","research-community-list","refresh-research-community"])assert.ok(html.includes('id="'+id+'"'),"missing "+id);
 assert.ok(html.includes('src="research-community.js"'));
 assert.ok(module.includes("textContent"));
 assert.ok(module.includes("pull_request"));
 assert.ok(module.includes("research-submission"));
 assert.ok(module.includes("AbortSignal.timeout"));
 assert.ok(!module.includes("innerHTML"));
});
test("research records keep observed, synthetic and unknown data classes separate",()=>{
 const base={schemaVersion:"1.0.0",recordId:"FS-REC-001",fieldId:"ai",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"ESTABLISHED",evidenceStatus:"SOURCE_CHECKED",statement:"Example research record",sources:[{title:"Primary source",url:"https://example.org/data"}],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:true,isSynthetic:false},limitations:["Illustrative test fixture."]};
 assert.equal(validateResearchRecord({...base,dataStatus:"OBSERVED"}),true);
 const synthetic={...base,recordId:"FS-REC-002",knowledgeState:"UNMAPPED",dataStatus:"SYNTHETIC",evidenceStatus:"UNREVIEWED",sources:[],provenance:{inputRecordIds:[],assumptions:["Toy scenario"],isRealObservation:false,isSynthetic:true,method:"Seeded teaching model",modelVersion:"1.0",seed:"fixture-1",generatedAt:"2026-11-30T00:00:00.000Z"}};
 assert.equal(validateResearchRecord(synthetic),true);
 assert.equal(validateResearchRecord({...base,dataStatus:"OBSERVED",provenance:{...base.provenance,isRealObservation:false,isSynthetic:true}}),false);
 const unknown={...base,recordId:"FS-REC-003",knowledgeState:"KNOWN_UNKNOWN",dataStatus:"UNKNOWN",evidenceStatus:"UNREVIEWED",sources:[],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:false,isSynthetic:false,unknownReason:"No reliable observation available."}};
 assert.equal(validateResearchRecord(unknown),true);
});
test("derived and imputed research records require lineage and method",()=>{
 const record={schemaVersion:"1.0.0",recordId:"FS-REC-004",fieldId:"energy",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"ESTABLISHED",dataStatus:"DERIVED",evidenceStatus:"UNREVIEWED",statement:"Calculated result",sources:[],provenance:{inputRecordIds:["FS-OBS-001"],assumptions:[],isRealObservation:false,isSynthetic:false,method:"Mean of input observations"},limitations:[]};
 assert.equal(validateResearchRecord(record),true);
 assert.equal(validateResearchRecord({...record,dataStatus:"IMPUTED"}),false);
 assert.equal(validateResearchRecord({...record,dataStatus:"IMPUTED",provenance:{...record.provenance,assumptions:["Missing at random assumption"]}}),true);
});

test("discovery parser rejects insecure HTTP RDF item URLs",()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 const xml='<rdf:RDF><item rdf:about="http://arxiv.org/abs/2601.01011"><title>ArXiv RDF example</title><dc:date>2026-11-30T04:00:00Z</dc:date><description>Research abstract.</description></item></rdf:RDF>';
 const items=parseDiscoveryFeed(xml,source);
 assert.equal(items.length,0);
});

test("Atom feed parser falls back to a trusted canonical entry ID when link is omitted",()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 const xml='<feed><entry><id>http://arxiv.org/abs/2601.01012</id><title>Quantum entry ID fallback</title><published>2026-11-30T04:00:00Z</published><summary>Example.</summary></entry><entry><id>https://arxiv.org/abs/2601.01013</id><title>Secure entry ID</title><published>2026-11-30T04:00:00Z</published><summary>Example.</summary></entry></feed>';
 const items=parseDiscoveryFeed(xml,source);
 assert.equal(items.length,1);
 assert.equal(items[0].url,"https://arxiv.org/abs/2601.01013");
});

test("discovery history merge rejects unknown source identities and unapproved hosts",()=>{
 const items=mergeDiscoveryItems([
  {id:"trusted",sourceId:"arxiv-frontier",url:"https://arxiv.org/abs/10",title:"Trusted"},
  {id:"unapproved-host",sourceId:"arxiv-frontier",url:"https://evil.example/paper",title:"Unapproved"},
  {id:"unknown-source",sourceId:"made-up-source",url:"https://arxiv.org/abs/11",title:"Unknown source"}
 ],[],{limit:10});
 assert.deepEqual(items.map(item=>item.id),["trusted"]);
});
test("discovery merge deduplicates canonical URLs and prefers fresh source metadata",()=>{
 const fresh=[{id:"new:https://arxiv.org/abs/1",sourceId:"arxiv-frontier",url:"https://arxiv.org/abs/1",title:"Updated title",publishedAt:"2026-11-30T00:00:00Z"}];
 const old=[{id:"old:https://arxiv.org/abs/1",sourceId:"arxiv-frontier",url:"https://arxiv.org/abs/1",title:"Old title",publishedAt:"2026-11-29T00:00:00Z"},{id:"old:https://nasa.gov/a",sourceId:"nasa",url:"https://www.nasa.gov/a",title:"NASA item",publishedAt:"2026-11-28T00:00:00Z"}];
 const merged=mergeDiscoveryItems(fresh,old,{limit:10});
 assert.equal(merged.length,2);
 assert.equal(merged.find(x=>x.url==="https://arxiv.org/abs/1").title,"Updated title");
 assert.equal(merged[0].title,"Updated title");
 assert.throws(()=>mergeDiscoveryItems({},[]),/collections must be arrays/);
});

test("combined arXiv research feed is one bounded multi-category API request",()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 assert.ok(source);
 const url=new URL(source.url);
 assert.equal(url.hostname,"export.arxiv.org");
 assert.equal(url.searchParams.get("max_results"),"50");
 const query=url.searchParams.get("search_query");
 for(const category of ["cs.AI","cs.RO","quant-ph"])assert.ok(query.includes(category));
});

test("discovery collector retains the full 50-item arXiv retrieval window",async()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 const entries=Array.from({length:35},(_,i)=>'<entry><id>https://arxiv.org/abs/2611.'+String(i).padStart(5,"0")+'</id><title>Research lead '+i+'</title><published>2026-11-30T04:00:00Z</published><summary>Abstract '+i+'</summary></entry>').join("");
 const snapshot=await fetchDiscoveryFeeds({sources:[source],fetchImpl:async()=>({ok:true,text:async()=>'<?xml version="1.0"?><feed>'+entries+'</feed>'})});
 assert.equal(snapshot.items.length,35);
 assert.equal(snapshot.sources[0].itemCount,35);
});

test("arXiv feed collection caps an oversized response at the configured 50 entries",async()=>{
 const source=DISCOVERY_FEEDS.find(x=>x.id==="arxiv-frontier");
 const entries=Array.from({length:55},(_,i)=>'<entry><id>https://arxiv.org/abs/2611.'+String(i).padStart(5,"0")+'</id><title>Research lead '+i+'</title><published>2026-11-30T04:00:00Z</published><summary>Abstract '+i+'</summary></entry>').join("");
 const snapshot=await fetchDiscoveryFeeds({sources:[source],fetchImpl:async()=>({ok:true,text:async()=>'<?xml version="1.0"?><feed>'+entries+'</feed>'})});
 assert.equal(snapshot.items.length,50);
 assert.equal(snapshot.sources[0].itemCount,50);
});


test("research records reject invalid timestamps, missing observed sources and contradictory provenance",()=>{
 const base={schemaVersion:"1.0.0",recordId:"FS-REC-101",fieldId:"ai",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"ESTABLISHED",dataStatus:"OBSERVED",evidenceStatus:"UNREVIEWED",statement:"A sourced observation",sources:[{title:"Primary source",url:"https://example.org/data"}],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:true,isSynthetic:false},limitations:["Coverage is limited."]};
 assert.equal(validateResearchRecord(base),true);
 assert.equal(validateResearchRecord({...base,createdAt:"not-a-date"}),false);
 assert.equal(validateResearchRecord({...base,sources:[]}),false);
 assert.equal(validateResearchRecord({...base,provenance:{...base.provenance,isSynthetic:true}}),false);
 assert.equal(validateResearchRecord({...base,sources:[{title:"Credential URL",url:"https://user:pass@example.org/data"}]}),false);
});

test("agent task validator enforces all declared permission and evidence policy fields",()=>{
 const task=createAgentTask({taskId:"FS-TASK-101",fieldId:"ai",objective:"Inspect benchmark limitations"});
 assert.equal(validateAgentTask({...task,permissions:{...task.permissions,network:"unrestricted"} }),false);
 assert.equal(validateAgentTask({...task,evidencePolicy:{...task.evidencePolicy,unknownAllowed:false}}),false);
 assert.equal(validateAgentTask({...task,evidencePolicy:{...task.evidencePolicy,claimsRequireSources:false}}),false);
});

test("World Bank explorer renders descriptive trend analysis and keeps CSV and JSON exports distinct",async()=>{
 const html=await readFile("index.html","utf8");
 const module=await readFile("data-explorer.js","utf8");
 assert.ok(html.includes('id="export-data-json"'));
 assert.ok(html.includes('id="export-data-csv"'));
 assert.ok(module.includes("analyzeAnnualSeries"));
 assert.ok(module.includes("renderTrend"));
 assert.ok(module.includes("text/csv;charset=utf-8"));
 assert.ok(module.includes("application/json"));
});


test("research notebook is wired to provenance validation and local-only persistence",async()=>{
 const html=await readFile("index.html","utf8");
 const module=await readFile("research-notebook.js","utf8");
 const contracts=await readFile("scripts/lib/research-notebook.mjs","utf8");
 for(const id of ["research-record-form","research-data-status","research-statement","research-sources","research-method","research-assumptions","research-unknown-reason","export-research-records","research-record-list"])assert.ok(html.includes('id="'+id+'"'),"missing "+id);
 assert.ok(html.includes('src="research-notebook.js"'));
 assert.ok(module.includes("validateResearchRecord"));
 assert.ok(module.includes("localStorage"));
 assert.ok(module.includes("application/json"));
 assert.ok(module.includes("Source links are references only"));
 assert.ok(module.includes("parseResearchSources"));
 assert.ok(contracts.includes("parseResearchSources"));
 assert.ok(contracts.includes("must use a safe HTTPS URL"));
 assert.ok(module.includes("import-research-records"));
 assert.ok(contracts.includes("records.every(validateResearchRecord)"));
 assert.ok(html.includes('id="import-research-records"'));
});


test("research source parser supports multiple bounded HTTPS sources and optional types",()=>{
 const sources=parseResearchSources("Primary dataset | https://data.example.org/series | dataset\nPaper | https://example.org/paper");
 assert.equal(sources.length,2);
 assert.equal(sources[0].sourceType,"dataset");
 assert.equal(sources[1].sourceType,"unspecified");
 assert.throws(()=>parseResearchSources("Unsafe | javascript:alert(1)"),/safe HTTPS/);
 assert.throws(()=>parseResearchSources("Credential URL | https://user:pass@example.org/data"),/safe HTTPS/);
 assert.throws(()=>parseResearchSources("Duplicate A | https://example.org/a\nDuplicate B | https://example.org/a"),/Duplicate source/);
 assert.throws(()=>parseResearchSources("Malformed | https://example.org | dataset | extra"),/optional source type/);
 assert.throws(()=>parseResearchSources(Array(21).fill("S | https://example.org/").join("\n")),/at most 20/);
});

test("research backup validation rejects malformed or oversized collections atomically",()=>{
 const record={schemaVersion:"1.0.0",recordId:"FS-REC-201",fieldId:"ai",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"ESTABLISHED",dataStatus:"OBSERVED",evidenceStatus:"UNREVIEWED",statement:"A sourced observation",sources:[{title:"Primary source",url:"https://example.org/data"}],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:true,isSynthetic:false},limitations:["Limited coverage."]};
 assert.equal(validateResearchBackup({records:[record]}).valid,true);
 assert.equal(validateResearchBackup({records:[record,{...record,recordId:"bad id"}]}).valid,false);
 assert.equal(validateResearchBackup({records:[record,record]},{maxRecords:1}).valid,false);
 assert.equal(validateResearchBackup({unexpected:[]}).valid,false);
});

test("research record merge deduplicates by ID and only accepts validated records",()=>{
 const base={schemaVersion:"1.0.0",recordId:"FS-REC-202",fieldId:"energy",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"ESTABLISHED",dataStatus:"OBSERVED",evidenceStatus:"UNREVIEWED",statement:"Original",sources:[{title:"Source",url:"https://example.org/source"}],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:true,isSynthetic:false},limitations:[]};
 const updated={...base,statement:"Updated statement"};
 const merged=mergeResearchRecords([base],[updated]);
 assert.equal(merged.length,1);
 assert.equal(merged[0].statement,"Updated statement");
 assert.throws(()=>mergeResearchRecords([base],[{...updated,dataStatus:"SYNTHETIC"}]),/validated research records/);
});


test("mission arcade achievements unlock once and award permanent XP",()=>{
 const signal={id:"FS-1",domain:"ROBOTICS",question:"Can local robots coordinate?",title:"Coordination",variables:["agent count","coverage"],experiment:"Run a bounded grid trial",caveat:"Synthetic grid model only"};
 const state={achievements:[],agentReports:[{signalId:"FS-1",outputs:runSpecialistCouncil(signal)}],blueprints:[],events:[],evidence:[],missions:[],exportCount:0};
 const first=evaluateAchievements(state);
 assert.deepEqual(first.unlocked.map(x=>x.id),["first-scan"]);
 assert.equal(first.xpAwarded,15);
 state.achievements.push(...first.unlocked.map(x=>x.id));
 assert.equal(evaluateAchievements(state).unlocked.length,0);
 assert.equal(getAchievementStatus(state).length,ARCADE_ACHIEVEMENTS.length);
 assert.equal(getAchievementStatus(state).find(x=>x.id==="first-scan").unlocked,true);
});

test("mission arcade refuses partial, renamed, duplicate and mismatched council reports",()=>{
 const signal={id:"FS-2",domain:"ROBOTICS",question:"Can local robots coordinate?",title:"Coordination",variables:["agent count"],experiment:"Run a bounded grid trial",caveat:"Synthetic grid model only"};
 const complete=runSpecialistCouncil(signal);
 const base={achievements:[],blueprints:[],events:[],evidence:[],missions:[],exportCount:0};
 const report=outputs=>({signalId:signal.id,outputs});
 for(const outputs of [complete.slice(0,3),[...complete.slice(0,3),complete[0]],[...complete.slice(0,3),{...complete[3],id:"external",name:"UNREGISTERED / ROLE"}],complete.map((item,index)=>index===0?{...item,title:"Renamed role"}:item)]) {
  assert.deepEqual(evaluateAchievements({...base,agentReports:[report(outputs)]}).unlocked,[]);
 }
 assert.deepEqual(evaluateAchievements({...base,agentReports:[report(complete)]}).unlocked.map(item=>item.id),["first-scan"]);
 assert.deepEqual(evaluateAchievements({...base,agentReports:[report(complete)]}).xpAwarded,15);
 assert.deepEqual(evaluateAchievements({...base,agentReports:[{...report(complete),signalId:" " }]}).unlocked,[]);
});

test("mission arcade rewards reflect design, testing and critical evidence milestones",()=>{
 const blueprint={components:[{},{},{},{}],connections:[{relation:"cross-link"}],tests:3};
 const state={achievements:[],agentReports:[],blueprints:[blueprint],events:Array(10).fill({}),evidence:[{relation:"challenges"}],missions:["scan","prototype","discover"],exportCount:1};
 const result=evaluateAchievements(state);
 const ids=result.unlocked.map(x=>x.id);
 for(const id of ["blueprint-maker","modular-architect","system-integrator","stress-tester","iterative-researcher","evidence-curator","critical-skeptic","archive-keeper","cycle-complete","world-backup"])assert.ok(ids.includes(id),id);
 assert.ok(result.xpAwarded>200);
});


test("technology graph has one safe coordinate for every catalog field",()=>{
 assert.equal(validateTechnologyGraphPositions(),true);
 assert.deepEqual(Object.keys(TECHNOLOGY_GRAPH_POSITIONS).sort(),TECHNOLOGY_FIELDS.map(field=>field.id).sort());
 assert.equal(validateTechnologyGraphPositions(TECHNOLOGY_FIELDS,{...TECHNOLOGY_GRAPH_POSITIONS,biotech:undefined}),false);
 assert.equal(validateTechnologyGraphPositions(TECHNOLOGY_FIELDS,{...TECHNOLOGY_GRAPH_POSITIONS,unknown:[100,100]}),false);
 assert.equal(validateTechnologyGraphPositions(TECHNOLOGY_FIELDS,{...TECHNOLOGY_GRAPH_POSITIONS,biotech:[900,900]}),false);
});


test("discovery network connects only explicit field, archive and user-record relationships",()=>{
 const fields=[
  {id:"ai",short:"AI",name:"Artificial intelligence",connections:[{fieldId:"robotics",relationship:"conceptual",reason:"Shared planning methods."}]},
  {id:"robotics",short:"ROBOTICS",name:"Robotics",connections:[{fieldId:"ai",relationship:"conceptual",reason:"Shared planning methods."}]}
 ];
 const record={schemaVersion:"1.0.0",recordId:"FS-REC-GRAPH1",fieldId:"ai",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"KNOWN_UNKNOWN",dataStatus:"OBSERVED",evidenceStatus:"UNREVIEWED",statement:"A research question with an attached source",sources:[{title:"Dataset source",url:"https://example.org/dataset"},{title:"Paper source",url:"https://example.org/paper"}],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:true,isSynthetic:false},limitations:["Source content has not been independently checked."]};
 const graph=buildDiscoveryNetwork({technologyFields:fields,archiveItems:[{id:"FS-1",title:"Daily signal",domain:"AI SYSTEMS"}],researchRecords:[record]});
 assert.equal(graph.summary.fields,2);
 assert.equal(graph.summary.signals,1);
 assert.equal(graph.summary.domains,1);
 assert.equal(graph.summary.researchRecords,1);
 assert.equal(graph.summary.sources,2);
 assert.equal(graph.summary.conceptualLinks,1);
 assert.equal(graph.summary.classificationLinks,1);
 assert.equal(graph.summary.recordFieldLinks,1);
 assert.equal(graph.summary.sourceLinks,2);
 assert.ok(graph.edges.every(edge=>["CONCEPTUAL_FIELD_LINK","CLASSIFIED_AS","RECORDED_IN_FIELD","CITES_USER_SOURCE"].includes(edge.type)));
 assert.ok(graph.edges.some(edge=>edge.type==="CITES_USER_SOURCE"&&edge.label.includes("not independently verified")));
});

test("discovery network rejects invalid records, unknown field links and oversized graph limits",()=>{
 const fields=[{id:"ai",name:"AI",short:"AI",connections:[]}];
 const invalid={recordId:"invalid"};
 const graph=buildDiscoveryNetwork({technologyFields:fields,researchRecords:[invalid],archiveItems:[null,{id:"FS-2",domain:"!!!"}]});
 assert.equal(graph.summary.researchRecords,0);
 assert.equal(graph.summary.recordFieldLinks,0);
 assert.throws(()=>buildDiscoveryNetwork({limits:{archive:101}}),/Invalid graph limit/);
 assert.throws(()=>buildDiscoveryNetwork({archiveItems:"not-an-array"}),/arrays/);
});


test("unified discovery graph is connected to the app and local notebook lifecycle",async()=>{
 const app=await readFile("app.js","utf8"),html=await readFile("index.html","utf8"),notebook=await readFile("research-notebook.js","utf8");
 assert.ok(app.includes("buildDiscoveryNetwork"));
 assert.ok(app.includes("future-signal:research-updated"));
 assert.ok(app.includes("knowledge-graph-details"));
 assert.ok(html.includes('id="knowledge-graph-details"'));
 assert.ok(html.includes('height="540"'));
 assert.ok(notebook.includes("FUTURE_SIGNAL_RESEARCH_RECORDS=records.slice()"));
 assert.ok(notebook.includes('new Event("future-signal:research-updated")'));
});


test("daily workflow verifies code pushes without publishing extra daily signals",async()=>{
 const workflow=await readFile(".github/workflows/daily-signal.yml","utf8");
 const discoveryWorkflow=await readFile(".github/workflows/discoveries.yml","utf8");
 for(const path of ["app.js","universe.js","data-explorer.js","technology-universe.js","research-notebook.js","styles.css","index.html"])assert.ok(workflow.includes('"'+path+'"'),"missing workflow path filter for "+path);
 assert.ok(workflow.includes("node-version: 22"),"daily workflow must use the supported Node 22 runtime");
 assert.ok(discoveryWorkflow.includes("node-version: 22"),"discovery workflow must use the same Node 22 runtime");
 assert.equal(workflow.split("if: github.event_name == 'schedule' || github.event_name == 'workflow_dispatch'").length-1,2,"generation and publication must run only on schedule or manual dispatch");
 assert.ok(workflow.includes("Run automated regression tests"),"daily workflow must run the regression suite before generation");
});


test("specialist council emits structured role deliverables and a non-validation completeness gate",()=>{
 const signal={domain:"ROBOTICS",question:"Can local robots coordinate?",title:"Coordination",variables:["agent count","coverage"],experiment:"Run a bounded grid trial",caveat:"Synthetic grid model only"};
 const outputs=runSpecialistCouncil(signal);
 assert.deepEqual(outputs.map(item=>item.handoffFrom),[[],["scout"],["scout","systems"],["scout","systems","skeptic"]]);
 assert.equal(outputs[0].deliverable.kind,"FRONTIER_MAP");
 assert.equal(outputs[1].deliverable.kind,"SYSTEMS_MAP");
 assert.equal(outputs[2].deliverable.kind,"FALSIFICATION_PLAN");
 assert.equal(outputs[3].deliverable.kind,"CONTROLLED_TEST");
 assert.ok(outputs[3].deliverable.requiredEvidence.length>=2);
 const quality=evaluateCouncilCompleteness(signal,outputs);
 assert.equal(quality.status,"STRUCTURE_COMPLETE_NOT_VALIDATED");
 assert.equal(quality.passed,quality.total);
 assert.ok(quality.note.includes("does not validate"));
 const incomplete=evaluateCouncilCompleteness({...signal,variables:[]},outputs);
 assert.equal(incomplete.status,"NEEDS_INPUT");
 assert.equal(incomplete.checks.find(check=>check.id==="variables").passed,false);
});

test("specialist council rejects duplicate role identifiers and oversized role lists",()=>{
 const duplicate=[SPECIALIST_ROLES[0],{...SPECIALIST_ROLES[0]}];
 assert.throws(()=>runSpecialistCouncil({title:"Question"},duplicate),/unique id/);
 assert.throws(()=>runSpecialistCouncil({title:"Question"},Array(9).fill(SPECIALIST_ROLES[0])),/one to eight/);
});


test("agent council quality gate is visible and saved with local council reports",async()=>{
 const html=await readFile("index.html","utf8"),universe=await readFile("universe.js","utf8"),docs=await readFile("docs/AGENT_COUNCIL.md","utf8");
 assert.ok(html.includes('id="council-quality"'));
 assert.ok(universe.includes("evaluateCouncilCompleteness"));
 assert.ok(universe.includes("outputs,quality"));
 assert.ok(universe.includes("o.deliverable.points.map"));
 assert.ok(docs.includes("STRUCTURE_COMPLETE_NOT_VALIDATED"));
});


test("browser smoke suite covers core flows and separate CSV/JSON downloads",async()=>{
 const smoke=await readFile("scripts/browser-smoke.mjs","utf8"),workflow=await readFile(".github/workflows/verify.yml","utf8");
 for(const selector of ["#technology-network .technology-node","#run-council","#run-sim","#export-results","#export-experiment-json","#research-record-form","#import-research-records","#export-world"])assert.ok(smoke.includes(selector),selector);
 assert.ok(smoke.includes("suggestedFilename()"));
 assert.ok(smoke.includes("pageErrors"));
 assert.ok(workflow.includes("node scripts/browser-smoke.mjs"));
 assert.ok(workflow.includes("playwright@1.61.0"));
});


test("world backup validation rejects malformed and oversized imports",()=>{
 const valid={product:"FUTURE//SIGNAL",schemaVersion:2,exportedAt:"2026-12-10T09:00:00.000Z",world:{xp:50,exportCount:1,blueprints:[],events:[],missions:[],evidence:[],agentReports:[],achievements:[]}};
 assert.equal(validateWorldBackup(valid).valid,true);
 assert.equal(validateWorldBackup({...valid,world:{...valid.world,events:Array(31).fill({})}}).valid,false);
 assert.equal(validateWorldBackup({...valid,world:{...valid.world,xp:Infinity}}).valid,false);
 assert.equal(validateWorldBackup({...valid,product:"OTHER"}).valid,false);
});

test("world state normalization safely drops malformed records and preserves valid bounded data",()=>{
 const catalog={network:[{id:"node",label:"Node"},{id:"link",label:"Link"}]};
 const state=normalizeWorldState({
  xp:1e20,missionCycle:"2026-12-10",missions:["scan","unknown"],
  blueprints:[{id:"BP-1",name:"Safe blueprint",type:"network",components:[{instanceId:"a",moduleId:"node"},{instanceId:"b",moduleId:"link"}],connections:[{from:"a",to:"b",relation:"depends-on"},{from:"a",to:"missing",relation:"cross-link"}],tests:999999,lastScore:120,lastDelta:-150},null],
  events:[null,{date:"2026-12-10",text:"Valid event"},{date:4,text:"bad"}],
  evidence:[{id:"EV-1",title:"Source",url:"https://example.org/paper",type:"preprint",relation:"supports",signalId:"FS-001"},{id:"EV-2",title:"Unsafe",url:"https://user:pass@example.org",type:"preprint",relation:"supports",signalId:"FS-001"}],
  agentReports:[{signalId:"FS-001",outputs:[{name:"NOVA",title:"Scout",text:"Safe"},{name:"Broken"}]}],
  achievements:["first-scan","unknown"],exportCount:2
 },{today:"2026-12-10",catalog,achievementIds:["first-scan"],missionIds:["scan"]});
 assert.equal(state.xp,1_000_000_000);
 assert.deepEqual(state.missions,["scan"]);
 assert.equal(state.blueprints.length,1);
 assert.equal(state.blueprints[0].connections.length,1);
 assert.equal(state.blueprints[0].tests,10000);
 assert.equal(state.blueprints[0].lastScore,null);
 assert.equal(state.blueprints[0].lastDelta,null);
 assert.equal(state.events.length,1);
 assert.equal(state.evidence.length,1);
 assert.equal(state.agentReports[0].outputs.length,1);
 assert.equal(state.agentReports[0].outputs[0].id,undefined);
 const validCouncil=runSpecialistCouncil({id:"FS-VALID",domain:"ROBOTICS",question:"Can robots coordinate?",title:"Coordination",variables:["agents"],experiment:"Run a bounded test",caveat:"Synthetic"});
 const normalized=normalizeWorldState({...state,agentReports:[{signalId:"FS-VALID",outputs:validCouncil}]},{today:"2026-12-10",catalog,achievementIds:["first-scan"],missionIds:["scan"]});
 assert.equal(normalized.agentReports[0].outputs.length,SPECIALIST_ROLES.length);
 assert.equal(normalized.agentReports[0].outputs[0].id,SPECIALIST_ROLES[0].id);
 assert.equal(normalized.agentReports[0].outputs[0].name,SPECIALIST_ROLES[0].name);
 assert.deepEqual(state.achievements,["first-scan"]);
});


test("agent exchange rejects credential-bearing URLs, malformed timestamps, oversized collections and undeclared fields",()=>{
 const task=createAgentTask({taskId:"FS-TASK-SEC1",fieldId:"ai",objective:"Review source trust boundaries"});
 assert.equal(validateAgentTask(task),true);
 assert.equal(validateAgentTask({...task,createdAt:"yesterday"}),false);
 assert.equal(validateAgentTask({...task,extra:"not in schema"}),false);
 assert.equal(validateAgentTask({...task,expectedOutput:Array(21).fill("summary")}),false);
 const result={schema:RESULT_SCHEMA,schemaVersion:"1.0.0",resultId:"FS-RESULT-SEC1",taskId:"FS-TASK-SEC1",generatedAt:"2026-12-11T00:00:00.000Z",agent:"External agent",status:"partial",summary:"A bounded result.",findings:[{claim:"A sourced claim.",claimType:"observed",sourceUrls:["https://example.org/paper"]}],limitations:["Independent review remains necessary."],permissions:{externalActionsTaken:false}};
 assert.equal(validateAgentResult(result,{taskId:task.taskId}),true);
 assert.equal(validateAgentResult({...result,findings:[{...result.findings[0],sourceUrls:["https://user:pass@example.org/paper"]}]}),false);
 assert.equal(validateAgentResult({...result,findings:[{...result.findings[0],extra:"undeclared"}]}),false);
 assert.equal(validateAgentResult({...result,generatedAt:"not-a-date"}),false);
 assert.equal(validateAgentResult({...result,limitations:Array(101).fill("limit")}),false);
 assert.equal(validateAgentResult({...result,extra:"undeclared"}),false);
});


test("research record validation rejects undeclared fields, duplicate sources and oversized provenance",()=>{
 const base={schemaVersion:"1.0.0",recordId:"FS-REC-SEC1",fieldId:"ai",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"ESTABLISHED",dataStatus:"OBSERVED",evidenceStatus:"UNREVIEWED",statement:"A bounded sourced observation",sources:[{title:"Source",url:"https://example.org/data"}],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:true,isSynthetic:false},limitations:[]};
 assert.equal(validateResearchRecord(base),true);
 assert.equal(validateResearchRecord({...base,unexpected:"extra"}),false);
 assert.equal(validateResearchRecord({...base,sources:[...base.sources,...base.sources]}),false);
 assert.equal(validateResearchRecord({...base,sources:Array(21).fill(base.sources[0])}),false);
 assert.equal(validateResearchRecord({...base,limitations:Array(101).fill("limit")}),false);
 assert.equal(validateResearchRecord({...base,provenance:{...base.provenance,extra:"unexpected"}}),false);
 assert.equal(validateResearchRecord({...base,provenance:{...base.provenance,inputRecordIds:Array(101).fill("FS-INPUT-001")}}),false);
 assert.equal(validateResearchRecord({...base,sources:[{title:"Credential URL",url:"https://user:pass@example.org/data"}]}),false);
});

test("research backup rejects duplicate IDs and merge keeps the configured retention bound",()=>{
 const record={schemaVersion:"1.0.0",recordId:"FS-REC-BOUND1",fieldId:"ai",createdAt:"2026-11-30T00:00:00.000Z",knowledgeState:"ESTABLISHED",dataStatus:"OBSERVED",evidenceStatus:"UNREVIEWED",statement:"Observation",sources:[{title:"Source",url:"https://example.org/data"}],provenance:{inputRecordIds:[],assumptions:[],isRealObservation:true,isSynthetic:false},limitations:[]};
 assert.equal(validateResearchBackup({records:[record,record]}).valid,false);
 const records=Array.from({length:3},(_,i)=>({...record,recordId:"FS-REC-BOUND"+i}));
 assert.deepEqual(mergeResearchRecords([],records,{limit:2}).map(x=>x.recordId),["FS-REC-BOUND1","FS-REC-BOUND2"]);
 assert.throws(()=>mergeResearchRecords([],records,{limit:0}),/limit must be/);
});
