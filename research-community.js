const API_URL="https://api.github.com/repos/Duos0315/Future-Signal/issues?labels=research-submission&state=all&sort=updated&direction=desc&per_page=20";
const ISSUE_BASE="https://github.com/Duos0315/Future-Signal/issues/";
const list=document.querySelector("#research-community-list");
const status=document.querySelector("#research-community-status");
const refresh=document.querySelector("#refresh-research-community");

function node(tag,className,text){
 const el=document.createElement(tag);
 if(className)el.className=className;
 if(text!==undefined)el.textContent=String(text);
 return el;
}
function renderIssue(issue){
 const card=node("article","research-community-card");
 const header=node("div","research-community-card-head");
 const title=node("h3");
 const link=node("a","",issue.title||"Untitled research submission");
 link.href=ISSUE_BASE+encodeURIComponent(issue.number);
 link.target="_blank";link.rel="noopener noreferrer";
 title.append(link);
 const state=node("span","research-community-state",issue.state==="closed"?"CLOSED":"OPEN");
 header.append(title,state);
 const meta=node("p","research-community-meta","#"+issue.number+" · updated "+(issue.updated_at?new Date(issue.updated_at).toLocaleDateString():"date unavailable"));
 const labels=node("div","research-community-labels");
 for(const label of Array.isArray(issue.labels)?issue.labels:[]){
  if(typeof label?.name==="string")labels.append(node("span","research-community-label",label.name));
 }
 const body=node("p","research-community-body",(issue.body||"No description supplied.").slice(0,900));
 card.append(header,meta,labels,body);
 return card;
}
async function loadSharedRecords(){
 if(!list||!status)return;
 if(refresh)refresh.disabled=true;
 status.textContent="Connecting to the public research submission ledger…";
 list.replaceChildren();
 try{
  const response=await fetch(API_URL,{headers:{Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},cache:"no-store",signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error(response.status===403?"GitHub API rate limit or access restriction.":"GitHub returned HTTP "+response.status+".");
  const records=await response.json();
  if(!Array.isArray(records))throw new Error("The repository returned an unexpected issue response.");
  const submissions=records.filter(item=>item&&Number.isInteger(item.number)&&!item.pull_request&&Array.isArray(item.labels)&&item.labels.some(label=>label?.name==="research-submission"));
  if(!submissions.length){
   list.append(node("p","research-community-empty","No public research submissions are currently listed. Submit a record to start the shared review ledger."));
   status.textContent="Shared ledger connected · 0 submissions in the latest 20 updated issues.";
  }else{
   const fragment=document.createDocumentFragment();
   for(const issue of submissions)fragment.append(renderIssue(issue));
   list.append(fragment);
   status.textContent="Shared public ledger · "+submissions.length+" submission(s) shown · newest activity first. OPEN means awaiting or undergoing review, not accepted.";
  }
 }catch(error){
  list.append(node("p","research-community-empty","The shared ledger could not be loaded right now. Your local notebook and JSON backups are unaffected."));
  status.textContent="Ledger unavailable · "+String(error?.message||error).slice(0,180)+" Use the GitHub issue link to view submissions directly.";
 }
 if(refresh)refresh.disabled=false;
}
refresh?.addEventListener("click",loadSharedRecords);
loadSharedRecords();
