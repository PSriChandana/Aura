import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Query, Path
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import (
    KpiStripResponse,
    AlertModel,
    EscalateRequest,
    ResolveRequest,
    OverrideRequest,
    CopilotChatRequest,
    CopilotChatResponse,
    RoleEnum
)
from app.data_loader import data_loader
from app.agent_system import agent_system
from app.edge_handler import edge_engine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("AURA Early Warning System SCADA Backend initializing...")
    logger.info("In-memory SQLite & ChromaDB vector store ready.")
    yield
    logger.info("Shutting down AURA SCADA Backend.")

app = FastAPI(
    title="AI-Enabled Production Disruption Early Warning System API",
    description="Backend microservice for EV Battery & Powertrain Manufacturing Disruption Forecasting",
    version="2.0.0",
    lifespan=lifespan
)

# Enable CORS for Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/v1/health")
def health_check():
    return {
        "status": "healthy",
        "facility": "EV Gigafactory 1",
        "scada_gateway": "online",
        "latency_ms": 8.4
    }

@app.get("/api/v1/metrics", response_model=KpiStripResponse)
def get_metrics(role: str = Query("plant_manager", description="Active RBAC Role")):
    """Returns 4 role-tailored KPI summaries"""
    kpis = data_loader.get_kpis_for_role(role)
    return KpiStripResponse(role=role, kpis=kpis)

@app.get("/api/v1/alerts")
def get_alerts():
    """Returns active disruptions with time-to-impact, root cause, and conflict tags"""
    alerts = data_loader.get_alerts()
    return alerts

@app.get("/api/v1/alerts/{id}")
def get_alert_detail(id: str = Path(..., description="Alert ID")):
    alert = data_loader.get_alert(id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert

@app.post("/api/v1/alerts/{id}/escalate")
def escalate_alert(id: str, payload: EscalateRequest):
    """Transitions ownership up the hierarchy (Tech ➔ Supervisor ➔ Plant Manager)"""
    res = data_loader.escalate_alert(
        alert_id=id,
        notes=payload.notes,
        target_tier=payload.target_tier or "supervisor",
        user_role=payload.user_role or "Maintenance Technician"
    )
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("error", "Failed to escalate"))
    return res

@app.post("/api/v1/alerts/{id}/resolve")
def resolve_alert(id: str, payload: ResolveRequest):
    """Closes the alert and writes resolution details into the knowledge base"""
    res = data_loader.resolve_alert(
        alert_id=id,
        resolution_notes=payload.resolution_notes,
        tech_id=payload.technician_id or "TECH-402"
    )
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("error", "Failed to resolve"))
    return res

@app.post("/api/v1/alerts/{id}/override")
def override_alert(id: str, payload: OverrideRequest):
    """Allows human operators to reject or override AI recommendations"""
    # Register override in edge engine to suppress repeated recommendations
    alert = data_loader.get_alert(id)
    if alert:
        edge_engine.log_human_override(
            alert_code=alert["code"],
            reason=payload.reason,
            operator_id=payload.operator_id or "SUP-CHEN"
        )

    res = data_loader.override_alert(
        alert_id=id,
        reason=payload.reason,
        operator_id=payload.operator_id or "SUP-CHEN",
        suppress_shift=payload.suppress_shift
    )
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("error", "Failed to override"))
    return res

@app.post("/api/v1/copilot/chat", response_model=CopilotChatResponse)
def copilot_chat(payload: CopilotChatRequest):
    """Conversational RAG endpoint returning role-aware explanations and summaries"""
    alert_data = data_loader.get_alert(payload.alert_id) if payload.alert_id else None
    res = agent_system.answer_copilot(
        prompt=payload.prompt,
        role=payload.role or "plant_manager",
        alert_data=alert_data
    )
    return CopilotChatResponse(
        reply=res["reply"],
        citations=res.get("citations", []),
        recommended_actions=res.get("recommended_actions", [])
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
