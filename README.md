# AURA Manufacturing: AI-Enabled Production Disruption Early Warning System
### Tailored for Electric Vehicle (EV) Battery Pack & Powertrain Assembly

A unified, full-stack industrial system designed to transition EV gigafactory operations from reactive firefighting to predictive early intervention. The system combines an in-memory SCADA telemetry pipeline, a Multi-Agent RAG workflow powered by ChromaDB, deterministic resolution of industrial edge cases, and a minimal, high-signal single-band frontend.

---

## ⚡ Architecture Overview

```text
                                  +---------------------------------------+
                                  |    EV SCADA Telemetry & Sensor Stream  |
                                  |   (Flow, Pressure, Temp, HV Voltage)  |
                                  +-------------------+-------------------+
                                                      |
                                                      v
                                  +---------------------------------------+
                                  |   FastAPI Backend (Port 8000)         |
                                  |   - In-Memory SQLite Telemetry Store  |
                                  |   - ChromaDB Vector Store (RAG SOPs)  |
                                  +-------------------+-------------------+
                                                      |
                          +---------------------------+---------------------------+
                          |                                                       |
                          v                                                       v
+---------------------------------------------------+   +---------------------------------------------------+
| Multi-Agent Orchestration Engine                  |   | Deterministic Industrial Edge-Case Guardrails      |
| 1. Orchestrator Agent (P1-P4 priority & SLAs)     |   | 1. Safety Interlock Mandatory E-Stop (>50V Busbar)|
| 2. Diagnostics & RCA Agent (ChromaDB Vector RAG)  |   | 2. Maintenance vs. Continuity Cost Conflict Engine|
| 3. Flow & Line Balancing Agent (Buffer Runout)    |   | 3. Sensor Drift Hysteresis & Debounce Windows     |
| 4. Executive Impact Agent (OEE & Scrap Exposure)  |   | 4. Simultaneous Material & Labor Constraint Rules |
+-------------------------+-------------------------+   | 5. Human Supervisor Override & Shift Suppression  |
                          |                             | 6. Auto-Resolution on Nominal Baseline Restoration|
                          +-------------------+---------+---------------------------------------------------+
                                              |
                                              v
                              +-------------------------------+
                              | REST API Endpoints (/api/v1)  |
                              +---------------+---------------+
                                              |
                                              v
                              +-------------------------------+
                              | React 18 + Vite Frontend      |
                              | (Tailwind CSS, Lucide, Recharts)|
                              +-------------------------------+
                                  |                       |
                                  v                       v
               +-----------------------------+ +-----------------------------+
               | Left Column:                | | Right Column:               |
               | Unified Early Warning Feed  | | Diagnostic & Context Panel  |
               | (Severity, countdown, 'Why',| | (Recharts Drift Graph,      |
               | conflict flags, RBAC actions| |  RAG SOP Box, Trade-off     |
               | Acknowledge, Escalate, Fix) | |  Matrix, 3-Step Escalation) |
               +-----------------------------+ +-----------------------------+
                                              |
                                              v
                              +-------------------------------+
                              | Slide-Over AI Copilot Drawer  |
                              | (Contextual RAG Chat, Chips)  |
                              +-------------------------------+
```

---

## 🌟 Key Functional Features

### 1. Minimal, High-Signal Single-Band UX
- **Elimination of Redundant UI Elements**: Single global top bar (`Header.jsx`) featuring:
  - System branding & real-time facility status ("Line 2 Alert • Bottleneck Imminent (~28m to Starvation)")
  - Single active role switcher (`Plant Manager` | `Shift Supervisor` | `Maintenance Technician`)
  - AI Copilot launcher button with live alert counter badge
  - SCADA connection health pill (Live FastAPI vs. Local SCADA)
- **Top KPI Strip (`KpiStrip.jsx`)**: 4 dynamic metric cards adapting instantly to the active role:
  - *Plant Manager*: Units at Risk | Financial Scrap Exposure ($) | Plant OEE | Delivery Target Risk
  - *Shift Supervisor*: Current Shift Output | Active Bottleneck Station | Inter-Line Buffer Depletion (min) | Line Health
  - *Maintenance Tech*: Assigned Station Status | Active Sensor Drift % | Error Code | Time-to-SLA
- **Unified 2-Column Operational Board**:
  - *Left Column (`AlertFeed.jsx`)*: Real-time disruption queue with severity badges (Critical, Warning, Watch), time-to-impact countdowns, natural language "Why" root-cause explanations, and conflict flags (`[Production vs. Maintenance Conflict]`, `[Safety Interlock Mandatory Stop]`).
  - *Right Column (`DetailPanel.jsx`)*: Real-time Recharts line graph plotting sensor readings vs. nominal upper/lower limits, RAG-retrieved SOP guidance and trade-off comparison, and compact 3-step escalation trail (`Tech` ➔ `Supervisor` ➔ `Plant Manager`).
- **Interactive AI Copilot Drawer (`CopilotModal.jsx`)**: Slide-over drawer offering pre-populated quick-prompt chips, streaming conversation grounded in ChromaDB SOPs, citations, and inline SCADA action buttons.

---

### 2. Multi-Agent Orchestration & Deterministic Edge Cases
1. **Safety Interlock Priority**: Enforces an instantaneous hardware E-stop when residual busbar voltage exceeds 50V (e.g., Hi-Pot station measured at 54.2V), superseding production schedules.
2. **Maintenance vs. Continuity Conflict Engine**: Computes real-time economic trade-offs (e.g. $21,300 planned maintenance stoppage vs. $42,500 scrap risk).
3. **Sensor Drift Hysteresis & Debouncing**: Requires 5 consecutive out-of-tolerance intervals to prevent spurious false alarms during pump switchovers.
4. **Simultaneous Shortage Resolution**: Automatically rebalances high-margin pack assembly lines when concurrent labor and cell inventory constraints occur.
5. **Human Override Logging**: Allows shift supervisors to record operational rationales and suppress non-critical warnings for the duration of the shift with full audit trails.
6. **Auto-Resolution**: Automatically transitions alerts to `resolved` and returns baseline indicators when sensor telemetry normalizes.

---

## 🚀 Quickstart Guide

### Prerequisites
- **Python 3.11+** (FastAPI, Pydantic, ChromaDB, Pandas)
- **Node.js 18+** & **npm 9+**

---

### 1. Launch the Backend API

```bash
# Navigate to backend directory
cd backend

# Install dependencies (if not already installed)
pip install -r requirements.txt

# Run the FastAPI server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The FastAPI backend will start at `http://127.0.0.1:8000`.
- API Health Check: `http://127.0.0.1:8000/api/v1/health`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

---

### 2. Run Backend Integration Verification Suite

To run the automated 9-point integration test verifying all edge cases and endpoints:

```bash
cd backend
python test_verification.py
```

Expected output:
```text
==========================================
 ALL 9 SUITE INTEGRATION TESTS PASSED 100%
==========================================
```

---

### 3. Launch the React Frontend

In a separate terminal:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (already prepared)
npm install

# Start Vite dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📁 Repository Structure

```text
EV_production/
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI application & REST endpoints
│   │   ├── schemas.py            # Pydantic v2 schemas for alerts, KPIs, actions, chat
│   │   ├── data_loader.py        # SQLite in-memory ingest & SCADA query engine
│   │   ├── rag_engine.py         # ChromaDB vector store with zero-network embedding
│   │   ├── edge_handler.py       # Deterministic industrial edge-case logic engine
│   │   └── agent_system.py       # Multi-agent coordination (Orchestrator, RCA, Flow)
│   ├── data/
│   │   └── processed/
│   │       ├── telemetry_stream.csv         # Sensor readings, drift scores, variance
│   │       ├── line_hierarchy.csv           # Plants, lines, stations, asset mappings
│   │       ├── maintenance_knowledge_base.json # SOPs and resolution checklists
│   │       └── production_schedule_buffer.csv  # Shift targets, buffers, starvation timers
│   ├── test_verification.py      # Automated 9-test end-to-end verification script
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx        # Single top bar: title, status, role selector, copilot
│   │   │   ├── KpiStrip.jsx      # Dynamic 4-card role metric ribbon
│   │   │   ├── AlertFeed.jsx     # Left column: early warning queue & role actions
│   │   │   ├── DetailPanel.jsx   # Right column: Recharts telemetry drift graph & SOPs
│   │   │   └── CopilotModal.jsx  # Slide-over AI copilot drawer with RAG grounding
│   │   ├── context/
│   │   │   └── AppContext.jsx    # Central state manager (FastAPI integration + offline fallback)
│   │   ├── App.jsx               # Single-page 2-column adaptive workspace
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Tailwind dark industrial theme
│   ├── package.json
│   ├── tailwind.config.js        # Slate-950 dark industrial palette configuration
│   └── vite.config.js
└── README.md
```

---

## 🛡️ License
Proprietary Industrial Software Architecture – AURA Manufacturing Systems © 2026.
