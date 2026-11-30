import {readFile,writeFile} from "node:fs/promises";
import {fetchDiscoveryFeeds,mergeDiscoveryItems} from "./lib/discovery-feeds.mjs";
const outputPath=new URL("../data/discoveries.json",import.meta.url);
let previous={schemaVersion:1,items:[]};
try{previous=JSON.parse(await readFile(outputPath,"utf8"));}catch(error){if(error.code!=="ENOENT")throw error;}
const fresh=await fetchDiscoveryFeeds();
fresh.items=mergeDiscoveryItems(fresh.items,Array.isArray(previous.items)?previous.items:[],{limit:100});
await writeFile(outputPath,JSON.stringify(fresh,null,2)+"\n");
console.log("Published "+fresh.items.length+" source-linked leads from "+fresh.sources.filter(x=>x.status==="ok").length+" available feeds.");
