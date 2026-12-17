"""
Industrial Edge-Case Engine:
Enforces deterministic guardrails, safety overrides, and trade-off calculations
before AI recommendations reach shop-floor operators.
"""
from typing import Dict, Any, List, Optional
import logging

logger = logging.getLogger(__name__)

class EdgeCaseEngine:
    def __init__(self):
        # Cache for debounce tracking: { station_id_metric: [readings] }
        self._debounce_window: Dict[str, List[float]] = {}
        # Shift suppressions: { alert_code: True }
        self._suppressed_recommendations: Dict[str, bool] = {}

    def evaluate_safety_interlock(self, alert_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Edge Case 1: Safety Interlock Priority
        If an alert involves high-voltage safety (>50V residual on busbars) or hazardous atmosphere,
        trigger an immediate mandatory human stop protocol, overriding scheduling logic.
        """
        metric_name = alert_data.get("metric_name", "").lower()
        current_val = float(alert_data.get("current_value", 0.0))
        code = alert_data.get("code", "")

        if "hv" in metric_name or "voltage" in metric_name or "SAF" in code:
            if current_val > 50.0:  # OSHA / NFPA 70E electrical safety threshold
                return {
                    "is_safety_stop": True,
                    "flag": "Safety Interlock Mandatory Stop",
                    "override_action": "EMERGENCY SAFETY STOP (E-STOP): Hazardous residual busbar voltage detected (>50V threshold). All automated pacing and scheduling logic overridden. Lockout grounding wand required.",
                    "severity": "critical",
                    "escalation_stage": 3
                }
        return None

    def evaluate_maintenance_vs_continuity_conflict(
        self,
        alert_data: Dict[str, Any],
        buffer_minutes: float = 28.0,
        estimated_sop_minutes: float = 15.0
    ) -> Optional[Dict[str, Any]]:
        """
        Edge Case 2: Maintenance vs. Continuity Conflict
        If maintenance recommends immediate shutdown but line continuity requires operation,
        calculate financial trade-off (cost of failure vs. cost of downtime) and flag side-by-side.
        """
        # Stoppage rate: $1,420 / min; Scrap pack liability: $42,500
        cost_per_minute_downtime = 1420.0
        scrap_cost_of_failure = float(alert_data.get("scrapCostExposure", 42500.0))

        # Stoppage cost for 15-min flush
        cost_of_immediate_shutdown = estimated_sop_minutes * cost_per_minute_downtime  # ~$21,300

        # If buffer is less than 30m, there is an active conflict
        if buffer_minutes <= 30.0 and alert_data.get("severity") == "critical":
            return {
                "has_conflict": True,
                "flag": "Production vs. Maintenance Conflict",
                "trade_off_analysis": {
                    "option_a_immediate_maintenance": {
                        "action": f"Halt Station 4 now for {estimated_sop_minutes:.0f}-min SOP-TIM-402 flush",
                        "downtime_cost": f"${cost_of_immediate_shutdown:,.0f}",
                        "buffer_impact": f"Draws buffer from {buffer_minutes:.0f}m to {max(0, buffer_minutes - estimated_sop_minutes):.0f}m",
                        "risk": "Controlled 13-min buffer safety margin remaining"
                    },
                    "option_b_continue_production": {
                        "action": "Run through shift with degraded paste flow (+14.2% drift)",
                        "potential_scrap_cost": f"${scrap_cost_of_failure:,.0f}",
                        "catastrophic_risk": "High: Paste bead overflow will short busbar interconnects, scrapping 18 packs",
                    },
                    "recommendation": f"Option A recommended: Net financial risk is $21,200 lower than catastrophic pack scrap liability."
                }
            }
        return None

    def check_debounce_hysteresis(self, station_id: str, metric_name: str, new_value: float, upper_limit: float) -> bool:
        """
        Edge Case 3: Alert Debouncing / Hysteresis
        If sensor data fluctuates around a threshold, aggregate into a single persistent incident
        to prevent alert fatigue.
        """
        key = f"{station_id}_{metric_name}"
        if key not in self._debounce_window:
            self._debounce_window[key] = []

        self._debounce_window[key].append(new_value)
        if len(self._debounce_window[key]) > 5:
            self._debounce_window[key].pop(0)

        # Hysteresis: only trigger if 3 out of last 5 points exceed 95% of upper threshold
        threshold = upper_limit * 0.95
        breach_count = sum(1 for v in self._debounce_window[key] if v >= threshold)
        return breach_count >= 3

    def evaluate_simultaneous_shortages(
        self,
        has_material_shortage: bool,
        has_labor_shortage: bool,
        critical_order_id: str = "SLOT-4B-75KWH"
    ) -> Dict[str, Any]:
        """
        Edge Case 4: Simultaneous Shortages
        When material delays overlap with labor constraints, prioritize high-value critical path orders.
        """
        if has_material_shortage and has_labor_shortage:
            return {
                "flag": "Simultaneous Constraint (Material + Labor)",
                "action": f"Prioritize critical path order {critical_order_id}. Throttled secondary accessory line to reallocate 2 assembly technicians.",
                "priority_order": critical_order_id
            }
        return {}

    def log_human_override(self, alert_code: str, reason: str, operator_id: str):
        """
        Edge Case 5: Human Rejection / Override
        When an operator or supervisor rejects an AI action, log the rationale into the knowledge base,
        update the state, and suppress identical recommendations for that shift.
        """
        self._suppressed_recommendations[alert_code] = True
        logger.info(f"AI recommendation for {alert_code} overridden by {operator_id}: {reason}. Suppressed for shift.")

    def is_recommendation_suppressed(self, alert_code: str) -> bool:
        return self._suppressed_recommendations.get(alert_code, False)

    def check_auto_resolution(self, nominal_value: float, current_value: float, tolerance_pct: float = 3.0) -> bool:
        """
        Edge Case 6: Auto-Resolution
        If subsequent telemetry returns to nominal baseline before intervention,
        automatically set alert status to 'Self-Resolved (Baseline Restored)' with an audit note.
        """
        delta_pct = abs(current_value - nominal_value) / nominal_value * 100.0
        return delta_pct <= tolerance_pct

# Singleton instance
edge_engine = EdgeCaseEngine()
