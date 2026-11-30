import { TECHNOLOGY_FIELDS, FRONTIER_NOTICE } from "./scripts/lib/technology-catalog.mjs";
import { createAgentTask, validateAgentResult } from "./scripts/lib/agent-exchange.mjs";
import { DISCOVERY_FEEDS } from "./scripts/lib/discovery-feeds.mjs";
const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
let activeField=TECHNOLOGY_FIELDS[0],visibleFields=[...TECHNOLOGY_FIELDS];
const graphPositions={ai:[135,100],robotics:[335,72],quantum:[570,82],iot:[770,160],electronics:[610,280],nanotech:[365,290],energy:[125,275],space:[790,310]};
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderNetwork(){
 const svg=$("technology-network");if(!svg)return;svg.replaceChildren();
 const drawn=new Set();
 for(const field of TECHNOLOGY_FIELDS)for(const edge of field.connections){
  const pair=[field.id,edge.fieldId].sort().join("|");if(drawn.has(pair))continue;drawn.add(pair);
  const a=graphPositions[field.id],b=graphPositions[edge.fieldId];if(!a||!b)continue;
  const line=document.createElementNS(NS,"line");line.setAttribute("x1",a[0]);line.setAttribute("y1",a[1]);line.setAttribute("x2",b[0]);line.setAttribute("y2",b[1]);line.setAttribute("class","technology-edge");
  const title=document.createElementNS(NS,"title");title.textContent=field.name+" ↔ "+TECHNOLOGY_FIELDS.find(x=>x.id===edge.fieldId).name+": "+edge.reason;line.append(title);svg.append(line);
 }
 for(const field of TECHNOLOGY_FIELDS){
  const [x,y]=graphPositions[field.id],group=document.createElementNS(NS,"g");group.setAttribute("class","technology-node"+(field.id===activeField.id?" active":""));group.setAttribute("role","button");group.setAttribute("tabindex","0");group.setAttribute("aria-label","Explore "+field.name);
  const circle=document.createElementNS(NS,"circle");circle.setAttribute("cx",x);circle.setAttribute("cy",y);circle.setAttribute("r","35");
  const label=document.createElementNS(NS,"text");label.setAttribute("x",x);label.setAttribute("y",y+4);label.textContent=field.short;
  const title=document.createElementNS(NS,"title");title.textContent=field.name;group.append(circle,label,title);
  const choose=()=>{activeField=field;$("technology-search").value="";visibleFields=[...TECHNOLOGY_FIELDS];renderFields();renderNetwork();};
  group.addEventListener("click",choose);group.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();choose();}});svg.append(group);
 }
}
function renderFields(){
 const nav=$("technology-fields"),detail=$("technology-detail");
 $("technology-count").textContent=visibleFields.length+" / "+TECHNOLOGY_FIELDS.length+" FIELDS";nav.replaceChildren();
 for(const field of visibleFields){
  const button=document.createElement("button");button.type="button";button.className="technology-field-button"+(field.id===activeField.id?" active":"");button.setAttribute("aria-pressed",String(field.id===activeField.id));button.textContent=field.short+" · "+field.name;button.addEventListener("click",()=>{activeField=field;renderFields();renderNetwork();});nav.append(button);
 }
 if(!visibleFields.some(x=>x.id===activeField.id)&&visibleFields.length)activeField=visibleFields[0];
 if(!visibleFields.length){detail.innerHTML="<p>No matching field. Try another search term.</p>";return;}
 const field=activeField;
 detail.innerHTML='<div class="technology-detail-head"><span class="eyebrow">FIELD / '+escapeHtml(field.short)+'</span><h3>'+escapeHtml(field.name)+'</h3><p>'+escapeHtml(field.description)+'</p></div><div class="technology-detail-grid"><section><h4>SUBFIELDS & TOPICS</h4><div class="technology-topic-list">'+field.topics.map(x=>'<span>'+escapeHtml(x)+'</span>').join("")+'</div></section><section><h4>FRONTIER QUESTIONS</h4><ol class="frontier-questions">'+field.questions.map((x,i)=>'<li><b>Q'+(i+1)+'</b> '+escapeHtml(x)+'</li>').join("")+'</ol></section></div><section class="technology-connections"><h4>CONNECTED FIELDS · CONCEPTUAL LINKS</h4><div>'+field.connections.map(edge=>'<button type="button" data-related-field="'+escapeHtml(edge.fieldId)+'">'+escapeHtml(TECHNOLOGY_FIELDS.find(x=>x.id===edge.fieldId)?.short||edge.fieldId)+' — '+escapeHtml(edge.reason)+'</button>').join("")+'</div></section><section class="technology-sources"><h4>TRUSTED STARTING POINTS</h4><div>'+field.sources.map(s=>'<a href="'+escapeHtml(s.url)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(s.label)+' ↗</a>').join("")+'</div></section><p class="frontier-notice">'+escapeHtml(FRONTIER_NOTICE)+'</p>';
 detail.querySelectorAll("[data-related-field]").forEach(button=>button.addEventListener("click",()=>{const next=TECHNOLOGY_FIELDS.find(x=>x.id===button.dataset.relatedField);if(next){activeField=next;$("technology-search").value="";visibleFields=[...TECHNOLOGY_FIELDS];renderFields();renderNetwork();}}));
}
function filterFields(){
 const q=$("technology-search").value.trim().toLowerCase();
 visibleFields=TECHNOLOGY_FIELDS.filter(f=>[f.name,f.short,f.description,...f.topics,...f.questions].join(" ").toLowerCase().includes(q));
 if(!visibleFields.some(x=>x.id===activeField.id)&&visibleFields.length)activeField=visibleFields[0];
 renderFields();renderNetwork();
}
function download(name,content){
 const url=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportTask(){
 if(!activeField)return;
 const task=createAgentTask({taskId:"FS-TASK-"+Date.now().toString(36),fieldId:activeField.id,role:"research-scout",objective:activeField.questions[0],context:"Field: "+activeField.name+". Description: "+activeField.description+". Topics: "+activeField.topics.join(", ")+". Research prompt only; independently check literature coverage before claiming novelty. Cite primary sources and separate observations, derived values, inferences, hypotheses and synthetic examples.",expectedOutput:["plain_language_summary","claim_level_findings","primary_sources","alternative_explanations","research_gaps","limitations","next_testable_questions"]});
 download("future-signal-task-"+activeField.id+".json",JSON.stringify(task,null,2));
 $("agent-exchange-status").textContent="Task JSON created for "+activeField.name+". No external agent was called and no task was transmitted.";
}
async function importResult(event){
 const file=event.target.files?.[0];if(!file)return;
 try{
  if(file.size>1_000_000)throw new Error("Result file exceeds the 1 MB safety limit.");
  const result=JSON.parse(await file.text());
  if(!validateAgentResult(result))throw new Error("Result does not match the FUTURE//SIGNAL result contract or evidence policy.");
  const preview=$("agent-result-preview");preview.hidden=false;
  preview.innerHTML='<span class="eyebrow">UNTRUSTED IMPORT · NOT VERIFIED</span><h4>'+escapeHtml(result.agent)+' · '+escapeHtml(result.status.toUpperCase())+'</h4><p>'+escapeHtml(result.summary)+'</p><p>'+result.findings.length+' findings · '+result.limitations.length+' limitations · Task '+escapeHtml(result.taskId)+'</p><ul>'+result.findings.slice(0,8).map(f=>'<li><b>'+escapeHtml(f.claimType.toUpperCase())+'</b> '+escapeHtml(f.claim)+(f.sourceUrls.length?' · '+f.sourceUrls.length+' source link(s)':" · No source links")+'</li>').join("")+'</ul><p>Imported content remains unverified and has not been added to the discovery archive.</p>';
  $("agent-exchange-status").textContent="Schema-valid result imported for review only. Verify every source and claim independently.";
 }catch(error){$("agent-exchange-status").textContent=error.message||"Could not import result.";$("agent-result-preview").hidden=true;}
 finally{event.target.value="";}
}
async function loadDiscoveries(){
 try{
  const response=await fetch("data/discoveries.json",{cache:"no-store"});if(!response.ok)throw new Error("No published feed snapshot");
  const data=await response.json();if(data.schemaVersion!==1||!Array.isArray(data.items))throw new Error("Discovery feed schema is invalid");
  const allowedHosts=new Set(DISCOVERY_FEEDS.flatMap(source=>source.hosts));
  const status=$("discovery-status");status.textContent=(data.items.length?data.items.length+" source-linked leads":"No source items in the latest snapshot")+" · Retrieved "+(data.retrievedAt?new Date(data.retrievedAt).toLocaleString():"not yet")+". "+(data.notice||"All entries require independent review.");
  const list=$("discovery-feed-list");list.replaceChildren();
  for(const source of (data.sources||[])){const p=document.createElement("p");p.className="feed-source-status";p.textContent=source.sourceId+": "+source.status+" · "+(source.itemCount??0)+" items"+(source.error?" — "+source.error:"");list.append(p);}
  for(const item of data.items.slice(0,40)){
   let url;try{url=new URL(item.url);}catch{continue;}if(url.protocol!=="https:"||!allowedHosts.has(url.hostname))continue;
   const article=document.createElement("article");article.className="discovery-lead";
   const heading=document.createElement("h3"),link=document.createElement("a");link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent=item.title;heading.append(link);
   const meta=document.createElement("div");meta.className="discovery-lead-meta";meta.textContent=(item.sourceName||item.sourceId)+" · "+(item.publishedAt?new Date(item.publishedAt).toLocaleDateString():"date unavailable")+" · NOT REVIEWED";
   const summary=document.createElement("p");summary.textContent=item.summary||item.sourceNote||"Open the original source to inspect its abstract and methods.";
   article.append(meta,heading,summary);list.append(article);
  }
  if(!data.items.length){const p=document.createElement("p");p.textContent="The feed snapshot is empty. The scheduled public-source collector will populate it when feeds are reachable.";list.append(p);}
 }catch(error){$("discovery-status").textContent="Source feed snapshot unavailable: "+error.message+". Existing signals and research atlas remain available.";}
}
function init(){
 if(!$("technology-universe"))return;
 $("technology-search").addEventListener("input",filterFields);
 $("export-agent-task").addEventListener("click",exportTask);
 $("import-agent-result").addEventListener("change",importResult);
 renderFields();renderNetwork();loadDiscoveries();
}
init();
