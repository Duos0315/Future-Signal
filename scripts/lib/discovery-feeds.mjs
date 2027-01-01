import { readAndVerifyFeedResponse } from "./source-verification.mjs";
const ENTITIES={"amp":"&","lt":"<","gt":">","quot":'"',"apos":"'","nbsp":" "};
export const DISCOVERY_FEEDS=[
{id:"arxiv-frontier",name:"arXiv — AI, Robotics and Quantum",kind:"research-preprint-feed",url:"https://export.arxiv.org/api/query?search_query=cat:cs.AI%20OR%20cat:cs.RO%20OR%20cat:quant-ph&start=0&max_results=50&sortBy=submittedDate&sortOrder=descending",hosts:["arxiv.org","export.arxiv.org"],note:"Preprints across AI, robotics and quantum physics; not necessarily peer reviewed."},
{id:"nasa",name:"NASA — News",kind:"official-agency-news",url:"https://www.nasa.gov/feed/",hosts:["nasa.gov","www.nasa.gov"],note:"Agency news; not a substitute for the underlying scientific paper or dataset."},
{id:"nist",name:"NIST — News",kind:"official-agency-news",url:"https://www.nist.gov/news-events/news/rss.xml",hosts:["nist.gov","www.nist.gov"],note:"Agency news; check linked technical publications for research claims."}
];
export function decodeXml(value=""){
 return String(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g," ").replace(/&#(x[0-9a-f]+|[0-9]+);/gi,(_,n)=>{const code=n[0].toLowerCase()==="x"?parseInt(n.slice(1),16):parseInt(n,10);try{return String.fromCodePoint(code);}catch{return "";}}).replace(/&([a-z]+);/gi,(m,n)=>Object.prototype.hasOwnProperty.call(ENTITIES,n.toLowerCase())?ENTITIES[n.toLowerCase()]:m).replace(/\s+/g," ").trim();
}
function tagValue(block,name){const match=block.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)<\\/"+name+">","i"));return match?decodeXml(match[1]):"";}
function linkValue(block,attributes=""){
 const atom=block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);if(atom)return atom[1].trim();
 const rdf=attributes.match(/\brdf:about=["']([^"']+)["']/i);if(rdf)return rdf[1].trim();
 const about=attributes.match(/\babout=["']([^"']+)["']/i);if(about)return about[1].trim();
 return tagValue(block,"link")||tagValue(block,"id")||tagValue(block,"guid");
}
export function parseDiscoveryFeed(xml,source,{limit=30}={}){
 if(typeof xml!=="string"||xml.length>5_000_000)throw new TypeError("Feed must be a bounded XML string");
 if(!source||!source.id||!Array.isArray(source.hosts)||!source.hosts.length)throw new TypeError("A source definition is required");
 if(!Number.isInteger(limit)||limit<1||limit>100)throw new RangeError("Feed item limit must be from 1 to 100");
 if(!/<(?:rss|feed|rdf:RDF)\b/i.test(xml))throw new Error("Feed response is not RSS/Atom XML");
 const blocks=[...xml.matchAll(/<(item|entry)\b([^>]*)>([\s\S]*?)<\/\1>/gi)].map(m=>({attributes:m[2],content:m[3]}));
 const items=[];
 for(const entry of blocks){
  const block=entry.content;
  const title=tagValue(block,"title"),rawLink=linkValue(block,entry.attributes),published=tagValue(block,"pubDate")||tagValue(block,"published")||tagValue(block,"updated")||tagValue(block,"dc:date"),summary=tagValue(block,"description")||tagValue(block,"summary")||tagValue(block,"content");
  let url;try{url=new URL(rawLink);}catch{continue;}
  if(url.protocol!=="https:"||url.username||url.password||url.port||!source.hosts.includes(url.hostname)||!title)continue;
  const publishedAt=published&&!Number.isNaN(Date.parse(published))?new Date(published).toISOString():null;
  const id=source.id+":"+url.href;
  items.push({id,title:title.slice(0,500),url:url.href,publishedAt,summary:summary.slice(0,1200),sourceId:source.id,sourceName:source.name,sourceKind:source.kind,sourceNote:source.note,reviewStatus:"SOURCE_ITEM_NOT_REVIEWED",dataStatus:"EXTERNAL_SOURCE_METADATA"});
 }
 return items.sort((a,b)=>(b.publishedAt||"").localeCompare(a.publishedAt||"")).slice(0,limit);
}
export async function fetchDiscoveryFeeds({sources=DISCOVERY_FEEDS,fetchImpl=globalThis.fetch,now=()=>new Date().toISOString(),timeoutMs=12000}={}){
 if(typeof fetchImpl!=="function")throw new TypeError("A Fetch-compatible function is required");
 const results=await Promise.all(sources.map(async source=>{
  try{
   const response=await fetchImpl(source.url,{headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml"},redirect:"follow",cache:"no-store",signal:AbortSignal.timeout(timeoutMs)});
   if(!response||!response.ok)throw new Error("HTTP "+(response?.status||"request failed"));
   const retrievedAt=now();
   const verified=await readAndVerifyFeedResponse(response,source,{retrievedAt});
   const items=parseDiscoveryFeed(verified.text,source,{limit:50}).map(item=>({...item,sourceIntegrity:verified.integrity}));
   return {sourceId:source.id,status:"ok",items,integrity:verified.integrity};
  }catch(error){return {sourceId:source.id,status:"unavailable",error:String(error?.message||error).slice(0,240),items:[]};}
 }));
 const successful=results.filter(x=>x.status==="ok");
 if(!successful.length)throw new Error("All discovery feeds were unavailable; existing published data was not changed");
 const retrievedAt=now(),items=successful.flatMap(x=>x.items);
 return {schemaVersion:1,generatedAt:retrievedAt,retrievedAt,notice:"These are source-linked discovery leads, not verified discoveries. Preprints may not be peer reviewed. Review the original source before relying on any claim.",sources:results.map(({sourceId,status,error,items,integrity})=>({sourceId,status,error:error||null,itemCount:items.length,integrity:integrity||null})),items:items.sort((a,b)=>(b.publishedAt||"").localeCompare(a.publishedAt||"")).slice(0,100)};
}

export function mergeDiscoveryItems(freshItems=[],previousItems=[],{limit=100}={}){
 if(!Array.isArray(freshItems)||!Array.isArray(previousItems))throw new TypeError("Discovery item collections must be arrays");
 if(!Number.isInteger(limit)||limit<1||limit>500)throw new RangeError("Discovery merge limit must be from 1 to 500");
 const merged=new Map();
 for(const item of [...freshItems,...previousItems]){
  if(!item||typeof item!=="object")continue;
  let key=item.url||item.id;
  if(typeof key!=="string"||!key)continue;
  const source=DISCOVERY_FEEDS.find(candidate=>candidate.id===item.sourceId);
  if(!source)continue;
  try{const url=new URL(key);if(url.protocol!=="https:"||url.username||url.password||url.port||!source.hosts.includes(url.hostname))continue;key=url.href;}catch{continue;}
  if(!merged.has(key))merged.set(key,item);
 }
 return [...merged.values()].sort((a,b)=>(b.publishedAt||"").localeCompare(a.publishedAt||"")).slice(0,limit);
}
