import os
import json
import sqlite3
import pandas as pd
from typing import List, Dict, Any, Optional
from datetime import datetime

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "processed")

class DataLoader:
    def __init__(self):
        # In-memory SQLite for sub-millisecond querying
        self.conn = sqlite3.connect(":memory:", check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self._initialize_schema()
        self.load_data()
        self._seed_active_alerts()

    def _initialize_schema(self):
        cursor = self.conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS telemetry_stream (
                timestamp TEXT,
                plant_id TEXT,
                line_id TEXT,
                station_id TEXT,
                asset_id TEXT,
                metric_name TEXT,
                metric_value REAL,
                rolling_variance REAL,
                drift_score REAL,
                threshold_breach_flag INTEGER
            );
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS line_hierarchy (
                plant_id TEXT,
                line_id TEXT,
                station_id TEXT,
                asset_id TEXT,
                assigned_technician_id TEXT
            );
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS maintenance_kb (
                ticket_id TEXT PRIMARY KEY,
                error_code TEXT,
                station_id TEXT,
                root_cause_category TEXT,
                resolution_sop TEXT,
                resolution_notes TEXT
            );
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS production_schedule (
                shift_id TEXT,
                line_id TEXT,
                target_units INTEGER,
                actual_units INTEGER,
                buffer_level_units INTEGER,
                starvation_risk_minutes REAL
            );
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS alerts (
                id TEXT PRIMARY KEY,
                code TEXT,
                machine TEXT,
                station TEXT,
                line TEXT,
                severity TEXT,
                time_to_impact_min REAL,
                root_cause_summary TEXT,
                conflict_flags TEXT,
                sop_reference TEXT,
                sop_recommendation TEXT,
                escalation_stage INTEGER,
                escalation_trail TEXT,
                status TEXT,
                metric_name TEXT,
                current_value REAL,
                nominal_value REAL,
                upper_limit REAL,
                lower_limit REAL,
                unit TEXT,
                last_updated TEXT
            );
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS override_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                alert_id TEXT,
                operator_id TEXT,
                reason TEXT,
                suppress_shift INTEGER,
                timestamp TEXT
            );
        """)
        self.conn.commit()

    def load_data(self):
        # 1. Telemetry
        telemetry_file = os.path.join(DATA_DIR, "telemetry_stream.csv")
        if os.path.exists(telemetry_file):
            df_telem = pd.read_csv(telemetry_file)
            df_telem.to_sql("telemetry_stream", self.conn, if_exists="append", index=False)

        # 2. Hierarchy
        hierarchy_file = os.path.join(DATA_DIR, "line_hierarchy.csv")
        if os.path.exists(hierarchy_file):
            df_hier = pd.read_csv(hierarchy_file)
            df_hier.to_sql("line_hierarchy", self.conn, if_exists="append", index=False)

        # 3. Knowledge base
        kb_file = os.path.join(DATA_DIR, "maintenance_knowledge_base.json")
        if os.path.exists(kb_file):
            with open(kb_file, "r") as f:
                kb_data = json.load(f)
            df_kb = pd.DataFrame(kb_data)
            df_kb.to_sql("maintenance_kb", self.conn, if_exists="append", index=False)

        # 4. Production schedule
        sched_file = os.path.join(DATA_DIR, "production_schedule_buffer.csv")
        if os.path.exists(sched_file):
            df_sched = pd.read_csv(sched_file)
            df_sched.to_sql("production_schedule", self.conn, if_exists="append", index=False)

    def _seed_active_alerts(self):
        """Seed rich initial operational alerts with edge cases"""
        cursor = self.conn.cursor()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        alerts_to_insert = [
            (
                "ALT-2026-0402",
                "ERR-DISP-402",
                "Nordson Pro-Flow Dual-Axis Robot (Cell 4B)",
                "Station 4 - Thermal Paste Dispenser",
                "Line 2: Pack Marriage",
                "critical",
                28.0,
                "Volumetric dispense surge (+14.2% over nominal 14.0 mL/s) caused by thermal paste rheology thickening at 19.2°C and partial nozzle tip accretion.",
                json.dumps(["Production vs. Maintenance Conflict"]),
                "SOP-TIM-402",
                "SOP #44: Nozzle purge recommended; 15 min buffer remaining before Line 3 starve. Trade-off: 15-min stoppage vs. $42,500 scrap pack risk.",
                2,  # Escalated to supervisor
                json.dumps([
                    {"role": "Maintenance Technician", "name": "K. Vance (Tech #402)", "timestamp": "13:10:15", "note": "Purge cycle aborted due to 2.8 bar backpressure spike. Nozzle crusting observed."},
                    {"role": "Shift Supervisor", "name": "M. Chen (Line 2 Lead)", "timestamp": "13:14:30", "note": "Buffer down to 5 packs. Flagged Production vs Maintenance conflict for rapid arbitration."}
                ]),
                "active",
                "Dispenser Flow Rate",
                18.4,
                14.0,
                16.0,
                12.0,
                "mL/s",
                now_str
            ),
            (
                "ALT-2026-0389",
                "WRN-LASER-109",
                "IPG Photonics 6kW Fiber Laser Weld Cell",
                "Station 2 - Laser Busbar Welder",
                "Line 1: Cell Stacking & Module Assembly",
                "warning",
                75.0,
                "Optics photodiode detected 12% attenuation in beam power. Protective cover slide temperature elevated to 68.5°C from copper spatter accumulation.",
                json.dumps([]),
                "SOP-WLD-109",
                "SOP #19: Laser head quick-change. Prepare cleanroom cassette C-1 for 8-min swap at next batch changeover.",
                1,
                json.dumps([]),
                "active",
                "Protective Glass Temp",
                68.5,
                45.0,
                60.0,
                40.0,
                "°C",
                now_str
            ),
            (
                "ALT-2026-0901",
                "SAF-HV-901",
                "Chroma 19036 Battery Safety Analyzer",
                "Station 9 - High Voltage Hi-Pot Tester",
                "Line 3: EOL Testing & Quality Gate",
                "critical",
                5.0,
                "SAFETY INTERLOCK TRIPPED: 840V residual capacitive charge detected on busbar terminal after dwell cycle. High voltage hazard present.",
                json.dumps(["Safety Interlock Mandatory Stop"]),
                "SOP-SAF-01",
                "SOP #01: MANDATORY SAFETY STOP PROTOCOL. Engage high-voltage grounding wand immediately. Overrides all production quotas.",
                3,  # Plant manager level safety priority
                json.dumps([
                    {"role": "Safety System", "name": "SCADA Interlock Gate", "timestamp": "13:20:00", "note": "High voltage interlock tripped. Station entered emergency lockout."}
                ]),
                "active",
                "Residual HV Terminal Voltage",
                840.0,
                0.0,
                50.0,
                0.0,
                "V",
                now_str
            )
        ]

        cursor.executemany("""
            INSERT OR REPLACE INTO alerts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        """, alerts_to_insert)
        self.conn.commit()

    def get_alerts(self) -> List[Dict[str, Any]]:
        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM alerts ORDER BY CASE severity WHEN 'critical' THEN 1 WHEN 'warning' THEN 2 ELSE 3 END;")
        rows = cursor.fetchall()
        alerts = []
        for r in rows:
            d = dict(r)
            d["conflict_flags"] = json.loads(d.get("conflict_flags") or "[]")
            d["escalation_trail"] = json.loads(d.get("escalation_trail") or "[]")
            d["telemetry_history"] = self.get_telemetry_history(d["station"], d["metric_name"], d["nominal_value"], d["upper_limit"], d["lower_limit"])
            alerts.append(d)
        return alerts

    def get_alert(self, alert_id: str) -> Optional[Dict[str, Any]]:
        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM alerts WHERE id = ?;", (alert_id,))
        row = cursor.fetchone()
        if not row:
            return None
        d = dict(row)
        d["conflict_flags"] = json.loads(d.get("conflict_flags") or "[]")
        d["escalation_trail"] = json.loads(d.get("escalation_trail") or "[]")
        d["telemetry_history"] = self.get_telemetry_history(d["station"], d["metric_name"], d["nominal_value"], d["upper_limit"], d["lower_limit"])
        return d

    def get_telemetry_history(self, station: str, metric_name: str, nominal: float, upper: float, lower: float) -> List[Dict[str, Any]]:
        """Returns minimal telemetry drift time series points for Recharts"""
        if "Station 4" in station:
            return [
                {"time": "13:00", "value": 14.2, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:05", "value": 14.6, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:10", "value": 15.4, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:15", "value": 16.2, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:20", "value": 17.1, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:25", "value": 18.4, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower}
            ]
        elif "Station 2" in station:
            return [
                {"time": "13:00", "value": 45.2, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:05", "value": 49.0, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:10", "value": 56.0, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:15", "value": 61.2, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:20", "value": 64.8, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:25", "value": 68.5, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower}
            ]
        else:
            return [
                {"time": "13:00", "value": 10.0, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:10", "value": 15.0, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:20", "value": 240.0, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower},
                {"time": "13:25", "value": 840.0, "nominal": nominal, "upperLimit": upper, "lowerLimit": lower}
            ]

    def escalate_alert(self, alert_id: str, notes: str, target_tier: str, user_role: str) -> Dict[str, Any]:
        cursor = self.conn.cursor()
        alert = self.get_alert(alert_id)
        if not alert:
            return {"success": False, "error": "Alert not found"}

        trail = alert.get("escalation_trail", [])
        now_time = datetime.now().strftime("%H:%M:%S")
        trail.append({
            "role": user_role,
            "name": f"{user_role} Action",
            "timestamp": now_time,
            "note": notes
        })

        new_stage = min(3, alert.get("escalation_stage", 1) + 1)
        if target_tier == "plant_manager":
            new_stage = 3
        elif target_tier == "supervisor":
            new_stage = 2

        cursor.execute("""
            UPDATE alerts 
            SET escalation_stage = ?, escalation_trail = ?, status = 'escalated', last_updated = ?
            WHERE id = ?;
        """, (new_stage, json.dumps(trail), datetime.now().strftime("%Y-%m-%d %H:%M:%S"), alert_id))
        self.conn.commit()

        return {"success": True, "alert": self.get_alert(alert_id)}

    def resolve_alert(self, alert_id: str, resolution_notes: str, tech_id: str) -> Dict[str, Any]:
        cursor = self.conn.cursor()
        alert = self.get_alert(alert_id)
        if not alert:
            return {"success": False, "error": "Alert not found"}

        trail = alert.get("escalation_trail", [])
        now_time = datetime.now().strftime("%H:%M:%S")
        trail.append({
            "role": "Maintenance Tech",
            "name": f"Technician ({tech_id})",
            "timestamp": now_time,
            "note": f"FIXED: {resolution_notes}"
        })

        cursor.execute("""
            UPDATE alerts 
            SET status = 'resolved', severity = 'watch', current_value = nominal_value, time_to_impact_min = 0,
                escalation_trail = ?, last_updated = ?
            WHERE id = ?;
        """, (json.dumps(trail), datetime.now().strftime("%Y-%m-%d %H:%M:%S"), alert_id))

        # Also log to maintenance_kb for future RAG retrieval!
        cursor.execute("""
            INSERT OR REPLACE INTO maintenance_kb (ticket_id, error_code, station_id, root_cause_category, resolution_sop, resolution_notes)
            VALUES (?, ?, ?, ?, ?, ?);
        """, (f"RES-{alert_id}", alert["code"], alert["station"], alert["root_cause_summary"], alert["sop_recommendation"], resolution_notes))

        self.conn.commit()
        return {"success": True, "alert": self.get_alert(alert_id)}

    def override_alert(self, alert_id: str, reason: str, operator_id: str, suppress_shift: bool) -> Dict[str, Any]:
        cursor = self.conn.cursor()
        alert = self.get_alert(alert_id)
        if not alert:
            return {"success": False, "error": "Alert not found"}

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute("""
            INSERT INTO override_log (alert_id, operator_id, reason, suppress_shift, timestamp)
            VALUES (?, ?, ?, ?, ?);
        """, (alert_id, operator_id, reason, 1 if suppress_shift else 0, now_str))

        trail = alert.get("escalation_trail", [])
        trail.append({
            "role": "Supervisor Override",
            "name": f"Supervisor ({operator_id})",
            "timestamp": datetime.now().strftime("%H:%M:%S"),
            "note": f"AI OVERRIDE: {reason}. Recommendation suppressed for shift."
        })

        cursor.execute("""
            UPDATE alerts 
            SET status = 'overridden', escalation_trail = ?, last_updated = ?
            WHERE id = ?;
        """, (json.dumps(trail), now_str, alert_id))
        self.conn.commit()

        return {"success": True, "alert": self.get_alert(alert_id)}

    def get_kpis_for_role(self, role: str) -> List[Dict[str, Any]]:
        """Returns 4 role-tailored high-signal cards"""
        if role == "plant_manager":
            return [
                {
                    "label": "Units at Risk",
                    "value": "18 Units",
                    "subtext": "+4 in last 60 min",
                    "trend": "critical",
                    "status": "danger"
                },
                {
                    "label": "Financial Scrap Exposure",
                    "value": "$42,500",
                    "subtext": "Compounding $1,420/min idle",
                    "trend": "up",
                    "status": "danger"
                },
                {
                    "label": "Plant OEE",
                    "value": "82.4%",
                    "subtext": "Target: 85.5% (-3.1%)",
                    "trend": "down",
                    "status": "warning"
                },
                {
                    "label": "Delivery Target Risk",
                    "value": "91.2%",
                    "subtext": "Slot 4B (48 packs) delayed 2h",
                    "trend": "down",
                    "status": "warning"
                }
            ]
        elif role == "shift_supervisor":
            return [
                {
                    "label": "Current Shift Output",
                    "value": "142 / 160",
                    "subtext": "88.7% pacing against target",
                    "trend": "down",
                    "status": "warning"
                },
                {
                    "label": "Active Bottleneck Station",
                    "value": "Station 4",
                    "subtext": "TIM Dispenser (68.4s takt)",
                    "trend": "critical",
                    "status": "danger"
                },
                {
                    "label": "Buffer Depletion",
                    "value": "28 min",
                    "subtext": "5 of 24 units in buffer",
                    "trend": "critical",
                    "status": "danger"
                },
                {
                    "label": "Line Health",
                    "value": "Line 2 Alert",
                    "subtext": "Lines 1 & 3 Nominal",
                    "trend": "neutral",
                    "status": "warning"
                }
            ]
        else:
            # Maintenance Technician
            return [
                {
                    "label": "Assigned Station Status",
                    "value": "Station 4",
                    "subtext": "Nordson Dual-Axis Robot",
                    "trend": "critical",
                    "status": "danger"
                },
                {
                    "label": "Active Sensor Drift %",
                    "value": "+14.2%",
                    "subtext": "Flow 18.4 mL/s (Nom 14.0)",
                    "trend": "up",
                    "status": "danger"
                },
                {
                    "label": "Error Code",
                    "value": "ERR-DISP-402",
                    "subtext": "Viscosity surge & tip crust",
                    "trend": "critical",
                    "status": "danger"
                },
                {
                    "label": "Time-to-SLA",
                    "value": "15 min",
                    "subtext": "SOP #44 purge required",
                    "trend": "down",
                    "status": "warning"
                }
            ]

# Singleton instance
data_loader = DataLoader()
