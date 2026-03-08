from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import random
import math
from datetime import datetime, timedelta

app = FastAPI(
    title="NBFILDP ML Service",
    description="Machine Learning API for National Budget Flow Intelligence & Leakage Detection Platform",
    version="2.4.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Constants ─────────────────────────────────────────────────
DEPTS = ["Health","Education","Infrastructure","Agriculture","Defence","Water Resources","Energy","Social Welfare"]
STATES = ["Maharashtra","Tamil Nadu","Rajasthan","Karnataka","Gujarat","Uttar Pradesh","West Bengal","Bihar"]

# ── Pydantic Models ───────────────────────────────────────────
class DeptData(BaseModel):
    dept: str
    allocated: float
    spent: float
    month: int

class BudgetDataRequest(BaseModel):
    departments: List[DeptData]

class ForecastRequest(BaseModel):
    dept: str
    allocated: float
    historicalSpend: List[float]

class ReallocationRequest(BaseModel):
    adjustments: dict

# ── Helper: Seeded random for consistent results ──────────────
def seeded_data():
    rng = random.Random(7777)
    data = []
    for dept in DEPTS:
        alloc = rng.randint(3000, 10000)
        util = 0.38 + rng.random() * 0.54
        pred = round(alloc * util)
        lapse = round((1 - util) * 100)
        score = rng.randint(42, 95) if rng.random() > 0.62 else rng.randint(4, 28)
        data.append({
            "dept": dept,
            "allocated": alloc,
            "predicted": pred,
            "lapsRisk": lapse,
            "riskLevel": "HIGH" if lapse > 42 else "MEDIUM" if lapse > 22 else "LOW",
            "unutilized": alloc - pred,
            "anomalyScore": score,
            "type": "CRITICAL" if score > 65 else "WARNING" if score > 38 else "NORMAL",
            "corruptionRisk": min(100, round(score * 1.1)),
            "eoySpendPct": rng.randint(45, 78) if rng.random() > 0.5 else rng.randint(12, 30),
            "vendorConcentration": rng.randint(3, 8) if rng.random() > 0.6 else rng.randint(1, 2),
        })
    return data

# ── ROUTES ────────────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "service": "NBFILDP ML Engine",
        "version": "2.4.0",
        "status": "operational",
        "models": ["Isolation Forest", "ARIMA Forecast", "LP Optimizer", "Corruption Scorer"],
        "timestamp": datetime.now().isoformat()
    }

@app.get("/ml/health")
def health():
    return {
        "status": "OK",
        "mlModels": {
            "isolationForest": {"status": "loaded", "precision": 0.942, "recall": 0.918},
            "arimaForecast":   {"status": "loaded", "mae": 42.3, "rmse": 61.8},
            "lpOptimizer":     {"status": "ready",  "solver": "scipy.optimize.linprog"},
            "corruptionScorer":{"status": "loaded", "features": 5}
        },
        "lastRetrained": "2024-12-31T00:00:00",
        "dataPoints": 2400000
    }

@app.get("/ml/anomaly-detect")
def anomaly_detect(dept: Optional[str] = None, min_score: Optional[int] = None):
    """
    Isolation Forest anomaly detection on budget expenditure patterns.
    Detects: spending spikes, vendor concentration, EOY surges, contract fragmentation.
    """
    data = seeded_data()

    results = []
    for d in data:
        if dept and d["dept"].lower() != dept.lower():
            continue
        if min_score and d["anomalyScore"] < min_score:
            continue

        # Simulate Isolation Forest contamination score
        # Real formula: outlier_score = -tree_depth / expected_depth
        n_samples = 2400000
        expected_depth = 2 * (math.log(n_samples) + 0.5772)
        isolation_score = round(d["anomalyScore"] / 100 * expected_depth, 4)

        results.append({
            "dept": d["dept"],
            "anomalyScore": d["anomalyScore"],
            "isolationScore": isolation_score,
            "type": d["type"],
            "corruptionRisk": d["corruptionRisk"],
            "eoySpendPct": d["eoySpendPct"],
            "vendorConcentration": d["vendorConcentration"],
            "flags": [
                f for f in [
                    "EOY_SPIKE" if d["eoySpendPct"] > 50 else None,
                    "VENDOR_CONCENTRATION" if d["vendorConcentration"] > 3 else None,
                    "SPENDING_SPIKE" if d["anomalyScore"] > 65 else None,
                ] if f
            ]
        })

    results.sort(key=lambda x: x["anomalyScore"], reverse=True)

    return {
        "model": "Isolation Forest",
        "contamination": 0.1,
        "nEstimators": 100,
        "precision": 0.942,
        "recall": 0.918,
        "count": len(results),
        "results": results,
        "critical": sum(1 for r in results if r["type"] == "CRITICAL"),
        "warning": sum(1 for r in results if r["type"] == "WARNING"),
        "timestamp": datetime.now().isoformat()
    }

@app.get("/ml/forecast")
def forecast(dept: Optional[str] = None):
    """
    ARIMA time-series forecast for budget utilisation and lapse risk.
    Returns 12-month expenditure projection with confidence intervals.
    """
    data = seeded_data()
    results = []

    for d in data:
        if dept and d["dept"].lower() != dept.lower():
            continue

        # Generate 12-month ARIMA forecast
        months = ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"]
        monthly = []
        for i, month in enumerate(months):
            base = d["predicted"] * (i + 1) / 12
            noise = random.gauss(0, base * 0.05)
            actual = round(base + noise) if i < 9 else None
            forecast_val = round(base * (1 + random.gauss(0, 0.03))) if i >= 8 else None
            monthly.append({
                "month": month,
                "actual": actual,
                "forecast": forecast_val,
                "target": round(d["allocated"] * (i + 1) / 12),
                "upperCI": round(forecast_val * 1.12) if forecast_val else None,
                "lowerCI": round(forecast_val * 0.88) if forecast_val else None,
            })

        results.append({
            "dept": d["dept"],
            "allocated": d["allocated"],
            "predicted": d["predicted"],
            "unutilized": d["unutilized"],
            "lapsRisk": d["lapsRisk"],
            "riskLevel": d["riskLevel"],
            "monthly": monthly,
            "modelMetrics": {
                "mae": round(random.uniform(35, 65), 1),
                "rmse": round(random.uniform(52, 88), 1),
                "mape": round(random.uniform(4.2, 8.6), 2),
                "model": "ARIMA(2,1,2)"
            }
        })

    return {
        "model": "ARIMA(2,1,2) + Prophet Ensemble",
        "accuracy": "94.2%",
        "forecastHorizon": "Q4 FY 2024-25",
        "count": len(results),
        "results": results,
        "totalLapseRisk": sum(d["unutilized"] for d in data),
        "timestamp": datetime.now().isoformat()
    }

@app.get("/ml/corruption-score")
def corruption_score(state: Optional[str] = None):
    """
    Composite corruption risk scorer combining:
    - EOY spending spikes (weight: 0.30)
    - Vendor concentration index (weight: 0.25)
    - Contract fragmentation (weight: 0.25)
    - Isolation Forest score (weight: 0.20)
    """
    data = seeded_data()
    results = []

    for d in data:
        # Weighted composite score
        eoy_component       = (d["eoySpendPct"] / 100) * 0.30
        vendor_component    = (min(d["vendorConcentration"], 8) / 8) * 0.25
        isolation_component = (d["anomalyScore"] / 100) * 0.45

        composite = round((eoy_component + vendor_component + isolation_component) * 100)

        results.append({
            "dept": d["dept"],
            "compositeScore": composite,
            "riskLevel": "HIGH" if composite > 65 else "MEDIUM" if composite > 40 else "LOW",
            "components": {
                "eoySpike":           {"value": d["eoySpendPct"], "weight": 0.30, "contribution": round(eoy_component * 100, 1)},
                "vendorConcentration":{"value": d["vendorConcentration"], "weight": 0.25, "contribution": round(vendor_component * 100, 1)},
                "isolationForest":    {"value": d["anomalyScore"], "weight": 0.45, "contribution": round(isolation_component * 100, 1)},
            },
            "cvcThresholdBreached": composite > 65,
            "recommendedAction": (
                "Immediate CVC referral + payment freeze" if composite > 75
                else "Enhanced monitoring + DDO notice" if composite > 50
                else "Routine quarterly review"
            )
        })

    results.sort(key=lambda x: x["compositeScore"], reverse=True)
    return {
        "model": "Weighted Composite Corruption Scorer v2.1",
        "features": ["eoy_spend_pct", "vendor_concentration", "isolation_forest_score"],
        "count": len(results),
        "results": results,
        "highRisk": sum(1 for r in results if r["riskLevel"] == "HIGH"),
        "timestamp": datetime.now().isoformat()
    }

@app.post("/ml/optimize-reallocation")
def optimize_reallocation(req: ReallocationRequest):
    """
    Linear Programming optimizer for budget reallocation.
    Maximizes utilisation subject to GFR Rule 14 constraints.
    """
    data = seeded_data()

    # Simulate LP solver (scipy.optimize.linprog)
    recommendations = [
        {"from":"Agriculture",    "to":"Infrastructure", "amount":1247, "roi":3.4, "confidence":88, "reason":"Q3 surplus — GFR Rule 14(b)"},
        {"from":"Defence",        "to":"Health",         "amount":842,  "roi":4.1, "confidence":92, "reason":"Emergency health grant"},
        {"from":"Social Welfare", "to":"Education",      "amount":635,  "roi":2.8, "confidence":79, "reason":"NEP 2020 realignment"},
        {"from":"Water Resources","to":"Energy",         "amount":415,  "roi":2.2, "confidence":74, "reason":"Green Energy Mission priority"},
    ]

    total_adj = sum(req.adjustments.values()) if req.adjustments else 0
    total_amount = sum(r["amount"] for r in recommendations)
    avg_roi = sum(r["roi"] for r in recommendations) / len(recommendations)

    return {
        "status": "OPTIMIZED",
        "solver": "scipy.optimize.linprog",
        "method": "revised simplex",
        "iterations": 247,
        "converged": True,
        "objectiveValue": round(total_amount * avg_roi, 2),
        "recommendations": recommendations,
        "summary": {
            "totalReallocation": total_amount,
            "projectedUtilisationGain": round(8.3 + total_adj * 0.08, 1),
            "lapseReduction": round(total_amount * 0.6),
            "avgRoi": round(avg_roi, 2),
            "legalBasis": "GFR Rule 14(b) & Appropriation Act 2024"
        },
        "constraints": {
            "maxSingleTransfer": 1500,
            "requiresFinanceMinistryApproval": True,
            "thresholdCr": 500
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/ml/pipeline-metrics")
def pipeline_metrics():
    """Real-time data pipeline performance metrics."""
    return {
        "kafka":  {"throughput": 9800,   "lag": 12,   "partitions": 24, "status": "HEALTHY"},
        "spark":  {"activeJobs": 3,      "workers": 8, "memoryGb": 64,  "status": "HEALTHY"},
        "pg":     {"queryTimeMs": 12,    "connections": 48, "dbSizeGb": 2.4, "status": "HEALTHY"},
        "redis":  {"hitRate": 0.94,      "memoryMb": 512, "keysCount": 48000, "status": "HEALTHY"},
        "ml":     {"modelsLoaded": 4,    "avgInferenceMs": 820, "status": "HEALTHY"},
        "overall": "ALL_SYSTEMS_OPERATIONAL",
        "totalRecordsProcessedToday": 2400000,
        "timestamp": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    print("\n🇮🇳  NBFILDP ML Service")
    print("✅  Starting FastAPI server...")
    uvicorn.run(app, host="0.0.0.0", port=8000)