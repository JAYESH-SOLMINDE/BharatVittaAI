import { useState, useEffect, useRef } from "react";
import { AreaChart, Area, BarChart, Bar, ComposedChart, Line,
         XAxis, YAxis, CartesianGrid, Tooltip,
         ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { FORECAST, ANOMALIES, MONTHLY, DISTRICTS,
         REALLOC, EARLY_WARNINGS, DEPTS, STATES, CC } from "./data/mockData";

// ── COLORS ───────────────────────────────────────────────────
const C = {
  navy:"#003580", navyDk:"#002060", navyLt:"#1A6EA0",
  saffron:"#FF6200", saffronLt:"#FFF0E5",
  green:"#138808", greenLt:"#E8F5E9",
  sky:"#0072BB", skyLt:"#E8F4FB",
  white:"#FFFFFF", offWhite:"#F4F6F9", rowAlt:"#EBF4FB",
  border:"#BECEDE", text:"#1A1A2E", textMid:"#3D5068", textLight:"#6B7E92",
  red:"#C0392B", redLt:"#FDEDEC",
  amber:"#D4820A", amberLt:"#FEF9E7",
  success:"#1A7A4A", successLt:"#E9F7EF",
  purple:"#6C3483", purpleLt:"#F4ECF7",
  gold:"#FFD700",
};

// ── TRANSLATIONS ─────────────────────────────────────────────
const TR = {
  en: {
    govLabel: "भारत सरकार — GOVERNMENT OF INDIA",
    ministry: "Ministry of Finance — Department of Expenditure",
    platformHindi: "राष्ट्रीय बजट प्रवाह बुद्धिमत्ता एवं रिसाव पहचान मंच",
    platform: "National Budget Flow Intelligence & Leakage Detection Platform (NBFILDP) v2.4",
    screenReader: "Screen Reader", langToggle: "हिन्दी", systemOnline: "System Online",
    home: "HOME", liveAlerts: "📣 LIVE ALERTS", pfms: "PFMS",
    budgetIntel: "Budget Intelligence", critAlert: "CRITICAL ALERT",
    navOverview: "Dashboard Home", navAnomaly: "Anomaly Detection",
    navForecast: "Forecast Engine", navRealloc: "Reallocation AI",
    navSim: "Policy Simulation", navGeo: "Geographic Map",
    navWarn: "Early Warnings", navAI: "AI Assistant",
    totalBudget: "Total Budget (BE)", totalExp: "Total Expenditure",
    utilRate: "Utilisation Rate", critAnom: "Critical Anomalies",
    lapseRiskDepts: "Lapse Risk Depts", activeAlerts: "Active Alerts",
    monthlyTrend: "Monthly Expenditure Trend — Department-wise (₹ Cr)",
    budgetUtil: "Budget Utilisation Breakdown",
    deptAlloc: "Department-wise Allocation vs Projected Expenditure",
    dataSource: "Data from PFMS, CGA and State Treasury Portals. All figures in ₹ Crore. FY 2024-25 as of 31 December 2024.",
    spent: "Spent", committed: "Committed", unspent: "Unspent", utilised: "UTILISED",
    budgetEstBE: "Budget Estimate (BE)", projExp: "Projected Expenditure",
    anomNotice: "CRITICAL anomalies detected by Isolation Forest + Z-Score engine. Immediate review required.",
    critical: "Critical", warnings: "Warnings", avgRisk: "Avg Risk Score",
    anomRegister: "Anomaly Risk Register — Department-wise",
    dept: "Department", avgSpend: "Avg Spend", curSpend: "Current Spend",
    anomScore: "Anomaly Score", flag: "Flag", riskLvl: "Risk Level", score: "Score",
    forecastNotice: "Forecasts use Prophet + ARIMA ensemble. Red dashed line = budget target. Shaded = actual spend so far.",
    budgetEst: "Budget Estimate", projSpend: "Projected Spend",
    potLapse: "Potential Lapse", lapseRisk: "Lapse Risk",
    lapseTable: "All Departments — Lapse Risk Table",
    beCr: "BE (₹ Cr)", projCr: "Projected (₹ Cr)", lapseCr: "Lapse (₹ Cr)", level: "Level",
    reallocNotice: "AI-generated reallocation suggestions using Linear Programming. Subject to Finance Ministry approval per GFR Rule 14 & Appropriation Act.",
    reallocTitle: "Optimal Reallocation Recommendations",
    approve: "✓ Approve", approved: "✓ APPROVED", reject: "Reject",
    runLP: "🔄 Run LP Optimization Engine", optDone: "✓ Optimization Complete",
    utilGain: "Utilisation gain:", avgROI: "Avg ROI:", confidence: "Confidence:",
    simNotice: "Adjust budget sliders and click Run Simulation to see projected policy outcomes using Monte Carlo modelling.",
    adjControls: "Budget Adjustment Controls",
    curBE: "Current BE (₹ Cr)", adjustment: "Adjustment", changePct: "Change %", simBE: "Simulated BE",
    runSim: "▶ Run Simulation", reset: "↺ Reset", netChange: "Net change:",
    simResults: "Simulation Results — Projected Outcomes", projUtil: "Projected Utilisation",
    lapsReduction: "Fund Lapse Reduction", publicImpact: "Public Impact Index",
    mapNotice: "Green ≥72% utilisation | Amber 48–72% | Red <48% or anomaly detected. Click a state to see district breakdown.",
    avgUtil: "avg utilisation", districtCol: "District", allocated: "Allocated",
    utilCol: "Utilisation", statusCol: "Status", anomalyCol: "Anomaly", flagged: "⚠ FLAGGED",
    acknowledge: "✓ Acknowledge", acknowledged: "✓ ACKNOWLEDGED",
    escalate: "Escalate", actionLbl: "Action", all: "ALL",
    aiHeader: "PFMS AI Budget Analyst — Powered by LLaMA 3.2", ragEnabled: "RAG ENABLED",
    aiWelcome: "नमस्ते। I am the PFMS Budget Intelligence Assistant.\n\nI have analysed FY 2024-25 data:\n• ₹50,000 Cr across 8 states & 8 departments\n• ML anomaly detection results\n• Fund lapse forecasts\n\nAsk me anything about budget flows, district risks, or reallocation.",
    q1: "Which districts are likely to waste funds?",
    q2: "Show top corruption risks",
    q3: "Which departments will lapse funds?",
    q4: "Recommend budget reallocations",
    typeQuery: "Type your query and press Enter…", submit: "Submit", analysing: "Analysing…",
    pfmsAnalyst: "PFMS BUDGET ANALYST",
    aboutUs: "About Us", contactUs: "Contact Us", rti: "RTI", disclaimer: "Disclaimer",
    accessibility: "Accessibility", privacy: "Privacy Policy", help: "Help",
    footerTitle: "National Budget Flow Intelligence & Leakage Detection Platform (NBFILDP)",
    footerAddr: "Ministry of Finance, Dept of Expenditure, Government of India | New Delhi — 110 001",
    footerRights: "Government of India. All Rights Reserved.",
    digitalIndia: "DIGITAL INDIA",
    districtBreakdown: "District Breakdown",
    utilisationBreakdown: "Utilisation",
    beTarget: "BE Target", actual: "Actual", forecast: "Forecast",
    expenditureTraj: "Expenditure Trajectory",
  },
  hi: {
    govLabel: "भारत सरकार — GOVERNMENT OF INDIA",
    ministry: "वित्त मंत्रालय — व्यय विभाग",
    platformHindi: "राष्ट्रीय बजट प्रवाह बुद्धिमत्ता एवं रिसाव पहचान मंच",
    platform: "राष्ट्रीय बजट प्रवाह बुद्धिमत्ता एवं रिसाव पहचान मंच (NBFILDP) v2.4",
    screenReader: "स्क्रीन रीडर", langToggle: "English", systemOnline: "सिस्टम चालू",
    home: "होम", liveAlerts: "📣 लाइव अलर्ट", pfms: "पीएफएमएस",
    budgetIntel: "बजट बुद्धिमत्ता", critAlert: "गंभीर अलर्ट",
    navOverview: "डैशबोर्ड होम", navAnomaly: "विसंगति पहचान",
    navForecast: "पूर्वानुमान इंजन", navRealloc: "पुनर्आवंटन AI",
    navSim: "नीति अनुकार", navGeo: "भौगोलिक मानचित्र",
    navWarn: "प्रारंभिक चेतावनी", navAI: "AI सहायक",
    totalBudget: "कुल बजट (BE)", totalExp: "कुल व्यय",
    utilRate: "उपयोग दर", critAnom: "गंभीर विसंगतियाँ",
    lapseRiskDepts: "लैप्स जोखिम विभाग", activeAlerts: "सक्रिय अलर्ट",
    monthlyTrend: "मासिक व्यय प्रवृत्ति — विभागवार (₹ करोड़)",
    budgetUtil: "बजट उपयोग विवरण",
    deptAlloc: "विभागवार आवंटन बनाम अनुमानित व्यय",
    dataSource: "PFMS, CGA और राज्य खजाना पोर्टल से डेटा। सभी आंकड़े ₹ करोड़ में। FY 2024-25, 31 दिसंबर 2024 तक।",
    spent: "खर्च", committed: "प्रतिबद्ध", unspent: "अव्ययित", utilised: "उपयोग",
    budgetEstBE: "बजट अनुमान (BE)", projExp: "अनुमानित व्यय",
    anomNotice: "गंभीर विसंगतियाँ आइसोलेशन फॉरेस्ट + Z-स्कोर इंजन द्वारा पहचानी गईं। तत्काल समीक्षा आवश्यक।",
    critical: "गंभीर", warnings: "चेतावनियाँ", avgRisk: "औसत जोखिम स्कोर",
    anomRegister: "विसंगति जोखिम रजिस्टर — विभागवार",
    dept: "विभाग", avgSpend: "औसत व्यय", curSpend: "वर्तमान व्यय",
    anomScore: "विसंगति स्कोर", flag: "फ्लैग", riskLvl: "जोखिम स्तर", score: "स्कोर",
    forecastNotice: "पूर्वानुमान Prophet + ARIMA समूह का उपयोग करते हैं। लाल बिंदीदार रेखा = बजट लक्ष्य।",
    budgetEst: "बजट अनुमान", projSpend: "अनुमानित व्यय",
    potLapse: "संभावित लैप्स", lapseRisk: "लैप्स जोखिम",
    lapseTable: "सभी विभाग — लैप्स जोखिम तालिका",
    beCr: "BE (₹ करोड़)", projCr: "अनुमानित (₹ करोड़)", lapseCr: "लैप्स (₹ करोड़)", level: "स्तर",
    reallocNotice: "AI-जनित पुनर्आवंटन सुझाव। GFR नियम 14 और विनियोग अधिनियम के अनुसार वित्त मंत्रालय की मंजूरी आवश्यक।",
    reallocTitle: "इष्टतम पुनर्आवंटन सिफारिशें",
    approve: "✓ स्वीकृत करें", approved: "✓ स्वीकृत", reject: "अस्वीकार",
    runLP: "🔄 LP अनुकूलन इंजन चलाएँ", optDone: "✓ अनुकूलन पूर्ण",
    utilGain: "उपयोग लाभ:", avgROI: "औसत ROI:", confidence: "विश्वास:",
    simNotice: "बजट स्लाइडर समायोजित करें और Monte Carlo मॉडलिंग से अनुमानित नीति परिणाम देखें।",
    adjControls: "बजट समायोजन नियंत्रण",
    curBE: "वर्तमान BE (₹ करोड़)", adjustment: "समायोजन", changePct: "परिवर्तन %", simBE: "अनुकरणीय BE",
    runSim: "▶ सिमुलेशन चलाएँ", reset: "↺ रीसेट", netChange: "कुल परिवर्तन:",
    simResults: "सिमुलेशन परिणाम — अनुमानित परिणाम", projUtil: "अनुमानित उपयोग",
    lapsReduction: "निधि लैप्स में कमी", publicImpact: "सार्वजनिक प्रभाव सूचकांक",
    mapNotice: "हरा ≥72% उपयोग | अंबर 48–72% | लाल <48% या विसंगति। जिला विवरण के लिए राज्य पर क्लिक करें।",
    avgUtil: "औसत उपयोग", districtCol: "जिला", allocated: "आवंटित",
    utilCol: "उपयोग", statusCol: "स्थिति", anomalyCol: "विसंगति", flagged: "⚠ चिह्नित",
    acknowledge: "✓ स्वीकार करें", acknowledged: "✓ स्वीकृत",
    escalate: "आगे बढ़ाएँ", actionLbl: "कार्रवाई", all: "सभी",
    aiHeader: "PFMS AI बजट विश्लेषक — LLaMA 3.2 द्वारा संचालित", ragEnabled: "RAG सक्षम",
    aiWelcome: "नमस्ते। मैं PFMS बजट बुद्धिमत्ता सहायक हूँ।\n\nमैंने FY 2024-25 डेटा का विश्लेषण किया है:\n• 8 राज्यों और 8 विभागों में ₹50,000 करोड़\n• ML विसंगति पहचान परिणाम\n• निधि लैप्स पूर्वानुमान\n\nबजट प्रवाह, जिला जोखिम या पुनर्आवंटन के बारे में कुछ भी पूछें।",
    q1: "कौन से जिले धन बर्बाद करने की संभावना रखते हैं?",
    q2: "शीर्ष भ्रष्टाचार जोखिम दिखाएँ",
    q3: "कौन से विभाग धन लैप्स करेंगे?",
    q4: "बजट पुनर्आवंटन की सिफारिश करें",
    typeQuery: "अपनी क्वेरी टाइप करें और Enter दबाएँ…", submit: "जमा करें", analysing: "विश्लेषण हो रहा है…",
    pfmsAnalyst: "PFMS बजट विश्लेषक",
    aboutUs: "हमारे बारे में", contactUs: "संपर्क करें", rti: "RTI", disclaimer: "अस्वीकरण",
    accessibility: "पहुँच", privacy: "गोपनीयता नीति", help: "सहायता",
    footerTitle: "राष्ट्रीय बजट प्रवाह बुद्धिमत्ता एवं रिसाव पहचान मंच (NBFILDP)",
    footerAddr: "वित्त मंत्रालय, व्यय विभाग, भारत सरकार | नई दिल्ली — 110 001",
    footerRights: "भारत सरकार। सर्वाधिकार सुरक्षित।",
    digitalIndia: "डिजिटल इंडिया",
    districtBreakdown: "जिला विवरण",
    utilisationBreakdown: "उपयोग",
    beTarget: "BE लक्ष्य", actual: "वास्तविक", forecast: "पूर्वानुमान",
    expenditureTraj: "व्यय प्रक्षेपवक्र",
  }
};

// ── REUSABLE GOI COMPONENTS ──────────────────────────────────
function Panel({ title, sub, children, accent = C.navy, collapsible = false, badge = null }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ border:`1px solid ${C.border}`, borderRadius:4, marginBottom:16, overflow:"hidden" }}>
      <div onClick={collapsible ? () => setOpen(p => !p) : undefined}
        style={{ background:"linear-gradient(180deg,#F0F6FF,#E4EDF8)", borderBottom:`1px solid ${C.border}`,
          padding:"8px 14px", display:"flex", justifyContent:"space-between", alignItems:"center",
          borderLeft:`4px solid ${accent}`, cursor: collapsible ? "pointer" : "default" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontWeight:700, color:C.navy, fontSize:"0.9em" }}>{title}</span>
          {sub && <span style={{ fontSize:"0.75em", color:C.textLight, marginLeft:4 }}>{sub}</span>}
          {badge && <span style={{ background:badge.bg, color:badge.color, fontSize:"0.7em",
            fontWeight:700, padding:"2px 8px", borderRadius:2, marginLeft:6 }}>{badge.text}</span>}
        </div>
        {collapsible && <span style={{ color:C.navyLt, fontSize:"0.75em" }}>{open ? "▲" : "▼"}</span>}
      </div>
      {open && <div style={{ padding:16, background:C.white }}>{children}</div>}
    </div>
  );
}

function GovNotice({ type, text }) {
  const s = {
    info:{bg:"#EBF5FB",border:"#85C1E9",color:"#1A5276",icon:"ℹ"},
    warn:{bg:C.amberLt,border:"#F9A825",color:"#7D5A00",icon:"⚠"},
    alert:{bg:C.redLt,border:"#EF9A9A",color:C.red,icon:"🚨"},
    success:{bg:C.successLt,border:"#A9DFBF",color:C.success,icon:"✓"}
  }[type] || {};
  return (
    <div style={{ background:s.bg, border:`1px solid ${s.border}`, color:s.color,
      padding:"8px 13px", borderRadius:3, fontSize:"0.85em", marginBottom:14 }}>
      {s.icon} {text}
    </div>
  );
}

function StatusBadge({ level, text }) {
  const m = {
    HIGH:{bg:C.redLt,color:C.red}, MEDIUM:{bg:C.amberLt,color:C.amber},
    LOW:{bg:C.successLt,color:C.success}, CRITICAL:{bg:C.redLt,color:C.red},
    WARNING:{bg:C.amberLt,color:C.amber}, NORMAL:{bg:C.successLt,color:C.success},
    EFFICIENT:{bg:C.successLt,color:C.success}, "AT RISK":{bg:C.redLt,color:C.red},
    MODERATE:{bg:C.amberLt,color:C.amber}
  }[level] || {bg:"#eee",color:"#333"};
  return (
    <span style={{ background:m.bg, color:m.color, fontWeight:700, fontSize:"0.78em",
      padding:"2px 8px", borderRadius:2, whiteSpace:"nowrap" }}>{text || level}</span>
  );
}

function ProgressBar({ value, max = 100, color = C.sky, height = 7 }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <div style={{ flex:1, background:"#E0E0E0", borderRadius:2, height, overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:color, borderRadius:2 }} />
      </div>
      <span style={{ fontSize:"0.78em", minWidth:32, color:C.textMid, fontWeight:600 }}>{pct}%</span>
    </div>
  );
}

function SectionTitle({ text, sub, icon }) {
  return (
    <div style={{ borderBottom:`3px solid ${C.saffron}`, paddingBottom:8, marginBottom:16,
      display:"flex", alignItems:"center", gap:10 }}>
      {icon && <span style={{ fontSize:"1.2em" }}>{icon}</span>}
      <div>
        <h2 style={{ fontSize:"1.1em", fontWeight:700, color:C.navy, margin:0 }}>{text}</h2>
        {sub && <p style={{ fontSize:"0.8em", color:C.textLight, margin:"3px 0 0" }}>{sub}</p>}
      </div>
    </div>
  );
}

function AshokaEmblem({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <circle cx="26" cy="22" r="14" fill="none" stroke={C.gold} strokeWidth="1.2"/>
      <circle cx="26" cy="22" r="2.4" fill={C.gold}/>
      {Array.from({length:24}).map((_,i) => {
        const a = (i / 24) * Math.PI * 2;
        return <line key={i} x1={26+Math.cos(a)*4} y1={22+Math.sin(a)*4}
          x2={26+Math.cos(a)*13} y2={22+Math.sin(a)*13}
          stroke={C.gold} strokeWidth="0.8" strokeOpacity="0.72"/>;
      })}
      {[[-4.5,8],[4.5,8],[0,5.5]].map(([dx,dy],i) => (
        <ellipse key={i} cx={26+dx} cy={22+dy} rx="2.8" ry="2.2" fill={C.gold} opacity="0.9"/>
      ))}
      <text x="26" y="47" textAnchor="middle" fontSize="4.8"
        fill={C.gold} fontFamily="serif" letterSpacing="0.6">सत्यमेव जयते</text>
    </svg>
  );
}

// ── OVERVIEW ─────────────────────────────────────────────────
function Overview({ t }) {
  const totalAlloc = FORECAST.reduce((a,b) => a + b.allocated, 0);
  const totalSpent = Math.round(totalAlloc * 0.695);
  const deptBar = FORECAST.map(d => ({
    name: d.dept.substring(0,7), allocated: d.allocated, predicted: d.predicted
  }));
  const pieData = [
    {name:t.spent, value:totalSpent, color:C.sky},
    {name:t.committed, value:Math.round(totalAlloc*0.1), color:C.saffron},
    {name:t.unspent, value:totalAlloc - totalSpent - Math.round(totalAlloc*0.1), color:"#FFCDD2"},
  ];
  return (
    <div>
      <GovNotice type="info" text={t.dataSource}/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(160px, 1fr))", gap:10, marginBottom:14 }}>
        {[
          {label:t.totalBudget, val:`₹${(totalAlloc/1000).toFixed(0)}K Cr`, color:C.navy},
          {label:t.totalExp, val:`₹${(totalSpent/1000).toFixed(1)}K Cr`, color:C.success},
          {label:t.utilRate, val:"69.5%", color:C.sky},
          {label:t.critAnom, val:ANOMALIES.filter(a=>a.type==="CRITICAL").length, color:C.red},
          {label:t.lapseRiskDepts, val:FORECAST.filter(f=>f.riskLevel!=="LOW").length, color:C.amber},
          {label:t.activeAlerts, val:EARLY_WARNINGS.length, color:C.purple},
        ].map(({label,val,color}) => (
          <div key={label} style={{ background:C.white, border:`1px solid ${C.border}`,
            borderTop:`3px solid ${color}`, padding:"11px 13px", borderRadius:4 }}>
            <div style={{ fontSize:"0.72em", color:C.textLight, marginBottom:5 }}>{label}</div>
            <div style={{ fontSize:"1.5em", fontWeight:700, color }}>{val}</div>
          </div>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1.6fr) minmax(0,1fr)", gap:14, marginBottom:14 }}>
        <Panel title={t.monthlyTrend} collapsible>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY}>
              <defs>
                {["Health","Education","Infrastructure","Agriculture","Defence"].map((d,i) => (
                  <linearGradient key={i} id={`g${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CC[i]} stopOpacity={0.35}/>
                    <stop offset="95%" stopColor={CC[i]} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4EDF8"/>
              <XAxis dataKey="month" tick={{fontSize:11,fill:C.textLight}}/>
              <YAxis tick={{fontSize:11,fill:C.textLight}}/>
              <Tooltip contentStyle={{fontSize:12,border:`1px solid ${C.border}`,borderRadius:3}}/>
              <Legend wrapperStyle={{fontSize:11}}/>
              {["Health","Education","Infrastructure","Agriculture","Defence"].map((d,i) => (
                <Area key={d} type="monotone" dataKey={d} stackId="1"
                  stroke={CC[i]} fill={`url(#g${i})`} strokeWidth={1.8}/>
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title={t.budgetUtil} collapsible>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", paddingTop:4 }}>
            <div style={{ position:"relative", width:170, height:170 }}>
              <ResponsiveContainer width={170} height={170}>
                <PieChart>
                  <Pie data={pieData} cx={82} cy={82} innerRadius={50} outerRadius={75}
                    dataKey="value" strokeWidth={0}>
                    {pieData.map(({color},i) => <Cell key={i} fill={color}/>)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position:"absolute", top:"50%", left:"50%",
                transform:"translate(-50%,-50%)", textAlign:"center" }}>
                <div style={{ fontSize:"1.2em", fontWeight:700, color:C.navy }}>69.5%</div>
                <div style={{ fontSize:"0.65em", color:C.textLight }}>{t.utilised}</div>
              </div>
            </div>
            {pieData.map(({name,value,color}) => (
              <div key={name} style={{ display:"flex", justifyContent:"space-between",
                width:"100%", padding:"4px 0", borderBottom:`1px solid ${C.border}`, fontSize:"0.78em" }}>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={{ width:9, height:9, background:color, borderRadius:2 }}/>{name}
                </div>
                <strong style={{ color:C.navy }}>₹{(value/1000).toFixed(1)}K Cr</strong>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title={t.deptAlloc} collapsible>
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={deptBar} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E4EDF8"/>
            <XAxis dataKey="name" tick={{fontSize:11,fill:C.textLight}}/>
            <YAxis tick={{fontSize:11,fill:C.textLight}}/>
            <Tooltip formatter={v => `₹${v.toLocaleString("en-IN")} Cr`}
              contentStyle={{fontSize:12,border:`1px solid ${C.border}`,borderRadius:3}}/>
            <Legend wrapperStyle={{fontSize:11}}/>
            <Bar dataKey="allocated" fill="#D6EAF8" stroke={C.sky} strokeWidth={1}
              radius={[2,2,0,0]} name={t.budgetEstBE}/>
            <Bar dataKey="predicted" fill="#D5F5E3" stroke={C.success} strokeWidth={1}
              radius={[2,2,0,0]} name={t.projExp}/>
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}

// ── ANOMALY ───────────────────────────────────────────────────
function AnomalyDetection({ t }) {
  return (
    <div>
      <GovNotice type="alert"
        text={`${ANOMALIES.filter(a=>a.type==="CRITICAL").length} ${t.anomNotice}`}/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:16 }}>
        {[
          {label:t.critical, val:ANOMALIES.filter(a=>a.type==="CRITICAL").length, color:C.red},
          {label:t.warnings, val:ANOMALIES.filter(a=>a.type==="WARNING").length, color:C.amber},
          {label:t.avgRisk,  val:Math.round(ANOMALIES.reduce((a,b)=>a+b.riskScore,0)/ANOMALIES.length)+"/100", color:C.sky},
        ].map(({label,val,color}) => (
          <div key={label} style={{ background:C.white, border:`1px solid ${C.border}`,
            borderLeft:`5px solid ${color}`, padding:"12px 16px", borderRadius:4 }}>
            <div style={{ fontSize:"0.78em", color:C.textLight, marginBottom:4 }}>{label}</div>
            <div style={{ fontSize:"1.7em", fontWeight:700, color }}>{val}</div>
          </div>
        ))}
      </div>
      <Panel title={t.anomRegister} accent={C.red}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.9em" }}>
          <thead>
            <tr style={{ background:C.navy }}>
              {[t.dept,t.avgSpend,t.curSpend,t.anomScore,t.flag,t.riskLvl,t.score].map(h => (
                <th key={h} style={{ padding:"8px 10px", color:C.white, textAlign:"left", fontSize:"0.78em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ANOMALIES.sort((a,b) => b.riskScore - a.riskScore).map((a,i) => (
              <tr key={a.dept} style={{ background: a.type==="CRITICAL" ? C.redLt : a.type==="WARNING" ? C.amberLt : i%2===0 ? C.white : C.rowAlt }}>
                <td style={{ padding:"8px 10px", fontWeight:700, color:C.navy, borderBottom:`1px solid ${C.border}` }}>{a.dept}</td>
                <td style={{ padding:"8px 10px", borderBottom:`1px solid ${C.border}` }}>₹{a.avgSpend}</td>
                <td style={{ padding:"8px 10px", fontWeight:600, color:a.type!=="NORMAL"?C.red:C.text, borderBottom:`1px solid ${C.border}` }}>₹{a.curSpend}</td>
                <td style={{ padding:"8px 10px", borderBottom:`1px solid ${C.border}` }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ flex:1, background:"#E0E0E0", borderRadius:2, height:6, overflow:"hidden" }}>
                      <div style={{ width:`${a.anomalyScore}%`, height:"100%",
                        background: a.type==="CRITICAL" ? C.red : a.type==="WARNING" ? C.amber : C.success }}/>
                    </div>
                    <span style={{ fontSize:"0.85em", fontWeight:700, minWidth:28 }}>{a.anomalyScore}</span>
                  </div>
                </td>
                <td style={{ padding:"8px 10px", fontSize:"0.82em", borderBottom:`1px solid ${C.border}` }}>{a.flag}</td>
                <td style={{ padding:"8px 10px", borderBottom:`1px solid ${C.border}` }}><StatusBadge level={a.type}/></td>
                <td style={{ padding:"8px 10px", fontWeight:700, borderBottom:`1px solid ${C.border}`,
                  color: a.riskScore>60 ? C.red : a.riskScore>35 ? C.amber : C.success }}>{a.riskScore}/100</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

// ── FORECAST ──────────────────────────────────────────────────
function ForecastEngine({ t }) {
  const [selDept, setSelDept] = useState("Infrastructure");
  const fd = FORECAST.find(f => f.dept === selDept) || FORECAST[0];
  const trend = ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"].map((m,i) => ({
    month: m,
    actual:    i < 9  ? Math.round(fd.predicted * (i+1)/12 * (0.85 + ((i*7+3)%10)*0.03)) : null,
    predicted: i >= 8 ? Math.round(fd.predicted * (i+1)/12) : null,
    target:    Math.round(fd.allocated * (i+1)/12),
  }));
  return (
    <div>
      <GovNotice type="warn" text={t.forecastNotice}/>
      <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
        {DEPTS.map(d => (
          <button key={d} onClick={() => setSelDept(d)} style={{
            background: selDept===d ? C.navy : C.white, color: selDept===d ? C.white : C.navy,
            border:`1px solid ${selDept===d ? C.navy : C.border}`,
            borderRadius:3, padding:"5px 12px", fontSize:"0.85em", cursor:"pointer",
            fontWeight: selDept===d ? 700 : 400 }}>
            {d}
          </button>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:14 }}>
        {[
          {label:t.budgetEst, value:`₹${fd.allocated.toLocaleString("en-IN")} Cr`, color:C.navy},
          {label:t.projSpend, value:`₹${fd.predicted.toLocaleString("en-IN")} Cr`, color: fd.riskLevel==="HIGH"?C.red:fd.riskLevel==="MEDIUM"?C.amber:C.success},
          {label:t.potLapse,  value:`₹${fd.unutilized.toLocaleString("en-IN")} Cr`, color:C.red},
          {label:t.lapseRisk, value:`${fd.lapsRisk}%`, color: fd.lapsRisk>42?C.red:fd.lapsRisk>22?C.amber:C.success},
        ].map(({label,value,color}) => (
          <div key={label} style={{ background:C.white, border:`1px solid ${C.border}`,
            borderTop:`3px solid ${color}`, padding:"12px 14px", borderRadius:3 }}>
            <div style={{ fontSize:"0.72em", color:C.textLight, marginBottom:5 }}>{label}</div>
            <div style={{ fontSize:"1.2em", fontWeight:700, color }}>{value}</div>
            <StatusBadge level={fd.riskLevel}/>
          </div>
        ))}
      </div>
      <Panel title={`${selDept} — ${t.expenditureTraj}`}>
        <ResponsiveContainer width="100%" height={240}>
          <ComposedChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E4EDF8"/>
            <XAxis dataKey="month" tick={{fontSize:11}}/>
            <YAxis tick={{fontSize:11}}/>
            <Tooltip contentStyle={{fontSize:12,border:`1px solid ${C.border}`,borderRadius:3}}/>
            <Legend wrapperStyle={{fontSize:11}}/>
            <Bar dataKey="actual" fill={C.skyLt} stroke={C.sky} strokeWidth={1} name={t.actual}/>
            <Line type="monotone" dataKey="target" stroke={C.red} strokeWidth={1.5}
              strokeDasharray="6 3" dot={false} name={t.beTarget}/>
            <Line type="monotone" dataKey="predicted" stroke={C.amber} strokeWidth={2}
              strokeDasharray="5 3" dot={{r:3}} name={t.forecast}/>
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>
      <Panel title={t.lapseTable} collapsible accent={C.red}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.85em" }}>
          <thead>
            <tr style={{ background:C.navy }}>
              {[t.dept,t.beCr,t.projCr,t.utilisationBreakdown,t.lapseCr,`${t.lapseRisk} %`,t.level].map(h => (
                <th key={h} style={{ padding:"7px 10px", color:C.white, textAlign:"left", fontSize:"0.78em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FORECAST.sort((a,b) => b.lapsRisk-a.lapsRisk).map((d,i) => (
              <tr key={d.dept} onClick={() => setSelDept(d.dept)} style={{ cursor:"pointer",
                background: d.riskLevel==="HIGH" ? C.redLt : d.riskLevel==="MEDIUM" ? C.amberLt : i%2===0 ? C.white : C.rowAlt }}>
                <td style={{ padding:"7px 10px", fontWeight:700, color:C.navy, borderBottom:`1px solid ${C.border}` }}>{d.dept}</td>
                <td style={{ padding:"7px 10px", borderBottom:`1px solid ${C.border}` }}>₹{d.allocated.toLocaleString("en-IN")}</td>
                <td style={{ padding:"7px 10px", borderBottom:`1px solid ${C.border}` }}>₹{d.predicted.toLocaleString("en-IN")}</td>
                <td style={{ padding:"7px 10px", borderBottom:`1px solid ${C.border}` }}>
                  <ProgressBar value={d.predicted} max={d.allocated}
                    color={d.riskLevel==="HIGH"?C.red:d.riskLevel==="MEDIUM"?C.amber:C.success} height={6}/>
                </td>
                <td style={{ padding:"7px 10px", fontWeight:600, color:C.red, borderBottom:`1px solid ${C.border}` }}>₹{d.unutilized.toLocaleString("en-IN")}</td>
                <td style={{ padding:"7px 10px", fontWeight:700, borderBottom:`1px solid ${C.border}`,
                  color: d.lapsRisk>42?C.red:d.lapsRisk>22?C.amber:C.success }}>{d.lapsRisk}%</td>
                <td style={{ padding:"7px 10px", borderBottom:`1px solid ${C.border}` }}><StatusBadge level={d.riskLevel}/></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

// ── REALLOCATION ──────────────────────────────────────────────
function ReallocationAI({ t }) {
  const [approved, setApproved] = useState({});
  const [optimized, setOptimized] = useState(false);
  return (
    <div>
      <GovNotice type="warn" text={t.reallocNotice}/>
      <Panel title={t.reallocTitle} accent={C.saffron}>
        {REALLOC.map((r,i) => (
          <div key={i} style={{ border:`1px solid ${approved[i] ? "#A9DFBF" : C.border}`,
            borderRadius:4, padding:"12px 16px", marginBottom:10,
            background: approved[i] ? C.successLt : i%2===0 ? C.white : C.rowAlt }}>
            <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
              <div style={{ background:C.navy, color:C.white, width:28, height:28, borderRadius:"50%",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontWeight:700, fontSize:"0.85em", flexShrink:0 }}>{i+1}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4, flexWrap:"wrap" }}>
                  <span style={{ fontWeight:700, color:C.red, fontSize:"0.9em" }}>{r.from}</span>
                  <span style={{ color:C.sky, fontSize:"1.1em" }}>→</span>
                  <span style={{ fontWeight:700, color:C.success, fontSize:"0.9em" }}>{r.to}</span>
                  <StatusBadge level={r.impact}/>
                  <span style={{ fontSize:"0.72em", color:C.textLight, marginLeft:"auto" }}>{t.confidence} {r.confidence}%</span>
                </div>
                <div style={{ fontSize:"0.82em", color:C.textMid, marginBottom:6 }}>📋 {r.reason}</div>
                <div style={{ display:"flex", gap:16, fontSize:"0.78em", flexWrap:"wrap" }}>
                  <span>💰 <strong style={{ color:C.navy }}>₹{r.amount.toLocaleString()} Cr</strong></span>
                  <span>📈 ROI: <strong style={{ color:C.success }}>{r.roi}x</strong></span>
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:5, flexShrink:0 }}>
                {!approved[i]
                  ? <button onClick={() => setApproved(p=>({...p,[i]:true}))} style={{
                      background:C.saffron, border:"none", color:C.white, padding:"5px 12px",
                      borderRadius:3, fontSize:"0.78em", cursor:"pointer", fontWeight:700 }}>{t.approve}</button>
                  : <span style={{ fontSize:"0.72em", color:C.success, fontWeight:700, padding:"5px 10px",
                      background:C.successLt, borderRadius:3 }}>{t.approved}</span>}
                <button style={{ background:C.redLt, border:`1px solid ${C.red}`, color:C.red,
                  padding:"5px 12px", borderRadius:3, fontSize:"0.78em", cursor:"pointer" }}>{t.reject}</button>
              </div>
            </div>
          </div>
        ))}
        <div style={{ textAlign:"center", marginTop:12 }}>
          {!optimized
            ? <button onClick={() => setOptimized(true)} style={{ background:C.navy, border:"none",
                color:C.white, padding:"10px 28px", borderRadius:3, fontSize:"0.9em",
                cursor:"pointer", fontWeight:700 }}>{t.runLP}</button>
            : <div style={{ background:C.successLt, border:`1px solid #A9DFBF`, borderRadius:4, padding:"14px 20px" }}>
                <div style={{ fontWeight:700, color:C.success, marginBottom:8 }}>{t.optDone}</div>
                <div style={{ display:"flex", gap:16, justifyContent:"center", fontSize:"0.9em" }}>
                  <span>₹{REALLOC.reduce((a,b)=>a+b.amount,0).toLocaleString()} Cr</span>
                  <span>{t.utilGain} <strong style={{ color:C.success }}>+8.3%</strong></span>
                  <span>{t.avgROI} <strong style={{ color:C.success }}>3.1x</strong></span>
                </div>
              </div>}
        </div>
      </Panel>
    </div>
  );
}

// ── POLICY SIM ────────────────────────────────────────────────
function PolicySim({ t }) {
  const [adj, setAdj] = useState(Object.fromEntries(DEPTS.map(d => [d, 0])));
  const [result, setResult] = useState(null);
  const totalAdj = Object.values(adj).reduce((a,b) => a+b, 0);
  return (
    <div>
      <GovNotice type="info" text={t.simNotice}/>
      <Panel title={t.adjControls} accent={C.sky}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.85em" }}>
          <thead>
            <tr style={{ background:C.navy }}>
              {[t.dept,t.curBE,t.adjustment,t.changePct,t.simBE].map(h => (
                <th key={h} style={{ padding:"7px 10px", color:C.white, fontSize:"0.78em", textAlign:"left" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FORECAST.map((d,i) => {
              const pct = adj[d.dept] || 0;
              const newAlloc = Math.round(d.allocated * (1 + pct/100));
              return (
                <tr key={d.dept} style={{ background: i%2===0 ? C.white : C.rowAlt }}>
                  <td style={{ padding:"7px 10px", fontWeight:700, color:C.navy, borderBottom:`1px solid ${C.border}` }}>{d.dept}</td>
                  <td style={{ padding:"7px 10px", borderBottom:`1px solid ${C.border}` }}>₹{d.allocated.toLocaleString("en-IN")}</td>
                  <td style={{ padding:"5px 10px", borderBottom:`1px solid ${C.border}` }}>
                    <input type="range" min={-50} max={50} value={pct}
                      onChange={e => setAdj(p => ({...p, [d.dept]: +e.target.value}))}
                      style={{ width:"100%", accentColor: pct>0 ? C.success : pct<0 ? C.red : C.sky }}/>
                  </td>
                  <td style={{ padding:"7px 10px", fontWeight:700, borderBottom:`1px solid ${C.border}`,
                    color: pct>0 ? C.success : pct<0 ? C.red : C.textLight }}>
                    {pct > 0 ? "+" : ""}{pct}%
                  </td>
                  <td style={{ padding:"7px 10px", fontWeight:600, borderBottom:`1px solid ${C.border}` }}>₹{newAlloc.toLocaleString("en-IN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div style={{ display:"flex", gap:10, marginTop:14, alignItems:"center" }}>
          <button onClick={() => setResult(true)} style={{ background:C.saffron, border:"none",
            color:C.white, padding:"9px 24px", borderRadius:3, fontSize:"0.9em",
            cursor:"pointer", fontWeight:700 }}>{t.runSim}</button>
          <button onClick={() => { setAdj(Object.fromEntries(DEPTS.map(d=>[d,0]))); setResult(null); }}
            style={{ background:C.white, border:`1px solid ${C.border}`, color:C.navy,
              padding:"9px 18px", borderRadius:3, fontSize:"0.9em", cursor:"pointer" }}>{t.reset}</button>
          <span style={{ fontSize:"0.85em", color:C.textLight, marginLeft:8 }}>
            {t.netChange} <strong style={{ color: totalAdj===0?C.textLight:totalAdj>0?C.success:C.red }}>
              {totalAdj > 0 ? "+" : ""}{totalAdj}%
            </strong>
          </span>
        </div>
      </Panel>
      {result && (
        <Panel title={t.simResults} accent={C.success}
          badge={{ text:"SIMULATION OUTPUT", bg:C.successLt, color:C.success }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
            {[
              {label:t.projUtil, value:`${Math.min(99, (69.5+totalAdj*0.12)).toFixed(1)}%`, color:C.success},
              {label:t.lapsReduction, value:`${Math.abs(totalAdj*0.8).toFixed(1)}%`, color:C.sky},
              {label:t.publicImpact, value:"8.4/10", color:C.purple},
            ].map(({label,value,color}) => (
              <div key={label} style={{ background:C.white, border:`1px solid ${C.border}`,
                borderTop:`3px solid ${color}`, padding:"12px 14px", textAlign:"center", borderRadius:3 }}>
                <div style={{ fontSize:"0.72em", color:C.textLight, marginBottom:5 }}>{label}</div>
                <div style={{ fontSize:"1.5em", fontWeight:700, color }}>{value}</div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

// ── GEO MAP ───────────────────────────────────────────────────
function GeoMap({ t }) {
  const [selState, setSelState] = useState(null);
  const stateData = STATES.map(st => {
    const dists = DISTRICTS.filter(d => d.state === st);
    const avg = Math.round(dists.reduce((a,b) => a+b.utilization, 0) / dists.length);
    return { state:st, avg, dists,
      status: avg >= 72 ? "EFFICIENT" : avg >= 48 ? "MODERATE" : "AT RISK" };
  });
  const SD = selState ? stateData.find(s => s.state === selState) : null;
  return (
    <div>
      <GovNotice type="info" text={t.mapNotice}/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:16 }}>
        {stateData.map(s => {
          const c = s.status==="EFFICIENT" ? C.success : s.status==="MODERATE" ? C.amber : C.red;
          const bg = s.status==="EFFICIENT" ? C.successLt : s.status==="MODERATE" ? C.amberLt : C.redLt;
          return (
            <div key={s.state} onClick={() => setSelState(selState===s.state ? null : s.state)}
              style={{ background:bg, border:`2px solid ${selState===s.state ? c : C.border}`,
                borderLeft:`5px solid ${c}`, borderRadius:4, padding:"12px 14px", cursor:"pointer" }}>
              <div style={{ fontWeight:700, color:C.navy, fontSize:"0.85em", marginBottom:4 }}>{s.state}</div>
              <div style={{ fontSize:"1.7em", fontWeight:700, color:c, marginBottom:3 }}>{s.avg}%</div>
              <div style={{ fontSize:"0.72em", color:C.textLight, marginBottom:6 }}>{t.avgUtil}</div>
              <div style={{ display:"flex", gap:4 }}>
                {s.dists.slice(0,5).map(d => (
                  <div key={d.district}
                    style={{ width:10, height:10, borderRadius:2,
                      background: d.status==="EFFICIENT" ? C.success : d.status==="MODERATE" ? C.amber : C.red }}/>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {SD && (
        <Panel title={`${SD.state} — ${t.districtBreakdown}`} accent={C.sky}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.85em" }}>
            <thead>
              <tr style={{ background:C.navy }}>
                {[t.districtCol,t.allocated,"Spent",t.utilCol,t.statusCol,t.anomalyCol].map(h => (
                  <th key={h} style={{ padding:"7px 10px", color:C.white, textAlign:"left", fontSize:"0.78em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SD.dists.map((d,i) => (
                <tr key={d.district} style={{ background: i%2===0 ? C.white : C.rowAlt }}>
                  <td style={{ padding:"6px 10px", fontWeight:600, color:C.navy, borderBottom:`1px solid ${C.border}` }}>{d.district}</td>
                  <td style={{ padding:"6px 10px", borderBottom:`1px solid ${C.border}` }}>₹{d.allocated.toLocaleString()}</td>
                  <td style={{ padding:"6px 10px", borderBottom:`1px solid ${C.border}` }}>₹{d.spent.toLocaleString()}</td>
                  <td style={{ padding:"6px 10px", borderBottom:`1px solid ${C.border}` }}>
                    <ProgressBar value={d.utilization}
                      color={d.status==="EFFICIENT"?C.success:d.status==="MODERATE"?C.amber:C.red} height={5}/>
                  </td>
                  <td style={{ padding:"6px 10px", borderBottom:`1px solid ${C.border}` }}><StatusBadge level={d.status}/></td>
                  <td style={{ padding:"6px 10px", borderBottom:`1px solid ${C.border}` }}>
                    {d.anomaly
                      ? <span style={{ color:C.red, fontWeight:700, fontSize:"0.78em" }}>{t.flagged}</span>
                      : <span style={{ color:C.textLight, fontSize:"0.78em" }}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
}

// ── EARLY WARNING ─────────────────────────────────────────────
function EarlyWarning({ t }) {
  const [ack, setAck] = useState({});
  const [filter, setFilter] = useState("ALL");
  const lvlColor = { CRITICAL:C.red, HIGH:C.amber, MEDIUM:C.purple, LOW:C.textLight };
  const lvlBg    = { CRITICAL:C.redLt, HIGH:C.amberLt, MEDIUM:C.purpleLt, LOW:C.offWhite };
  const filtered = filter === "ALL" ? EARLY_WARNINGS : EARLY_WARNINGS.filter(a => a.level === filter);
  return (
    <div>
      <div style={{ display:"flex", gap:10, marginBottom:14 }}>
        {[t.all,"CRITICAL","HIGH","MEDIUM"].map((f,i) => {
          const key = i===0 ? "ALL" : f;
          return (
            <button key={key} onClick={() => setFilter(key)} style={{
              background: filter===key ? C.navy : C.white, color: filter===key ? C.white : C.navy,
              border:`1px solid ${filter===key ? C.navy : C.border}`,
              padding:"6px 16px", borderRadius:3, fontSize:"0.85em", cursor:"pointer",
              fontWeight: filter===key ? 700 : 400 }}>{f}</button>
          );
        })}
      </div>
      {filtered.map(a => (
        <div key={a.id} style={{ border:`1px solid ${ack[a.id] ? "#A9DFBF" : lvlColor[a.level]+"50"}`,
          borderLeft:`5px solid ${ack[a.id] ? C.success : lvlColor[a.level]}`,
          borderRadius:4, padding:"12px 16px", marginBottom:10,
          background: ack[a.id] ? C.successLt : lvlBg[a.level] }}>
          <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:4, flexWrap:"wrap" }}>
                <span style={{ fontWeight:700, color:C.navy, fontSize:"0.9em" }}>{a.title}</span>
                <StatusBadge level={a.level}/>
              </div>
              <div style={{ fontSize:"0.85em", color:C.textMid, marginBottom:6, lineHeight:1.6 }}>{a.detail}</div>
              <div style={{ fontSize:"0.78em", color:C.textLight }}>🏢 {a.dept} &nbsp;|&nbsp; 📍 {a.district}, {a.state}</div>
              <div style={{ marginTop:6, padding:"6px 10px", background:"rgba(0,0,0,0.05)",
                borderRadius:3, fontSize:"0.82em", color:C.navy }}>
                📋 <strong>{t.actionLbl}:</strong> {a.action}
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
              {!ack[a.id]
                ? <button onClick={() => setAck(p=>({...p,[a.id]:true}))} style={{
                    background:C.saffron, border:"none", color:C.white, padding:"5px 12px",
                    borderRadius:3, fontSize:"0.78em", cursor:"pointer", fontWeight:700 }}>{t.acknowledge}</button>
                : <span style={{ fontSize:"0.72em", color:C.success, fontWeight:700, padding:"5px 10px",
                    background:C.successLt, borderRadius:3 }}>{t.acknowledged}</span>}
              <button style={{ background:C.redLt, border:`1px solid ${C.red}`, color:C.red,
                padding:"5px 12px", borderRadius:3, fontSize:"0.78em", cursor:"pointer" }}>{t.escalate}</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── AI ASSISTANT ──────────────────────────────────────────────
function AIAssistant({ t }) {
  const [msgs, setMsgs] = useState([{ role:"assistant", content: t.aiWelcome }]);
  const [inp, setInp] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [msgs, busy]);

  const SYSTEM = `You are the PFMS Budget Intelligence Analyst AI for the Government of India.
LIVE DATA — FY 2024-25:
Total Budget: ₹50,000 Crore | States: ${STATES.join(", ")}
ANOMALY ALERTS:
${ANOMALIES.filter(a=>a.type!=="NORMAL").map(a=>`• ${a.dept}: ${a.flag} | Risk ${a.riskScore}/100`).join("\n")}
FUND LAPSE FORECAST:
${FORECAST.filter(f=>f.riskLevel!=="LOW").map(f=>`• ${f.dept}: ${f.lapsRisk}% lapse risk | ₹${f.unutilized.toLocaleString()} Cr at risk`).join("\n")}
AT-RISK DISTRICTS:
${DISTRICTS.filter(d=>d.status==="AT RISK").slice(0,6).map(d=>`• ${d.district}, ${d.state}: ${d.utilization}% utilisation`).join("\n")}
Respond as a senior GoI finance analyst. Use GFR/PFMS terminology. Be specific with numbers. Use bullet points. Max 250 words.`;

  async function send(text) {
    if (!text.trim() || busy) return;
    setMsgs(p => [...p, { role:"user", content:text }]);
    setInp(""); setBusy(true);
    try {
      const res = await fetch("http://localhost:11434/api/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"llama3.2", stream:false,
          messages: [
            { role:"system", content:SYSTEM },
            ...msgs.map(m=>({role:m.role,content:m.content})),
            { role:"user", content:text }
          ]
        })
      });
      const data = await res.json();
      setMsgs(p => [...p, { role:"assistant", content:data.message?.content || "No response." }]);
    } catch {
      setMsgs(p => [...p, { role:"assistant", content:"⚠ Could not connect to Ollama. Make sure it's running." }]);
    }
    setBusy(false);
  }

  return (
    <div style={{ border:`1px solid ${C.border}`, borderRadius:4, overflow:"hidden" }}>
      <div style={{ background:C.navy, padding:"8px 14px", display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ width:9, height:9, borderRadius:"50%", background:"#4CAF50" }}/>
        <span style={{ color:C.white, fontSize:"0.9em", fontWeight:700 }}>{t.aiHeader}</span>
        <span style={{ marginLeft:"auto", fontSize:"0.72em", color:"#ffffffaa",
          background:"rgba(255,255,255,0.1)", padding:"2px 8px", borderRadius:2 }}>{t.ragEnabled}</span>
      </div>
      <div style={{ height:340, overflowY:"auto", padding:14, background:"#F7FAFD",
        display:"flex", flexDirection:"column", gap:10 }}>
        {msgs.map((m,i) => (
          <div key={i} style={{ display:"flex", gap:8,
            flexDirection: m.role==="user" ? "row-reverse" : "row", alignItems:"flex-start" }}>
            <div style={{ width:28, height:28, borderRadius:"50%", flexShrink:0,
              background: m.role==="user" ? C.saffron : C.navy,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"0.72em", color:C.white, fontWeight:700 }}>
              {m.role==="user" ? "U" : "AI"}
            </div>
            <div style={{ maxWidth:"80%", padding:"9px 13px", fontSize:"0.85em", lineHeight:1.7,
              whiteSpace:"pre-wrap",
              borderRadius: m.role==="user" ? "8px 0 8px 8px" : "0 8px 8px 8px",
              background: m.role==="user" ? C.saffronLt : C.white,
              border:`1px solid ${m.role==="user" ? "#FFD4B3" : C.border}` }}>
              {m.role==="assistant" && (
                <div style={{ fontSize:"0.72em", color:C.navyLt, fontWeight:700, marginBottom:5 }}>
                  {t.pfmsAnalyst}
                </div>
              )}
              {m.content}
            </div>
          </div>
        ))}
        {busy && (
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <div style={{ width:28, height:28, borderRadius:"50%", background:C.navy,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"0.72em", color:C.white, fontWeight:700 }}>AI</div>
            <div style={{ background:C.white, border:`1px solid ${C.border}`,
              borderRadius:"0 8px 8px 8px", padding:"9px 13px",
              display:"flex", gap:4, alignItems:"center" }}>
              {[0,1,2].map(j => (
                <div key={j} style={{ width:7, height:7, borderRadius:"50%", background:C.navy,
                  animation:`bounce 1.2s ${j*0.3}s infinite` }}/>
              ))}
              <span style={{ marginLeft:6, fontSize:"0.85em", color:C.textLight }}>{t.analysing}</span>
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>
      <div style={{ padding:"7px 12px", background:"#EEF4FA",
        borderTop:`1px solid ${C.border}`, display:"flex", gap:5, flexWrap:"wrap" }}>
        {[t.q1,t.q2,t.q3,t.q4].map((q,i) => (
          <button key={i} onClick={() => send(q)} style={{ background:C.white,
            border:`1px solid ${C.navyLt}`, color:C.navy,
            borderRadius:3, padding:"3px 9px", fontSize:"0.75em", cursor:"pointer" }}>{q}</button>
        ))}
      </div>
      <div style={{ padding:"9px 12px", borderTop:`1px solid ${C.border}`,
        display:"flex", gap:8, background:C.white }}>
        <input value={inp} onChange={e => setInp(e.target.value)}
          onKeyDown={e => e.key==="Enter" && send(inp)}
          placeholder={t.typeQuery}
          style={{ flex:1, border:`1px solid ${C.border}`, borderRadius:3,
            padding:"7px 11px", fontSize:"0.9em", outline:"none" }}/>
        <button onClick={() => send(inp)} disabled={busy} style={{
          background: busy ? C.textLight : C.saffron, border:"none",
          borderRadius:3, padding:"7px 20px", color:C.white,
          fontWeight:700, cursor: busy ? "not-allowed" : "pointer", fontSize:"0.9em" }}>{t.submit}</button>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────
export default function App() {
  const [view, setView]   = useState("overview");
  const [time, setTime]   = useState(new Date());
  const [zoom, setZoom]   = useState(1);
  const [lang, setLang]   = useState("en");
  const t = TR[lang];

  const NAVS = [
    { id:"overview",   label:t.navOverview,   icon:"🏠" },
    { id:"anomaly",    label:t.navAnomaly,    icon:"⚡" },
    { id:"forecast",   label:t.navForecast,   icon:"📈" },
    { id:"realloc",    label:t.navRealloc,    icon:"↔" },
    { id:"simulation", label:t.navSim,        icon:"🎛" },
    { id:"geomap",     label:t.navGeo,        icon:"🗺" },
    { id:"warnings",   label:t.navWarn,       icon:"🚨" },
    { id:"ai",         label:t.navAI,         icon:"🤖" },
  ];

  const critCount = ANOMALIES.filter(a => a.type === "CRITICAL").length;
  const currentNav = NAVS.find(n => n.id === view);

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // WebSocket (safe — no reconnectTimer bug)
  useEffect(() => {
    let ws = null;
    let retryTimeout = null;
    function connect() {
      try {
        ws = new WebSocket("ws://localhost:3001/");
        ws.onopen  = () => {};
        ws.onerror = () => { try { ws.close(); } catch {} };
        ws.onclose = () => { retryTimeout = setTimeout(connect, 8000); };
      } catch {
        retryTimeout = setTimeout(connect, 8000);
      }
    }
    connect();
    return () => {
      if (ws) { try { ws.close(); } catch {} }
      if (retryTimeout) clearTimeout(retryTimeout);
    };
  }, []);

  const moduleProps = { t };

  return (
    <div style={{ fontFamily:"'Segoe UI',Noto Sans,sans-serif", fontSize:15,
        background:"#F4F6F9", minHeight:"100vh", width:"100vw", overflowX:"hidden",
        color:"#1A1A2E", zoom: zoom }}>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:6px;height:6px;}
        ::-webkit-scrollbar-track{background:#E4EDF8;}
        ::-webkit-scrollbar-thumb{background:#9DB8CC;border-radius:3px;}
        @keyframes marquee{0%{transform:translateX(100%)}100%{transform:translateX(-120%)}}
        @keyframes pulse{0%,100%{opacity:0.5;transform:scale(0.9)}50%{opacity:1;transform:scale(1)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        .navlink{cursor:pointer;transition:background 0.15s;white-space:nowrap;}
        .navlink:hover{background:rgba(0,53,128,0.75)!important;}
        .navlink.active{background:#FF6200!important;}
      `}</style>

      {/* TRICOLOR */}
      <div style={{ height:6, background:"linear-gradient(90deg,#FF6200 0%,#FF6200 33.3%,#fff 33.3%,#fff 66.6%,#138808 66.6%,#138808 100%)" }}/>

      {/* ACCESSIBILITY BAR — controls the WHOLE page via zoom */}
      <div style={{ background:"#1C3A5E", padding:"4px 16px", display:"flex",
        alignItems:"center", gap:8, justifyContent:"flex-end", fontSize:"0.78em", color:"#ffffff80" }}>
        <span>{t.screenReader}</span>
        <span style={{ color:"#ffffff30" }}>|</span>
        <span style={{ color:"#ffffffaa", marginRight:4 }}>Text:</span>
        {[["A−", 0.85], ["A", 1.0], ["A+", 1.15]].map(([label, val]) => (
          <button key={label} onClick={() => setZoom(val)} style={{
            background: zoom === val ? C.saffron : "rgba(255,255,255,0.1)",
            border: `1px solid ${zoom === val ? C.saffron : "rgba(255,255,255,0.3)"}`,
            color: "#ffffff", padding:"1px 8px", cursor:"pointer", borderRadius:2,
            fontSize: label === "A−" ? "0.85em" : label === "A" ? "1em" : "1.1em",
            fontWeight: 700, transition:"all 0.2s" }}>
            {label}
          </button>
        ))}
        <span style={{ color:"#ffffff30" }}>|</span>
        <button onClick={() => setLang(lang === "en" ? "hi" : "en")} style={{
          background: lang === "hi" ? C.saffron : "rgba(255,255,255,0.1)",
          border:`1px solid ${lang === "hi" ? C.saffron : "rgba(255,255,255,0.3)"}`,
          color:"#ffffff", padding:"2px 10px", cursor:"pointer", borderRadius:2,
          fontSize:"0.9em", fontWeight:700, transition:"all 0.2s" }}>
          {t.langToggle}
        </button>
        <span style={{ color:"#ffffff30" }}>|</span>
        <span>{time.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</span>
      </div>

      {/* HEADER */}
      <div style={{ background:"linear-gradient(180deg,#002060,#003580)",
        padding:"10px 20px", display:"flex", alignItems:"center", gap:16 }}>
        <AshokaEmblem size={58}/>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:"0.7em", color:C.gold, letterSpacing:1.8, marginBottom:1, fontWeight:600 }}>
            {t.govLabel}
          </div>
          <div style={{ fontSize:"1.2em", color:C.white, fontWeight:700, lineHeight:1.2 }}>
            {t.ministry}
          </div>
          <div style={{ fontSize:"0.82em", color:"#A9CCE3", marginTop:2 }}>
            {t.platformHindi}
          </div>
          <div style={{ fontSize:"0.8em", color:"#A9CCE3" }}>
            {t.platform}
          </div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:"0.95em", color:C.gold, fontWeight:700 }}>
            {time.toLocaleTimeString("en-IN")}
          </div>
          <div style={{ fontSize:"0.72em", color:"#A9CCE3" }}>
            {time.toLocaleDateString("en-IN",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}
          </div>
          {critCount > 0 && (
            <div style={{ marginTop:5, background:"rgba(192,57,43,0.2)",
              border:"1px solid rgba(192,57,43,0.6)", borderRadius:3, padding:"3px 8px", fontSize:"0.72em" }}>
              <span style={{ color:C.red, animation:"blink 1s infinite" }}>●</span>
              <span style={{ color:"#FFB3B3", fontWeight:600, marginLeft:4 }}>
                {critCount} {t.critAlert}{critCount>1?"S":""}
              </span>
            </div>
          )}
          <div style={{ marginTop:4, display:"flex", gap:5, justifyContent:"flex-end", alignItems:"center" }}>
            <div style={{ width:7, height:7, borderRadius:"50%", background:"#4CAF50", animation:"pulse 2s infinite" }}/>
            <span style={{ fontSize:"0.72em", color:"#A9CCE3" }}>{t.systemOnline}</span>
          </div>
        </div>
        <div style={{ textAlign:"center", marginLeft:4 }}>
          <div style={{ width:46, height:46, borderRadius:4, background:"rgba(255,255,255,0.1)",
            border:"1px solid rgba(255,255,255,0.2)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.5em" }}>🇮🇳</div>
        </div>
      </div>

      {/* NAV BAR */}
      <div style={{ background:C.navy, overflowX:"auto", borderBottom:`2px solid ${C.navyDk}` }}>
        <div style={{ display:"flex", minWidth:"max-content" }}>
          <div style={{ background:"rgba(0,0,0,0.25)", padding:"0 14px",
            display:"flex", alignItems:"center", borderRight:"1px solid rgba(255,255,255,0.1)" }}>
            <span style={{ color:C.gold, fontSize:"0.75em", fontWeight:700 }}>{t.home}</span>
          </div>
          {NAVS.map(n => (
            <div key={n.id} className={`navlink${view===n.id?" active":""}`}
              onClick={() => setView(n.id)}
              style={{ padding:"10px 13px", color:C.white, fontSize:"0.85em",
                fontWeight: view===n.id ? 700 : 400,
                borderBottom: view===n.id ? `3px solid ${C.gold}` : "3px solid transparent",
                borderRight:"1px solid rgba(255,255,255,0.07)",
                display:"flex", alignItems:"center", gap:5 }}>
              <span>{n.icon}</span>{n.label}
            </div>
          ))}
        </div>
      </div>

      {/* MARQUEE */}
      <div style={{ background:"#FFF8E1", borderBottom:`2px solid ${C.saffron}`,
        padding:"4px 0", overflow:"hidden", display:"flex", alignItems:"center" }}>
        <div style={{ background:C.saffron, color:C.white, padding:"2px 12px",
          fontSize:"0.75em", fontWeight:700, flexShrink:0 }}>{t.liveAlerts}</div>
        <div style={{ overflow:"hidden", flex:1 }}>
          <div style={{ animation:"marquee 35s linear infinite", whiteSpace:"nowrap",
            display:"inline-block", fontSize:"0.82em", color:"#7D5A00", paddingLeft:"100%" }}>
            {EARLY_WARNINGS.map(a => `${a.level==="CRITICAL"?"🔴":"⚠"} ${a.title}`).join("  ●  ")}
            {"  ●  "}
            {ANOMALIES.filter(a=>a.type!=="NORMAL").map(a=>`⚡ ${a.dept}: ${a.flag} (Risk: ${a.riskScore}/100)`).join("  ●  ")}
          </div>
        </div>
      </div>

      {/* BREADCRUMB */}
      <div style={{ background:"#EBF4FB", padding:"5px 20px",
        borderBottom:`1px solid ${C.border}`, fontSize:"0.82em", color:C.textLight }}>
        {t.home} › <span style={{ color:C.sky }}>{t.pfms}</span> ›{" "}
        <span style={{ color:C.sky }}>{t.budgetIntel}</span> ›{" "}
        <strong style={{ color:C.navy }}>{currentNav?.icon} {currentNav?.label}</strong>
      </div>

      {/* CONTENT */}
      <div style={{ padding:"18px 20px", width:"100%" }}>
        {view==="overview"   && <><SectionTitle text={t.navOverview}   sub="FY 2024-25" icon="🏠"/><Overview {...moduleProps}/></>}
        {view==="anomaly"    && <><SectionTitle text={t.navAnomaly}    sub="Isolation Forest + Z-Score" icon="⚡"/><AnomalyDetection {...moduleProps}/></>}
        {view==="forecast"   && <><SectionTitle text={t.navForecast}   sub="Prophet + ARIMA" icon="📈"/><ForecastEngine {...moduleProps}/></>}
        {view==="realloc"    && <><SectionTitle text={t.navRealloc}    sub="Linear Programming" icon="↔"/><ReallocationAI {...moduleProps}/></>}
        {view==="simulation" && <><SectionTitle text={t.navSim}        sub="Monte Carlo" icon="🎛"/><PolicySim {...moduleProps}/></>}
        {view==="geomap"     && <><SectionTitle text={t.navGeo}        sub="State & District" icon="🗺"/><GeoMap {...moduleProps}/></>}
        {view==="warnings"   && <><SectionTitle text={t.navWarn}       sub="Real-time alerts" icon="🚨"/><EarlyWarning {...moduleProps}/></>}
        {view==="ai"         && <><SectionTitle text={t.navAI}         sub="RAG + LLaMA 3.2" icon="🤖"/><AIAssistant {...moduleProps}/></>}
      </div>

      {/* FOOTER */}
      <div style={{ background:C.navyDk, color:"#A9CCE3", padding:"16px 20px", marginTop:16 }}>
        <div style={{ display:"flex", gap:16, flexWrap:"wrap", fontSize:"0.82em",
          marginBottom:10, borderBottom:"1px solid rgba(255,255,255,0.1)", paddingBottom:10 }}>
          {[t.aboutUs,t.contactUs,t.rti,t.disclaimer,t.accessibility,t.privacy,t.help].map(l => (
            <span key={l} style={{ color:"#5DADE2", cursor:"pointer" }}>{l}</span>
          ))}
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
          <div>
            <div style={{ fontSize:"0.85em", fontWeight:700, color:C.white, marginBottom:3 }}>
              {t.footerTitle}
            </div>
            <div style={{ fontSize:"0.75em" }}>{t.footerAddr}</div>
            <div style={{ fontSize:"0.75em", marginTop:2 }}>© {new Date().getFullYear()} {t.footerRights}</div>
          </div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {[[t.digitalIndia,C.gold,C.navyDk],["NIC",C.navy,C.white],["ISO 27001",C.success,C.white],["WCAG 2.0 AA",C.sky,C.white]].map(([txt,bg,fg]) => (
              <span key={txt} style={{ background:bg, color:fg, padding:"2px 8px",
                borderRadius:2, fontWeight:700, fontSize:"0.7em" }}>{txt}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}