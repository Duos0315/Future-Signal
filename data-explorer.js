import { INDICATOR_CATALOG, fetchWorldBankIndicator } from "./scripts/lib/worldbank.mjs";
import { toCsv } from "./scripts/lib/csv.mjs";
import { analyzeAnnualSeries } from "./scripts/lib/series-analysis.mjs";
const $=id=>document.getElementById(id);
const countries=[["PAK","Pakistan"],["IND","India"],["BGD","Bangladesh"],["LKA","Sri Lanka"],["NPL","Nepal"],["AFG","Afghanistan"],["WLD","World"],["USA","United States"],["GBR","United Kingdom"],["CHN","China"]];
let activeController=null,currentRecord=null;
const SVG="http://www.w3.org/2000/svg";
function option(value,label){const node=document.createElement("option");node.value=value;node.textContent=label;return node;}
function download(name,type,content){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function make(tag,text){const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text);return node;}
function renderTrend(record){
 const root=make("section");root.className="trend-analysis";root.setAttribute("aria-labelledby","trend-analysis-title");
 const title=make("h3","Trend and data-quality analysis");title.id="trend-analysis-title";root.append(title);
 const analysis=analyzeAnnualSeries(record.observations,record.requestedPeriod);
 const note=make("p","Descriptive analysis of the returned annual observations. The trend is not a forecast and does not establish cause or effect.");note.className="trend-disclaimer";root.append(note);
 const metrics=make("div");metrics.className="trend-metrics";
 const percent=analysis.percentChange===null?"Not calculated":(analysis.percentChange>0?"+":"")+analysis.percentChange.toFixed(2)+"%";
 const slope=analysis.slopePerYear===null?"Insufficient data":new Intl.NumberFormat(undefined,{maximumFractionDigits:4}).format(analysis.slopePerYear)+" / year";
 const items=[["TREND DIRECTION",analysis.direction.replaceAll("_"," ")],["FIRST → LAST",analysis.first&&analysis.last?analysis.first.year+" → "+analysis.last.year:"Insufficient data"],["CHANGE",analysis.absoluteChange===null?"Insufficient data":new Intl.NumberFormat(undefined,{maximumFractionDigits:4}).format(analysis.absoluteChange)],["PERCENT CHANGE",percent],["LINEAR SLOPE",slope],["DATA COVERAGE",analysis.coveragePercent===null?"Unknown":analysis.coveragePercent.toFixed(1)+"%"],["VALID VALUES",analysis.validCount],["MISSING YEARS",analysis.missingCount]];
 for(const [label,value] of items){const card=make("div");card.className="trend-metric";const small=make("span",label);const strong=make("strong",value);card.append(small,strong);metrics.append(card);}
 root.append(metrics);
 const valid=record.observations.filter(x=>x.value!==null);
 if(valid.length>=2){
  const chart=make("div");chart.className="trend-chart-wrap";
  const svg=document.createElementNS(SVG,"svg");svg.setAttribute("viewBox","0 0 720 250");svg.setAttribute("role","img");svg.setAttribute("aria-label","Annual "+record.indicator.name+" values from "+valid[0].year+" to "+valid.at(-1).year);
  const min=Math.min(...valid.map(x=>x.value)),max=Math.max(...valid.map(x=>x.value)),range=max-min||1;
  for(let i=0;i<4;i++){const y=25+i*62;const line=document.createElementNS(SVG,"line");line.setAttribute("x1","54");line.setAttribute("x2","700");line.setAttribute("y1",String(y));line.setAttribute("y2",String(y));line.setAttribute("class","trend-gridline");svg.append(line);}
  const points=valid.map((row,i)=>{const x=60+(valid.length===1?0:i*630/(valid.length-1));const y=215-(row.value-min)/range*180;return{x,y,row};});
  const path=document.createElementNS(SVG,"polyline");path.setAttribute("points",points.map(p=>p.x+","+p.y).join(" "));path.setAttribute("class","trend-line");svg.append(path);
  for(const p of points){const circle=document.createElementNS(SVG,"circle");circle.setAttribute("cx",String(p.x));circle.setAttribute("cy",String(p.y));circle.setAttribute("r","3.5");circle.setAttribute("class","trend-point");const tip=document.createElementNS(SVG,"title");tip.textContent=p.row.year+": "+p.row.value+" "+record.indicator.unit;circle.append(tip);svg.append(circle);}
  const first=make("span",String(valid[0].year)),last=make("span",String(valid.at(-1).year));first.className=last.className="trend-axis-label";chart.append(svg,first,last);root.append(chart);
 }else root.append(make("p","Not enough non-missing observations to draw a trend line."));
 const missing=analysis.missingYears.length?analysis.missingYears.join(", "):"No missing years detected in the requested period.";
 const quality=make("p","Data quality: "+analysis.validCount+" usable values; "+analysis.missingCount+" missing years. "+missing);quality.className="trend-quality";root.append(quality);
 const guide=make("details");guide.className="trend-guide";const summary=make("summary","Beginner guide: how to read these results");guide.append(summary);
 const explanations=[
  "Trend direction: the overall direction of a fitted straight line through the available values; it does not mean every year moved in that direction.",
  "First-to-last change: the difference between the earliest and latest non-missing values. Percentage change is shown only when the starting value is positive.",
  "Linear slope: the average fitted change per calendar year. It is a descriptive summary, not a forecast.",
  "Coverage: valid values divided by the number of years in the requested period. Missing values are not silently filled in."
 ];
 const list=make("ul");for(const text of explanations)list.append(make("li",text));guide.append(list);root.append(guide);
 return root;
}
function renderRecord(record){
 const summary=$("data-summary"),table=$("data-table");summary.replaceChildren();table.replaceChildren();
 const heading=make("h3",record.country.name+" · "+record.indicator.name);summary.append(heading);
 const detail=make("p",record.coverage.withValues+" observations with values · "+record.coverage.missing+" missing · "+record.indicator.unit+" · Retrieved "+new Date(record.retrievedAt).toLocaleString());summary.append(detail);
 const source=make("a","Open original World Bank API response ↗");source.href=record.sourceUrl;source.target="_blank";source.rel="noopener noreferrer";summary.append(source);
 summary.append(renderTrend(record));
 const thead=make("thead"),headRow=make("tr");
 for(const label of ["Year","Value","Observation status","Footnote"]){const th=make("th",label);th.scope="col";headRow.append(th);}thead.append(headRow);table.append(thead);
 const tbody=make("tbody");
 for(const row of [...record.observations].reverse()){
  const tr=make("tr");
  for(const value of [row.year,row.value===null?"Missing":new Intl.NumberFormat(undefined,{maximumFractionDigits:3}).format(row.value),row.observationStatus||"—",row.footnote||"—"]){tr.append(make("td",value));}
  tbody.append(tr);
 }
 table.append(tbody);$("data-results").hidden=false;$("export-data-json").disabled=false;$("export-data-csv").disabled=false;
}
async function loadData(){
 if(activeController)activeController.abort();
 const controller=new AbortController();activeController=controller;const country=$("data-country").value,indicator=$("data-indicator").value,startYear=Number($("data-start-year").value),endYear=Number($("data-end-year").value);
 $("data-status").textContent="Retrieving the public series…";$("load-worldbank-data").disabled=true;$("export-data-json").disabled=true;$("export-data-csv").disabled=true;$("data-results").hidden=true;currentRecord=null;
 try{
  const record=await fetchWorldBankIndicator({country,indicator,startYear,endYear,signal:controller.signal});
  currentRecord=record;renderRecord(record);$("data-status").textContent="Source retrieved. Check the source, coverage, missing values and descriptive trend before interpreting the series.";
 }catch(error){
  if(error.name==="AbortError")return;
  $("data-status").textContent="Data unavailable: "+(error.message||"The source could not be reached.")+". Try again later or open the source documentation.";
 }finally{if(activeController===controller)$("load-worldbank-data").disabled=false;}
}
function init(){
 if(!$("data-explorer"))return;
 for(const [code,name] of countries)$("data-country").append(option(code,name+" ("+code+")"));
 for(const item of INDICATOR_CATALOG)$("data-indicator").append(option(item.code,item.name+" — "+item.unit));
 $("data-country").value="PAK";$("data-indicator").value="SP.POP.TOTL";
 const year=new Date().getUTCFullYear();$("data-end-year").value=String(year);$("data-start-year").value=String(Math.max(1960,year-20));
 $("load-worldbank-data").addEventListener("click",loadData);
 $("export-data-json").addEventListener("click",()=>{if(!currentRecord)return;download("future-signal-world-bank-"+currentRecord.country.code+"-"+currentRecord.indicator.code+".json","application/json",JSON.stringify({product:"FUTURE//SIGNAL",schemaVersion:1,...currentRecord},null,2));});
 $("export-data-csv").addEventListener("click",()=>{if(!currentRecord)return;const rows=[["year","value","unit","observation_status","footnote"],...currentRecord.observations.map(x=>[x.year,x.value,currentRecord.indicator.unit,x.observationStatus,x.footnote])];download("future-signal-world-bank-"+currentRecord.country.code+"-"+currentRecord.indicator.code+".csv","text/csv;charset=utf-8",toCsv(rows));});
}
init();
