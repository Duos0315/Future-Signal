export const TECHNOLOGY_FIELDS = [
{id:"ai",name:"Artificial intelligence",short:"AI",description:"Machine learning, reasoning systems, perception, language technologies and trustworthy evaluation.",topics:["Machine learning","Neural networks","Computer vision","Natural language processing","Robustness and evaluation"],questions:["Which evaluation methods reveal capability failures hidden by average benchmark scores?","How can small, transparent models remain useful under limited compute and data?","Which forms of uncertainty should an AI system expose before a human relies on its output?"],connections:[{"fieldId":"robotics","reason":"AI methods support perception, planning and adaptive control.","relationship":"conceptual"},{"fieldId":"iot","reason":"Edge intelligence can interpret distributed sensor streams.","relationship":"conceptual"},{"fieldId":"quantum","reason":"Classical AI and quantum information research share optimization and evaluation questions.","relationship":"conceptual"},{"fieldId":"biotech","reason":"Machine learning supports analysis of complex biological datasets.","relationship":"conceptual"}],sources:[{label:"NIST AI Risk Management Framework",url:"https://www.nist.gov/itl/ai-risk-management-framework"},{label:"Stanford AI Index",url:"https://aiindex.stanford.edu/"}]},
{id:"robotics",name:"Robotics and autonomous systems",short:"ROBOTICS",description:"Sensing, control, manipulation, navigation, human-robot interaction and safe autonomy.",topics:["Mobile robotics","Robot manipulation","Swarm robotics","Control systems","Human-robot interaction"],questions:["How does sensor failure change the safe operating envelope of a low-cost mobile robot?","Which local coordination rules improve swarm coverage without assuming perfect communication?","How can a robot communicate uncertainty when its environment differs from training conditions?"],connections:[{"fieldId":"electronics","reason":"Robots depend on embedded sensing, actuation and power electronics.","relationship":"conceptual"},{"fieldId":"energy","reason":"Energy budgets constrain robot endurance and autonomy.","relationship":"conceptual"},{"fieldId":"space","reason":"Robotic systems support remote exploration where direct human control is limited.","relationship":"conceptual"}],sources:[{label:"NASA Robotics",url:"https://www.nasa.gov/robotics/"},{label:"IEEE Robotics and Automation Society",url:"https://www.ieee-ras.org/"}]},
{id:"quantum",name:"Quantum technologies",short:"QUANTUM",description:"Quantum information, computing, sensing, communication and materials; practical claims require careful error and hardware context.",topics:["Quantum computing","Quantum algorithms","Quantum sensing","Quantum communication","Error correction"],questions:["Which workload characteristics determine whether a quantum approach offers a measurable advantage?","How do noise and error-correction overhead change resource estimates for a proposed quantum algorithm?","What benchmark would fairly compare a quantum method with the strongest classical baseline?"],connections:[{"fieldId":"electronics","reason":"Quantum hardware depends on specialized devices, control electronics and measurement.","relationship":"conceptual"},{"fieldId":"nanotech","reason":"Material and nanoscale device research intersects with quantum hardware.","relationship":"conceptual"},{"fieldId":"ai","reason":"Quantum algorithms and machine learning invite careful benchmark comparisons.","relationship":"conceptual"}],sources:[{label:"NIST Quantum Information Science",url:"https://www.nist.gov/topics/physics/quantum-information-science"},{label:"arXiv Quantum Physics",url:"https://arxiv.org/list/quant-ph/recent"}]},
{id:"iot",name:"Internet of Things",short:"IoT",description:"Connected sensors, embedded devices, edge computing, interoperability, privacy and resilient networks.",topics:["Sensor networks","Edge computing","Device interoperability","IoT security","Low-power protocols"],questions:["How does intermittent connectivity affect the reliability of distributed sensor measurements?","Which device identity and update mechanisms reduce long-lived deployment risk?","How should an edge network represent missing, delayed and conflicting sensor observations?"],connections:[{"fieldId":"electronics","reason":"Connected devices are built from sensors, embedded circuits and radios.","relationship":"conceptual"},{"fieldId":"energy","reason":"Low-power sensing and grid monitoring connect IoT with energy systems.","relationship":"conceptual"},{"fieldId":"ai","reason":"Edge AI can interpret sensor data near the source.","relationship":"conceptual"}],sources:[{label:"NIST IoT Cybersecurity",url:"https://www.nist.gov/itl/applied-cybersecurity/nist-cybersecurity-iot-program"},{label:"IETF",url:"https://www.ietf.org/"}]},
{id:"electronics",name:"Electronics and semiconductors",short:"ELECTRONICS",description:"Electronic components, integrated circuits, power electronics, fabrication and measurement.",topics:["Semiconductor devices","Integrated circuits","Power electronics","Sensors and instrumentation","Hardware verification"],questions:["How do thermal and power constraints interact in compact edge hardware?","Which measurement uncertainties dominate a low-cost sensor calibration chain?","How can hardware designers compare reliability across different operating conditions?"],connections:[{"fieldId":"nanotech","reason":"Semiconductor fabrication and nanoelectronics overlap with nanoscale materials.","relationship":"conceptual"},{"fieldId":"energy","reason":"Power electronics convert and manage energy in grids and devices.","relationship":"conceptual"},{"fieldId":"robotics","reason":"Embedded electronics provide sensing and control for robots.","relationship":"conceptual"}],sources:[{label:"NIST Semiconductor",url:"https://www.nist.gov/programs-projects/semiconductor"},{label:"IEEE Electron Devices Society",url:"https://eds.ieee.org/"}]},
{id:"nanotech",name:"Nanotechnology and advanced materials",short:"NANOTECH",description:"Nanoscale structures, material characterization, fabrication and applications with explicit safety context.",topics:["Nanomaterials","Nanoelectronics","Surface science","Characterization methods","Materials safety"],questions:["Which characterization methods are needed before comparing two reported nanomaterial properties?","How do size distribution and surface chemistry affect reproducibility across material batches?","What lifecycle and exposure measurements are required before proposing a practical nanomaterial application?"],connections:[{"fieldId":"biotech","reason":"Nanomaterials intersect with biosensors and biomaterials.","relationship":"conceptual"},{"fieldId":"electronics","reason":"Nanoscale structures influence electronic device research.","relationship":"conceptual"},{"fieldId":"energy","reason":"Advanced materials are investigated for storage and conversion applications.","relationship":"conceptual"}],sources:[{label:"National Nanotechnology Initiative",url:"https://www.nano.gov/"},{label:"NIST Materials Science",url:"https://www.nist.gov/topics/materials-science"}]},
{id:"energy",name:"Energy and climate systems",short:"ENERGY",description:"Generation, storage, grids, efficiency, climate observations and system resilience.",topics:["Renewable generation","Energy storage","Power grids","Demand response","Climate data"],questions:["Which combinations of storage duration and demand variability create the largest reliability trade-offs?","How sensitive are regional energy conclusions to missing or revised observations?","Which grid interventions remain beneficial under multiple plausible demand scenarios?"],connections:[{"fieldId":"iot","reason":"Sensors and connected control support energy monitoring.","relationship":"conceptual"},{"fieldId":"robotics","reason":"Robots and automated inspection systems interact with energy infrastructure.","relationship":"conceptual"},{"fieldId":"electronics","reason":"Power electronics are central to conversion, storage and grid interfaces.","relationship":"conceptual"}],sources:[{label:"International Energy Agency",url:"https://www.iea.org/"},{label:"World Bank Climate Change Knowledge Portal",url:"https://climateknowledgeportal.worldbank.org/"}]},
{id:"space",name:"Space science and exploration",short:"SPACE",description:"Astronomy, planetary science, Earth observation, spacecraft systems and space robotics.",topics:["Astronomy","Earth observation","Planetary science","Space robotics","Space systems engineering"],questions:["How can researchers distinguish a rare astronomical event from an instrument or pipeline anomaly?","Which sensor placement strategies improve Earth-observation coverage under constrained resources?","How should uncertainty propagate through a chain of remote-sensing measurements?"],connections:[{"fieldId":"robotics","reason":"Remote planetary exploration uses robotic platforms.","relationship":"conceptual"},{"fieldId":"electronics","reason":"Space instruments rely on specialized electronics and sensors.","relationship":"conceptual"},{"fieldId":"ai","reason":"Autonomous analysis can help prioritize large volumes of remote-sensing data.","relationship":"conceptual"}],sources:[{label:"NASA Science",url:"https://science.nasa.gov/"},{label:"ESA Science",url:"https://www.esa.int/Science_Exploration"}]},
{id:"biotech",name:"Biotechnology and life sciences",short:"BIOTECH",description:"Biological measurement, bioinformatics, biomaterials and responsible computational life-science research.",topics:["Bioinformatics","Computational biology","Biosensors","Biomaterials","Systems biology"],questions:["How do sampling bias and batch effects alter conclusions from a biological dataset?","Which independent measurements would falsify a proposed computational biomarker?","How can reproducible analysis pipelines expose uncertainty without overstating biological meaning?"],connections:[{fieldId:"nanotech",reason:"Nanomaterials intersect with biosensors and biomaterials.",relationship:"conceptual"},{fieldId:"ai",reason:"Computational methods support analysis of biological measurements.",relationship:"conceptual"}],sources:[{label:"NCBI",url:"https://www.ncbi.nlm.nih.gov/"},{label:"EMBL-EBI",url:"https://www.ebi.ac.uk/"}]}
];
export const FRONTIER_NOTICE = "Frontier questions are research prompts, not claims of originality or proof that nobody has studied the topic. Check the literature and evidence before describing a question as unexplored.";
const cleanText=(value,min=1,max=1000)=>typeof value==="string"&&value.trim().length>=min&&value.length<=max;
const validHttpsUrl=value=>{
 if(typeof value!=="string"||value.length>2048)return false;
 try{
  const url=new URL(value);
  return url.protocol==="https:"&&Boolean(url.hostname)&&!url.username&&!url.password;
 }catch{return false;}
};
const uniqueTextList=(values,minItems,maxItems,maxLength,minLength=1)=>{
 if(!Array.isArray(values)||values.length<minItems||values.length>maxItems)return false;
 const seen=new Set();
 for(const value of values){
  if(!cleanText(value,minLength,maxLength))return false;
  const key=value.trim().toLocaleLowerCase();
  if(seen.has(key))return false;
  seen.add(key);
 }
 return true;
};
export function validateTechnologyCatalog(fields=TECHNOLOGY_FIELDS){
 if(!Array.isArray(fields)||fields.length<8||fields.length>100)return false;
 const ids=new Set();
 for(const field of fields){
  if(!field||typeof field!=="object"||!cleanText(field.id,1,60)||!/^[a-z0-9-]+$/.test(field.id)||ids.has(field.id)
   ||!cleanText(field.name,3,160)||!cleanText(field.short,1,32)||!cleanText(field.description,10,1000)
   ||!uniqueTextList(field.topics,3,50,120)||!uniqueTextList(field.questions,2,50,1000,10)
   ||!Array.isArray(field.sources)||field.sources.length<1||field.sources.length>20
   ||!field.sources.every(source=>source&&typeof source==="object"&&cleanText(source.label,1,160)&&validHttpsUrl(source.url))
   ||!Array.isArray(field.connections)||field.connections.length>50)return false;
  ids.add(field.id);
 }
 return fields.every(field=>{
  const targets=new Set();
  return field.connections.every(edge=>{
   if(!edge||typeof edge!=="object"||!ids.has(edge.fieldId)||edge.fieldId===field.id
    ||targets.has(edge.fieldId)||edge.relationship!=="conceptual"||!cleanText(edge.reason,11,500))return false;
   targets.add(edge.fieldId);
   return true;
  });
 });
}


// Every catalog field must have a stable position in the interactive SVG graph.
export const TECHNOLOGY_GRAPH_POSITIONS = Object.freeze({
 ai: [135, 100],
 robotics: [335, 72],
 quantum: [570, 82],
 iot: [770, 160],
 electronics: [610, 280],
 nanotech: [365, 290],
 energy: [125, 275],
 space: [790, 310],
 biotech: [455, 178]
});
export function validateTechnologyGraphPositions(fields=TECHNOLOGY_FIELDS,positions=TECHNOLOGY_GRAPH_POSITIONS){
 if(!Array.isArray(fields)||!positions||typeof positions!=="object")return false;
 const ids=fields.map(field=>field.id);
 return ids.every(id=>Array.isArray(positions[id])&&positions[id].length===2&&positions[id].every(Number.isFinite)&&positions[id][0]>=40&&positions[id][0]<=860&&positions[id][1]>=40&&positions[id][1]<=320)
  &&Object.keys(positions).every(id=>ids.includes(id));
}
