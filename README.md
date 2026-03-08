# 🇮🇳 BharatDarpan — राष्ट्रीय बजट बुद्धिमत्ता मंच

> **Bharat** (भारत) = India | **Darpan** (दर्पण) = Mirror — *A transparent mirror of India's public finances*

## 🏆 National Budget Flow Intelligence & Leakage Detection Platform (NBFILDP)

BharatDarpan is an AI-powered budget intelligence platform built for the Government of India. It tracks ₹50,000 Crore of public funds across 8 states in real time — detecting anomalies, forecasting fund lapse risks, and recommending optimal reallocation using machine learning.

## ⚡ Key Features

| Module | Description |
|--------|-------------|
| 🏠 **Dashboard Home** | Live KPI cards, expenditure trends, utilisation breakdown |
| ⚡ **Anomaly Detection** | Isolation Forest + Z-Score ML engine flags suspicious spending |
| 📈 **Forecast Engine** | Prophet + ARIMA ensemble predicts fund lapse 90 days early |
| ↔️ **Reallocation AI** | Linear Programming optimizer recommends optimal fund transfers |
| 🎛 **Policy Simulation** | Monte Carlo scenario modelling for budget adjustments |
| 🗺 **Geographic Map** | State & district utilisation heatmap with drill-down |
| 🚨 **Early Warning System** | Real-time alerts for overspending, vendor concentration, EOY surges |
| 🤖 **AI Assistant** | LLaMA 3.2 RAG with live PFMS data |

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Recharts |
| Backend | Node.js + Express + WebSocket |
| ML Service | Python + FastAPI + scikit-learn |
| AI Engine | LLaMA 3.2 via Ollama |
| ML Models | Isolation Forest, ARIMA, Prophet, LP Solver |

## 🚀 Quick Start

**Terminal 1 — ML Service:**
```bash
cd ml-service
source venv/bin/activate
python3 main.py
```

**Terminal 2 — Backend:**
```bash
cd backend
node server.js
```

**Terminal 3 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** 🚀

## 🇮🇳 Built by Jayesh Solminde
Built with ❤️ for India's financial transparency
