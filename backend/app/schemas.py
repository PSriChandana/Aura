from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from enum import Enum

class RoleEnum(str, Enum):
    PLANT_MANAGER = "plant_manager"
    SHIFT_SUPERVISOR = "shift_supervisor"
    MAINTENANCE_TECH = "maintenance_tech"

class SeverityEnum(str, Enum):
    CRITICAL = "critical"
    WARNING = "warning"
    WATCH = "watch"

class KpiItem(BaseModel):
    label: str
    value: str
    subtext: str
    trend: str = "neutral"  # 'up', 'down', 'critical', 'neutral'
    status: str = "normal"  # 'danger', 'warning', 'normal'

class KpiStripResponse(BaseModel):
    role: str
    kpis: List[KpiItem]

class TelemetryPoint(BaseModel):
    time: str
    value: float
    nominal: float
    upperLimit: float
    lowerLimit: float

class AlertModel(BaseModel):
    id: str
    code: str
    machine: str
    station: str
    line: str
    severity: SeverityEnum
    time_to_impact_min: float
    root_cause_summary: str
    conflict_flags: List[str] = Field(default_factory=list)
    sop_reference: str
    sop_recommendation: str
    escalation_stage: int = 1  # 1: Tech, 2: Supervisor, 3: Plant Manager
    escalation_trail: List[Dict[str, Any]] = Field(default_factory=list)
    status: str = "active"  # 'active' | 'escalated' | 'acknowledged' | 'resolved' | 'overridden' | 'self_resolved'
    metric_name: str
    current_value: float
    nominal_value: float
    upper_limit: float
    lower_limit: float
    unit: str
    telemetry_history: List[TelemetryPoint] = Field(default_factory=list)

class EscalateRequest(BaseModel):
    notes: str
    target_tier: Optional[str] = "supervisor"
    user_role: Optional[str] = "Maintenance Technician"

class ResolveRequest(BaseModel):
    resolution_notes: str
    technician_id: Optional[str] = "TECH-402"

class OverrideRequest(BaseModel):
    reason: str
    operator_id: Optional[str] = "SUP-CHEN"
    suppress_shift: bool = True

class CopilotChatRequest(BaseModel):
    prompt: str
    role: Optional[str] = "plant_manager"
    alert_id: Optional[str] = None

class CopilotChatResponse(BaseModel):
    reply: str
    citations: List[str] = Field(default_factory=list)
    recommended_actions: List[str] = Field(default_factory=list)
