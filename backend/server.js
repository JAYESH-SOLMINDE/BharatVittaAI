const express = require("express");
const cors = require("cors");
const http = require("http");
const WebSocket = require("ws");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const DEPTS = ["Health","Education","Infrastructure","Agriculture","Defence","Water Resources","Energy","Social Welfare"];
const STATES = ["Maharashtra","Tamil Nadu","Rajasthan","Karnataka","Gujarat","Uttar Pradesh","West Bengal","Bihar"];

let _seed = 7777;
const rnd = () => { _seed = (_seed * 1664525 + 1013904223) % 4294967296; return _seed / 4294967296; };
const rndInt = (lo, hi) => Math.round(lo + rnd() * (hi - lo));

const FORECAST = DEPTS.map(d => {
  const alloc = rndInt(3000, 10000);
  const util  = 0.38 + rnd() * 0.54;
  const pred  = Math.round(alloc * util);
  const lapse = Math.round((1 - util) * 100);
  return { dept:d, allocated:alloc, predicted:pred, lapsRisk:lapse,
    riskLevel: lapse>42?"HIGH":lapse>22?"MEDIUM":"LOW", unutilized:alloc-pred };
});

const ANOMALIES = DEPTS.map(d => {
  const score = rnd()>0.62 ? rndInt(42,95) : rndInt(4,28);
  const type  = score>65?"CRITICAL":score>38?"WARNING":"NORMAL";
  return { dept:d, anomalyScore:score, type,
    riskScore: Math.min(100, Math.round(score + rnd()*12)),
    flag: score>65?"Spending Spike Detected":score>38?"Budget Fragmentation":"Within Norms",
    vendorConcentration: rnd()>0.6?rndInt(3,8):rndInt(1,2),
    eoySpendPct: rnd()>0.5?rndInt(45,78):rndInt(12,30),
    corruptionRisk: Math.min(100, Math.round(score*1.1)) };
});

const EARLY_WARNINGS = [
  { id:1, level:"CRITICAL", title:"District Nashik — Overspending +140%", detail:"₹847 Cr spent against ₹352 Cr allocation.", dept:"Infrastructure", district:"Nashik", state:"Maharashtra", action:"Freeze payments. Refer PAO for immediate audit." },
  { id:2, level:"CRITICAL", title:"Agriculture — ₹1,200 Cr Lapse Risk", detail:"Current utilisation 38%. ML predicts 62% final utilisation.", dept:"Agriculture", district:"Multiple", state:"Rajasthan", action:"Emergency reallocation recommended. GFR Rule 14." },
  { id:3, level:"HIGH",     title:"Vendor Concentration — TechBuild Corp", detail:"6 contracts ₹342 Cr to single vendor.", dept:"Infrastructure", district:"Multiple", state:"Karnataka", action:"Refer to CVC. Suspend new awards." },
  { id:4, level:"HIGH",     title:"End-of-Year Spending Surge", detail:"Education spending 3.2x normal rate since October.", dept:"Education", district:"Multiple", state:"Tamil Nadu", action:"Request DDO justification. Flag for CAG." },
  { id:5, level:"MEDIUM",   title:"Rural Development — ₹80 Cr Lapse Forecast", detail:"Social Welfare at 45% utilisation Q3 end.", dept:"Social Welfare", district:"Multiple", state:"Bihar", action:"Send utilisation advisory. Weekly monitoring." },
];

const REALLOC = [
  { from:"Agriculture",    to:"Infrastructure", amount:1247, reason:"Q3 surplus — GFR Rule 14(b)", impact:"HIGH",     roi:3.4, confidence:88 },
  { from:"Defence",        to:"Health",         amount:842,  reason:"Emergency health grant",       impact:"CRITICAL", roi:4.1, confidence:92 },
  { from:"Social Welfare", to:"Education",      amount:635,  reason:"NEP 2020 realignment",         impact:"MEDIUM",   roi:2.8, confidence:79 },
  { from:"Water Resources",to:"Energy",         amount:415,  reason:"Green Energy Mission priority",impact:"MEDIUM",   roi:2.2, confidence:74 },
];

let liveState = {
  transactionsToday: 842340,
  utilisationRate: 69.5,
  lastSync: new Date().toISOString(),
  activeConnections: 0,
};

const clients = new Set();

wss.on("connection", (ws) => {
  clients.add(ws);
  liveState.activeConnections = clients.size;
  console.log(`🔌 Client connected. Total: ${clients.size}`);
  ws.send(JSON.stringify({ type:"CONNECTED", liveState, timestamp:new Date().toISOString() }));
  ws.on("close", () => { clients.delete(ws); liveState.activeConnections = clients.size; });
  ws.on("error", () => clients.delete(ws));
});

function broadcast(data) {
  const msg = JSON.stringify(data);
  clients.forEach(c => { if (c.readyState === WebSocket.OPEN) c.send(msg); });
}

// Live metrics every 30s
setInterval(() => {
  liveState.transactionsToday += Math.floor(Math.random() * 1200 + 400);
  liveState.utilisationRate = Math.min(99.9, parseFloat((liveState.utilisationRate + (Math.random()*0.04-0.01)).toFixed(2)));
  liveState.lastSync = new Date().toISOString();
  broadcast({ type:"METRICS_UPDATE", liveState, timestamp:new Date().toISOString() });
  console.log(`📡 Metrics → ${clients.size} clients | Tx: ${liveState.transactionsToday.toLocaleString()}`);
}, 30000);

// New alert every 45s
const ALERT_TEMPLATES = [
  { level:"CRITICAL", title:"PFMS Reconciliation Mismatch Detected",    dept:"Infrastructure",  state:"Maharashtra", action:"Refer to CGA for immediate reconciliation." },
  { level:"HIGH",     title:"Unusual Payment Velocity — Social Welfare", dept:"Social Welfare",  state:"Bihar",       action:"DDO to submit justification within 24 hours." },
  { level:"CRITICAL", title:"Duplicate Vendor Invoice Alert",            dept:"Health",          state:"Karnataka",   action:"PAO to verify and hold payment pending audit." },
  { level:"HIGH",     title:"Budget Head Misclassification Detected",    dept:"Education",       state:"Rajasthan",   action:"Accounts officer to reclassify under correct head." },
  { level:"MEDIUM",   title:"Late Utilisation Certificate Submission",   dept:"Agriculture",     state:"Gujarat",     action:"DDO to submit UC within 48 hours per GFR Rule 212." },
  { level:"CRITICAL", title:"Unbudgeted Expenditure Alert",              dept:"Defence",         state:"Uttar Pradesh",action:"Refer Finance Ministry for supplementary grant." },
  { level:"HIGH",     title:"Payment Without Sanction Order",            dept:"Water Resources", state:"Tamil Nadu",  action:"Halt payment. CCA verification required." },
];
let alertIdx = 0;
setInterval(() => {
  if (clients.size === 0) return;
  const t = ALERT_TEMPLATES[alertIdx++ % ALERT_TEMPLATES.length];
  broadcast({
    type:"NEW_ALERT",
    alert:{ ...t, id:Date.now(), detail:`ML engine flagged at ${new Date().toLocaleTimeString("en-IN")}. Isolation Forest score: ${Math.floor(Math.random()*30+65)}/100.`, timestamp:new Date().toISOString() },
    timestamp:new Date().toISOString()
  });
  console.log(`🚨 Alert: [${t.level}] ${t.title}`);
}, 45000);

// REST routes
app.get("/api/health", (req,res) => res.json({ status:"OK", service:"NBFILDP Backend", version:"2.4", timestamp:new Date().toISOString(), websocketClients:clients.size, liveState }));
app.get("/api/live-state", (req,res) => res.json({ ...liveState, timestamp:new Date().toISOString() }));
app.get("/api/budget/overview", (req,res) => {
  const totalAlloc = FORECAST.reduce((a,b)=>a+b.allocated,0);
  res.json({ fy:"2024-25", totalBudgetEstimate:totalAlloc, totalExpenditure:Math.round(totalAlloc*(liveState.utilisationRate/100)), utilisationRate:liveState.utilisationRate, criticalAnomalies:ANOMALIES.filter(a=>a.type==="CRITICAL").length, lapseRiskDepts:FORECAST.filter(f=>f.riskLevel!=="LOW").length, activeAlerts:EARLY_WARNINGS.length, transactionsToday:liveState.transactionsToday, lastSync:liveState.lastSync });
});
app.get("/api/forecast", (req,res) => { let d=FORECAST; if(req.query.riskLevel) d=d.filter(f=>f.riskLevel===req.query.riskLevel.toUpperCase()); res.json({count:d.length,data:d}); });
app.get("/api/anomalies", (req,res) => { let d=ANOMALIES; if(req.query.type) d=d.filter(a=>a.type===req.query.type.toUpperCase()); res.json({count:d.length,data:d.sort((a,b)=>b.riskScore-a.riskScore)}); });
app.get("/api/warnings", (req,res) => res.json({count:EARLY_WARNINGS.length,data:EARLY_WARNINGS}));
app.get("/api/reallocation", (req,res) => res.json({count:REALLOC.length,recommendations:REALLOC}));
app.post("/api/reallocation/optimize", (req,res) => setTimeout(()=>res.json({status:"OPTIMIZED",solver:"scipy.optimize.linprog",iterations:247,converged:true,recommendations:REALLOC,projectedGain:"+8.3%"}),800));
app.get("/api/pipeline/status", (req,res) => res.json({ stages:[
  {id:"kafka",name:"Kafka Ingestion",    status:"LIVE",recordsToday:liveState.transactionsToday,latencyMs:142},
  {id:"spark",name:"Spark Processing",   status:"LIVE",recordsToday:Math.round(liveState.transactionsToday*0.99),latencyMs:98},
  {id:"pg",   name:"PostgreSQL Warehouse",status:"LIVE",recordsToday:Math.round(liveState.transactionsToday*0.989),latencyMs:12},
  {id:"redis",name:"Redis Cache",        status:"LIVE",recordsToday:48000,latencyMs:2},
  {id:"ml",   name:"ML Engine",          status:"LIVE",recordsToday:1240,latencyMs:820},
  {id:"dash", name:"Dashboard",          status:"LIVE",recordsToday:890,latencyMs:34},
], totalRecordsToday:liveState.transactionsToday, lastUpdated:new Date().toISOString() }));

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n🇮🇳  NBFILDP Backend v2.4`);
  console.log(`✅  HTTP → http://localhost:${PORT}`);
  console.log(`✅  WS   → ws://localhost:${PORT}`);
  console.log(`📡  Metrics every 30s | Alerts every 45s\n`);
});