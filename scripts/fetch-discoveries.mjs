import {readFile,writeFile} from "node:fs/promises";
import {fetchDiscoveryFeeds} from "./lib/discovery-feeds.mjs";
const outputPath=new URL("../data/discoveries.json",import.meta.url);
let previous={schemaVersion:1,items:[]};
try{previous=JSON.parse(await readFile(outputPath,"utf8"));}catch(error){if(error.code!=="ENOENT")throw error;}
const fresh=await fetchDiscoveryFeeds();
const byId=new Map();
for(const item of [...(fresh.items||[]),...(Array.isArray(previous.items)?previous.items:[])]){const key=item?.url||item?.id;if(item&&key&&!byId.has(key))byId.set(key,item);}
fresh.items=[...byId.values()].sort((a,b)=>(b.publishedAt||"").localeCompare(a.publishedAt||"")).slice(0,100);
await writeFile(outputPath,JSON.stringify(fresh,null,2)+"\n");
console.log("Published "+fresh.items.length+" source-linked leads from "+fresh.sources.filter(x=>x.status==="ok").length+" available feeds.");
