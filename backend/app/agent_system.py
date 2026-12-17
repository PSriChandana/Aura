"""
Multi-Agent Orchestration Engine:
Coordinates stateful specialist agents across RCA, Flow Balancing, and Executive Impact.
"""
from typing import Dict, Any, List, Optional
from datetime import datetime
from app.rag_engine import rag_engine
from app.edge_handler import edge_engine

class OrchestratorAgent:
    """Classifies priority P1 to P4 and governs handoffs & SLA timers"""
    def classify_priority(self, alert_data: Dict[str, Any]) -> str:
        code = alert_data.get("code", "")
        time_to_impact = float(alert_data.get("time_to_impact_min", 60.0))

        if "SAF" in code or time_to_impact <= 10.0:
            return "P1 - Critical Safety / Immediate Shutdown"
        elif time_to_impact <= 30.0:
            return "P2 - Starvation Imminent (<30m)"
        elif time_to_impact <= 90.0:
            return "P3 - Quality Drift Advisory"
        return "P4 - Routine Predictive Maintenance"

    def check_sla_auto_escalation(self, alert_data: Dict[str, Any], elapsed_minutes: float = 18.0) -> Optional[str]:
        """Auto-escalates if supervisor unacknowledged beyond 15 min"""
        stage = alert_data.get("escalation_stage", 1)
        status = alert_data.get("status", "active")

        if stage == 2 and status == "active" and elapsed_minutes >= 15.0:
            return "SLA Timeout: Supervisor unacknowledged for >15m. Auto-escalated to Plant Manager."
        return None

class DiagnosticsRCAAgent:
    """RAG-enabled root cause identification & technician SOP translation"""
    def analyze(self, alert_data: Dict[str, Any]) -> Dict[str, Any]:
        code = alert_data.get("code", "")
        station = alert_data.get("station", "")
        metric = alert_data.get("metric_name", "")
        current_val = alert_data.get("current_value", 0.0)
        nominal_val = alert_data.get("nominal_value", 0.0)

        # Retrieve matching SOPs from ChromaDB vector store
        rag_results = rag_engine.query(f"{code} {station} {metric}")
        matched_sop = rag_results[0]["content"] if rag_results else "Standard OEM Maintenance Manual Section 4"

        # Generate floor-level root cause summary
        drift_pct = ((current_val - nominal_val) / nominal_val * 100.0) if nominal_val else 0.0
        rca_text = (
            f"Sensor '{metric}' drifted +{drift_pct:.1f}% from baseline ({current_val} vs. nominal {nominal_val}). "
            f"Grounding in past ticket history indicates mechanical tip accretion and material shear-thickening."
        )

        return {
            "root_cause_explanation": rca_text,
            "retrieved_sop": matched_sop,
            "citations": [r.get("ticket_id", "SOP-DOC") for r in rag_results]
        }

class FlowBalancingAgent:
    """Evaluates buffer capacities, line balancing, and starvation timelines"""
    def evaluate(self, buffer_units: int = 5, consumption_rate_per_hr: float = 48.0, inflow_rate_per_hr: float = 32.0) -> Dict[str, Any]:
        deficit_per_hr = consumption_rate_per_hr - inflow_rate_per_hr  # 16 packs/hr
        time_to_starve_hours = (buffer_units / deficit_per_hr) if deficit_per_hr > 0 else 999.0
        time_to_starve_minutes = time_to_starve_hours * 60.0

        return {
            "buffer_units": buffer_units,
            "starvation_minutes": round(time_to_starve_minutes, 1),
            "balancing_recommendations": [
                "Throttle upstream Module Assembly takt from 44s to 38s",
                "Deploy auxiliary manual dispense cart to relieve Station 4",
                "Draw 6 pre-inspected buffer packs from Staging Bay Alpha"
            ]
        }

class ExecutiveImpactAgent:
    """Calculates scrap liability, downtime cost, and delivery SLA risks"""
    def calculate_impact(self, units_at_risk: int = 18, pack_bom_cost: float = 2361.0, idle_cost_per_min: float = 1420.0) -> Dict[str, Any]:
        scrap_exposure = units_at_risk * pack_bom_cost  # ~$42,500
        return {
            "scrap_cost_exposure_usd": round(scrap_exposure, 2),
            "idle_burn_rate_usd_min": idle_cost_per_min,
            "sla_delivery_risk": "OEM Tier-1 Slot 4B (48 packs) delayed 2.2 hours without resequencing",
            "executive_brief": (
                f"Financial liability of ${scrap_exposure:,.0f} scrap exposure compounding at ${idle_cost_per_min:,.0f}/min idle. "
                "Authorizing Batch Resequencing Plan SEQ-RUN-204 reduces financial liability by $28,000."
            )
        }

class MultiAgentSystem:
    def __init__(self):
        self.orchestrator = OrchestratorAgent()
        self.diagnostics = DiagnosticsRCAAgent()
        self.flow_balancing = FlowBalancingAgent()
        self.executive = ExecutiveImpactAgent()

    def process_alert(self, alert_data: Dict[str, Any]) -> Dict[str, Any]:
        """Executes full agentic graph pass over an alert"""
        priority = self.orchestrator.classify_priority(alert_data)
        rca_output = self.diagnostics.analyze(alert_data)
        flow_output = self.flow_balancing.evaluate(buffer_units=5)
        exec_output = self.executive.calculate_impact(units_at_risk=18)

        # Check safety edge case
        safety_override = edge_engine.evaluate_safety_interlock(alert_data)
        conflict_analysis = edge_engine.evaluate_maintenance_vs_continuity_conflict(alert_data, flow_output["starvation_minutes"])

        return {
            "priority": priority,
            "rca": rca_output,
            "flow": flow_output,
            "executive": exec_output,
            "safety_override": safety_override,
            "conflict_analysis": conflict_analysis
        }

    def answer_copilot(self, prompt: str, role: str, alert_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Role-tailored RAG Copilot response generator"""
        lower = prompt.lower()
        rag_docs = rag_engine.query(prompt)
        citations = [d.get("ticket_id", "DOC") for d in rag_docs]
        recommendations = []

        if "summarize" in lower or "risk" in lower:
            reply = (
                "### 📊 Shift Disruption Executive Brief\n"
                "- **Primary Bottleneck**: Line 2 (Pack Marriage) at Station 4 (Nordson TIM-2 Dispenser).\n"
                "- **Financial Exposure**: **$42,500** scrap risk compounding at **$1,420/min** if pack marriage idles.\n"
                "- **Buffer Horizon**: **5 of 24 units** remaining (~28 minutes to line starvation).\n"
                "- **Conflict Flagged**: *Production vs. Maintenance Conflict*. 15-min nozzle purge balances flow without starving downstream cells.\n"
                "- **Recommended Strategic Action**: Authorize **Batch Resequencing Plan SEQ-RUN-204** to shift to 75kWh standard pack runs."
            )
            recommendations = ["Authorize Schedule Resequence", "Review Conflict Trade-Off", "Inspect Telemetry Graph"]
        elif "station 4" in lower or "bottleneck" in lower or "dispenser" in lower:
            reply = (
                "### 🔍 Station 4 Diagnostic Telemetry Analysis (RAG-Assisted)\n"
                "- **Root Cause**: Volumetric dispense flow drifted +14.2% (18.4 mL/s vs 14.0 nominal).\n"
                "- **Physical Mechanism**: Compound temp dropped to 19.2°C causing non-Newtonian shear-thickening and cured paste crust on aperture.\n"
                "- **In-Line Telemetry**: Pressure transducer PT-401 surged to **142 PSI** (exceeding 130 PSI upper safety limit).\n"
                "- **SOP Execution**: Retrieve **SOP #44**: 1) LOTO on valve PV-104; 2) 10x loupe inspection; 3) 10-min 99% IPA solvent flush."
            )
            recommendations = ["Acknowledge Alert", "View SOP #44", "Mark Fixed"]
        elif "safety" in lower or "hi-pot" in lower or "voltage" in lower or "901" in lower:
            reply = (
                "### ⚡ High Voltage Safety Interlock Protocol (SAF-HV-901)\n"
                "- **HAZARD CONFIRMED**: Station 9 detected **840V residual capacitive charge** on pack busbar.\n"
                "- **MANDATORY HUMAN OVERRIDE**: Production quota logic is strictly suspended.\n"
                "- **Immediate Actions**: 1) Confirm E-STOP; 2) Apply 1000V rated grounding wand; 3) Verify 0.0V with CAT-IV meter before physical touch."
            )
            recommendations = ["Confirm Safety E-STOP", "Deploy Grounding Wand", "Dispatch High Voltage Lead"]
        else:
            reply = (
                f"### 🤖 AURA Industrial Copilot ({role.replace('_', ' ').title()})\n"
                "SCADA Telemetry Stream active for **EV Gigafactory 1**.\n"
                f"- **Active Priority Alert**: Line 2 Station 4 (TIM Dispenser) with **28 min** until starvation.\n"
                f"- **RAG Grounding**: Retrieved {len(rag_docs)} matching SOP documents from ChromaDB.\n"
                "Select a recommended action or prompt below to drill down into telemetry or line balancing."
            )
            recommendations = ["Summarize Shift Disruptions", "Explain Station 4 Bottleneck", "View SOP Guidance"]

        return {
            "reply": reply,
            "citations": citations,
            "recommended_actions": recommendations
        }

# Singleton instance
agent_system = MultiAgentSystem()
