let _seed = 7777;
const rnd = () => { _seed = (_seed * 1664525 + 1013904223) % 4294967296; return _seed / 4294967296; };
const rndInt = (lo, hi) => Math.round(lo + rnd() * (hi - lo));

export const STATES = ["Maharashtra","Tamil Nadu","Rajasthan","Karnataka","Gujarat","Uttar Pradesh","West Bengal","Bihar"];
export const DEPTS  = ["Health","Education","Infrastructure","Agriculture","Defence","Water Resources","Energy","Social Welfare"];
export const MONTHS = ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"];
export const VENDORS= ["TechBuild Corp","InfraMax Ltd","PublicServ Inc","GovConstruct","NationBuild Co","StateDev Ltd","UrbanPlan Corp","RuralDev Inc"];
export const CC     = ["#0072BB","#FF6200","#138808","#6C3483","#D4820A","#1A7A4A","#C0392B","#2980B9"];

export const FORECAST = DEPTS.map(d => {
  const alloc = rndInt(3000, 10000);
  const util  = 0.38 + rnd() * 0.54;
  const pred  = Math.round(alloc * util);
  const lapse = Math.round((1 - util) * 100);
  return { dept: d, allocated: alloc, predicted: pred, lapsRisk: lapse,
    riskLevel: lapse > 42 ? "HIGH" : lapse > 22 ? "MEDIUM" : "LOW",
    unutilized: alloc - pred };
});

export const ANOMALIES = DEPTS.map(d => {
  const score = rnd() > 0.62 ? rndInt(42, 95) : rndInt(4, 28);
  const type  = score > 65 ? "CRITICAL" : score > 38 ? "WARNING" : "NORMAL";
  return { dept: d, anomalyScore: score, type,
    riskScore: Math.min(100, Math.round(score + rnd() * 12)),
    flag: score > 65 ? "Spending Spike Detected" : score > 38 ? "Budget Fragmentation" : "Within Norms",
    avgSpend: rndInt(200, 600), curSpend: rndInt(200, 1800),
    vendorConcentration: rnd() > 0.6 ? rndInt(3, 8) : rndInt(1, 2),
    eoySpendPct: rnd() > 0.5 ? rndInt(45, 78) : rndInt(12, 30),
    contractSplits: score > 55 ? rndInt(4, 9) : rndInt(0, 2),
    corruptionRisk: Math.min(100, Math.round(score * 1.1)) };
});

export const MONTHLY = MONTHS.map(m => ({
  month: m,
  Health:        rndInt(180, 460),
  Education:     rndInt(260, 560),
  Infrastructure:rndInt(380, 800),
  Agriculture:   rndInt(140, 380),
  Defence:       rndInt(110, 290),
  "Water Resources": rndInt(90, 280),
  Energy:        rndInt(120, 350),
  "Social Welfare":  rndInt(80, 220),
}));

export const DISTRICTS = STATES.flatMap(st =>
  ["North","South","East","West","Central"].map(z => {
    const util = 0.28 + rnd() * 0.66;
    const alloc = rndInt(600, 5000);
    const anomScore = rnd() > 0.72 ? rndInt(50, 92) : rndInt(5, 35);
    return { state: st, district: `${z} ${st.split(" ")[0]}`,
      utilization: Math.round(util * 100), allocated: alloc,
      spent: Math.round(alloc * util),
      status: util > 0.72 ? "EFFICIENT" : util > 0.48 ? "MODERATE" : "AT RISK",
      anomaly: anomScore > 55, corruptionScore: anomScore,
      topVendor: VENDORS[rndInt(0, 7)], vendorProjects: rndInt(1, 8),
      eoySpike: rnd() > 0.6 };
  })
);

export const REALLOC = [
  { from:"Agriculture",    to:"Infrastructure", amount:1247, reason:"Q3 surplus — GFR Rule 14(b)", impact:"HIGH",     roi:3.4, confidence:88 },
  { from:"Defence",        to:"Health",         amount:842,  reason:"Emergency health grant",       impact:"CRITICAL", roi:4.1, confidence:92 },
  { from:"Social Welfare", to:"Education",      amount:635,  reason:"NEP 2020 realignment",         impact:"MEDIUM",   roi:2.8, confidence:79 },
  { from:"Water Resources",to:"Energy",         amount:415,  reason:"Green Energy Mission priority",impact:"MEDIUM",   roi:2.2, confidence:74 },
];

export const EARLY_WARNINGS = [
  { id:1, level:"CRITICAL", title:"District Nashik — Overspending +140%",
    detail:"₹847 Cr spent against ₹352 Cr allocation. Possible double-counting. DDO notified.",
    dept:"Infrastructure", district:"Nashik", state:"Maharashtra",
    action:"Freeze payments. Refer PAO for immediate audit.", ts:"09:42 AM" },
  { id:2, level:"CRITICAL", title:"Agriculture — ₹1,200 Cr Lapse Risk",
    detail:"Current utilisation 38%. ML predicts 62% final utilisation at best.",
    dept:"Agriculture", district:"Multiple", state:"Rajasthan",
    action:"Emergency reallocation recommended. GFR Rule 14.", ts:"08:15 AM" },
  { id:3, level:"HIGH", title:"Vendor Concentration — TechBuild Corp",
    detail:"6 contracts worth ₹342 Cr awarded to single vendor. 30% threshold breached.",
    dept:"Infrastructure", district:"Multiple", state:"Karnataka",
    action:"Refer to CVC. Suspend new awards pending inquiry.", ts:"Yesterday" },
  { id:4, level:"HIGH", title:"End-of-Year Spending Surge",
    detail:"Education spending 3.2x normal rate since October.",
    dept:"Education", district:"Multiple", state:"Tamil Nadu",
    action:"Request DDO justification. Flag for CAG review.", ts:"Yesterday" },
  { id:5, level:"MEDIUM", title:"Rural Development — ₹80 Cr Lapse Forecast",
    detail:"Social Welfare at 45% utilisation at Q3 end.",
    dept:"Social Welfare", district:"Multiple", state:"Bihar",
    action:"Send utilisation advisory to state. Weekly monitoring.", ts:"2 days ago" },
  { id:6, level:"HIGH", title:"Ghost Beneficiary Alert — Bihar",
    detail:"PFMS reconciliation shows 2,340 duplicate Jan Dhan entries.",
    dept:"Social Welfare", district:"East Bihar", state:"Bihar",
    action:"Block payments. DBT cell verification required.", ts:"3 days ago" },
  { id:7, level:"MEDIUM", title:"Contract Fragmentation — UP Infrastructure",
    detail:"Single ₹420 Cr project split into 9 sub-₹50 Cr contracts to avoid tendering.",
    dept:"Infrastructure", district:"Multiple", state:"Uttar Pradesh",
    action:"Flag for Vigilance. Consolidation order to be issued.", ts:"3 days ago" },
];

export const PIPELINE_STAGES = [
  { id:"kafka", label:"Kafka Ingestion", icon:"📡", desc:"Real-time streaming from PFMS, CGA, State Treasury APIs. 2.4M records/day.", color:"#E65100", records: 2400000 },
  { id:"spark", label:"Spark Processing", icon:"⚡", desc:"Apache Spark cluster processes & validates transactions. Deduplication + schema enforcement.", color:"#0072BB", records: 2380000 },
  { id:"pg",    label:"PostgreSQL Warehouse", icon:"🗄", desc:"TimescaleDB for time-series budget data. 3-year historical data. GFR-compliant schema.", color:"#1A7A4A", records: 2375000 },
  { id:"redis", label:"Redis Cache", icon:"🚀", desc:"Sub-millisecond query responses. Hot data caching. Real-time alert pub/sub.", color:"#D4820A", records: 48000 },
  { id:"ml",    label:"ML Engine", icon:"🧠", desc:"Isolation Forest + Prophet + ARIMA ensemble. Retrained nightly. 94.2% precision.", color:"#6C3483", records: 1240 },
  { id:"dash",  label:"Dashboard", icon:"📊", desc:"React frontend with PFMS integration. NIC-certified. WCAG 2.0 AA compliant.", color:"#003580", records: 890 },
];

export const TWIN_NODES = [
  { id:"central", label:"Central Treasury", level:0, x:50, y:10, alloc:50000, spent:34750, type:"treasury" },
  { id:"mh", label:"Maharashtra", level:1, x:20, y:35, alloc:8200, spent:5740, type:"state" },
  { id:"tn", label:"Tamil Nadu",  level:1, x:40, y:35, alloc:7100, spent:5325, type:"state" },
  { id:"rj", label:"Rajasthan",   level:1, x:60, y:35, alloc:6800, spent:3876, type:"state", anomaly:true },
  { id:"ka", label:"Karnataka",   level:1, x:80, y:35, alloc:7400, spent:5550, type:"state" },
  { id:"infra", label:"Infrastructure", level:2, x:15, y:62, alloc:9200, spent:6440, type:"dept" },
  { id:"health", label:"Health",        level:2, x:35, y:62, alloc:6800, spent:4760, type:"dept" },
  { id:"edu",    label:"Education",     level:2, x:55, y:62, alloc:7200, spent:5760, type:"dept", anomaly:true },
  { id:"agri",   label:"Agriculture",   level:2, x:75, y:62, alloc:5400, spent:2052, type:"dept", anomaly:true },
  { id:"p1", label:"NH-44 Expansion", level:3, x:10, y:88, alloc:2400, spent:1680, type:"project" },
  { id:"p2", label:"AIIMS Jodhpur",   level:3, x:28, y:88, alloc:1200, spent:840,  type:"project" },
  { id:"p3", label:"PM eVIDYA",       level:3, x:46, y:88, alloc:1800, spent:1440, type:"project" },
  { id:"p4", label:"PM-KISAN",        level:3, x:64, y:88, alloc:1600, spent:608,  type:"project", anomaly:true },
  { id:"p5", label:"Solar Mission",   level:3, x:82, y:88, alloc:1100, spent:770,  type:"project" },
];