import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export const ROLES = {
  PLANT_MANAGER: 'plant_manager',
  SHIFT_SUPERVISOR: 'shift_supervisor',
  MAINTENANCE_TECH: 'maintenance_tech'
};

export const ROLE_LABELS = {
  [ROLES.PLANT_MANAGER]: 'Plant Manager',
  [ROLES.SHIFT_SUPERVISOR]: 'Shift Supervisor',
  [ROLES.MAINTENANCE_TECH]: 'Maintenance Technician'
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [activeRole, setActiveRole] = useState(ROLES.PLANT_MANAGER);
  const [kpis, setKpis] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedAlertId, setSelectedAlertId] = useState('ALT-2026-0402');
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotInitialPrompt, setCopilotInitialPrompt] = useState('');
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg, type = 'info') => {
    setToastMessage({ message: msg, type, id: Date.now() });
    setTimeout(() => setToastMessage(prev => (prev?.id ? null : prev)), 4000);
  }, []);

  // Fetch metrics for role
  const fetchMetrics = useCallback(async (role) => {
    try {
      const res = await fetch(`${API_BASE}/metrics?role=${role}`);
      if (res.ok) {
        const data = await res.json();
        setKpis(data.kpis);
        setIsLiveConnected(true);
      }
    } catch {
      // Local fallback
      setIsLiveConnected(false);
      setKpis(getLocalKpis(role));
    }
  }, []);

  // Fetch alerts
  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/alerts`);
      if (res.ok) {
        const data = await res.json();
        setAlerts(data);
        setIsLiveConnected(true);
        if (data.length > 0 && !selectedAlertId) {
          setSelectedAlertId(data[0].id);
        }
      }
    } catch {
      // Local fallback
      setIsLiveConnected(false);
      setAlerts(getLocalAlerts());
    } finally {
      setIsLoading(false);
    }
  }, [selectedAlertId]);

  useEffect(() => {
    fetchMetrics(activeRole);
    fetchAlerts();
  }, [activeRole, fetchMetrics, fetchAlerts]);

  // Periodic poll every 5s for live updates
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAlerts();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  const selectedAlert = alerts.find(a => a.id === selectedAlertId) || alerts[0] || null;
  const activeAlertCount = alerts.filter(a => a.status === 'active' || a.status === 'escalated').length;

  // Actions
  const handleEscalate = async (alertId, notes, targetTier = 'supervisor') => {
    try {
      const res = await fetch(`${API_BASE}/alerts/${alertId}/escalate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: notes || 'Escalated by operator for higher-tier coordination.',
          target_tier: targetTier,
          user_role: ROLE_LABELS[activeRole]
        })
      });
      if (res.ok) {
        const result = await res.json();
        setAlerts(prev => prev.map(a => a.id === alertId ? result.alert : a));
        showToast(`Alert ${alertId} escalated to ${targetTier.replace('_', ' ').toUpperCase()}`, 'warning');
        return;
      }
    } catch (e) {
      console.warn('API call failed, updating locally:', e);
    }

    // Local state fallback
    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        const stage = targetTier === 'plant_manager' ? 3 : 2;
        const trail = [
          ...(a.escalation_trail || []),
          {
            role: ROLE_LABELS[activeRole],
            name: `${ROLE_LABELS[activeRole]} Dispatch`,
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            note: notes || 'Escalated to next command tier.'
          }
        ];
        return { ...a, status: 'escalated', escalation_stage: stage, escalation_trail: trail };
      }
      return a;
    }));
    showToast(`Alert ${alertId} escalated to ${targetTier.toUpperCase()} (local)`, 'warning');
  };

  const handleResolve = async (alertId, resolutionNotes) => {
    try {
      const res = await fetch(`${API_BASE}/alerts/${alertId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resolution_notes: resolutionNotes || 'Maintenance completed. Telemetry returned to nominal baseline.',
          technician_id: 'TECH-402'
        })
      });
      if (res.ok) {
        const result = await res.json();
        setAlerts(prev => prev.map(a => a.id === alertId ? result.alert : a));
        showToast(`Alert ${alertId} marked as RESOLVED. Baseline restored.`, 'success');
        return;
      }
    } catch (e) {
      console.warn('API call failed, resolving locally:', e);
    }

    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        const trail = [
          ...(a.escalation_trail || []),
          {
            role: 'Maintenance Tech',
            name: 'Technician (TECH-402)',
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            note: `FIXED: ${resolutionNotes || 'Maintenance SOP executed. Nozzle purged.'}`
          }
        ];
        return {
          ...a,
          status: 'resolved',
          severity: 'watch',
          current_value: a.nominal_value,
          time_to_impact_min: 0,
          escalation_trail: trail
        };
      }
      return a;
    }));
    showToast(`Alert ${alertId} marked as RESOLVED (local)`, 'success');
  };

  const handleOverride = async (alertId, reason) => {
    try {
      const res = await fetch(`${API_BASE}/alerts/${alertId}/override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: reason || 'Floor supervisor authorized schedule continuity override.',
          operator_id: 'SUP-CHEN',
          suppress_shift: true
        })
      });
      if (res.ok) {
        const result = await res.json();
        setAlerts(prev => prev.map(a => a.id === alertId ? result.alert : a));
        showToast(`AI Recommendation for ${alertId} OVERRIDDEN for shift.`, 'warning');
        return;
      }
    } catch (e) {
      console.warn('API call failed, overriding locally:', e);
    }

    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        const trail = [
          ...(a.escalation_trail || []),
          {
            role: 'Supervisor Override',
            name: 'Supervisor (SUP-CHEN)',
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            note: `AI OVERRIDE: ${reason}. Suppressed for shift.`
          }
        ];
        return { ...a, status: 'overridden', escalation_trail: trail };
      }
      return a;
    }));
    showToast(`AI Recommendation for ${alertId} OVERRIDDEN (local)`, 'warning');
  };

  const handleAcknowledge = (alertId) => {
    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        return { ...a, status: 'acknowledged' };
      }
      return a;
    }));
    showToast(`Alert ${alertId} acknowledged by on-duty operator.`, 'info');
  };

  const openCopilot = (prompt = '') => {
    setCopilotInitialPrompt(prompt);
    setCopilotOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        activeRole,
        setActiveRole,
        roleLabels: ROLE_LABELS,
        kpis,
        alerts,
        selectedAlert,
        selectedAlertId,
        setSelectedAlertId,
        copilotOpen,
        setCopilotOpen,
        copilotInitialPrompt,
        openCopilot,
        isLiveConnected,
        isLoading,
        activeAlertCount,
        toastMessage,
        dismissToast: () => setToastMessage(null),
        escalateAlert: handleEscalate,
        resolveAlert: handleResolve,
        overrideAlert: handleOverride,
        acknowledgeAlert: handleAcknowledge,
        refreshData: () => {
          fetchMetrics(activeRole);
          fetchAlerts();
        }
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

// Fallback generators if backend is starting
function getLocalKpis(role) {
  if (role === ROLES.PLANT_MANAGER) {
    return [
      { label: "Units at Risk", value: "18 Units", subtext: "+4 in last 60 min", trend: "critical", status: "danger" },
      { label: "Financial Scrap Exposure", value: "$42,500", subtext: "Compounding $1,420/min idle", trend: "up", status: "danger" },
      { label: "Plant OEE", value: "82.4%", subtext: "Target: 85.5% (-3.1%)", trend: "down", status: "warning" },
      { label: "Delivery Target Risk", value: "91.2%", subtext: "Slot 4B (48 packs) delayed 2h", trend: "down", status: "warning" }
    ];
  } else if (role === ROLES.SHIFT_SUPERVISOR) {
    return [
      { label: "Current Shift Output", value: "142 / 160", subtext: "88.7% pacing against target", trend: "down", status: "warning" },
      { label: "Active Bottleneck Station", value: "Station 4", subtext: "TIM Dispenser (68.4s takt)", trend: "critical", status: "danger" },
      { label: "Buffer Depletion", value: "28 min", subtext: "5 of 24 units in buffer", trend: "critical", status: "danger" },
      { label: "Line Health", value: "Line 2 Alert", subtext: "Lines 1 & 3 Nominal", trend: "neutral", status: "warning" }
    ];
  } else {
    return [
      { label: "Assigned Station Status", value: "Station 4", subtext: "Nordson Dual-Axis Robot", trend: "critical", status: "danger" },
      { label: "Active Sensor Drift %", value: "+14.2%", subtext: "Flow 18.4 mL/s (Nom 14.0)", trend: "up", status: "danger" },
      { label: "Error Code", value: "ERR-DISP-402", subtext: "Viscosity surge & tip crust", trend: "critical", status: "danger" },
      { label: "Time-to-SLA", value: "15 min", subtext: "SOP #44 purge required", trend: "down", status: "warning" }
    ];
  }
}

function getLocalAlerts() {
  return [
    {
      id: "ALT-2026-0402",
      code: "ERR-DISP-402",
      machine: "Nordson Pro-Flow Dual-Axis Robot (Cell 4B)",
      station: "Station 4 - Thermal Paste Dispenser",
      line: "Line 2: Pack Marriage",
      severity: "critical",
      time_to_impact_min: 28.0,
      root_cause_summary: "Volumetric dispense surge (+14.2% over nominal 14.0 mL/s) caused by thermal paste rheology thickening at 19.2°C and partial nozzle tip accretion.",
      conflict_flags: ["Production vs. Maintenance Conflict"],
      sop_reference: "SOP-TIM-402",
      sop_recommendation: "SOP #44: Nozzle purge recommended; 15 min buffer remaining before Line 3 starve. Trade-off: 15-min stoppage vs. $42,500 scrap pack risk.",
      escalation_stage: 2,
      escalation_trail: [
        { role: "Maintenance Technician", name: "K. Vance (Tech #402)", timestamp: "13:10:15", note: "Purge cycle aborted due to 2.8 bar backpressure spike. Nozzle crusting observed." },
        { role: "Shift Supervisor", name: "M. Chen (Line 2 Lead)", timestamp: "13:14:30", note: "Buffer down to 5 packs. Flagged Production vs Maintenance conflict for rapid arbitration." }
      ],
      status: "active",
      metric_name: "Dispenser Flow Rate",
      current_value: 18.4,
      nominal_value: 14.0,
      upper_limit: 16.0,
      lower_limit: 12.0,
      unit: "mL/s",
      telemetry_history: [
        { time: "13:00", value: 14.2, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0 },
        { time: "13:05", value: 14.6, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0 },
        { time: "13:10", value: 15.4, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0 },
        { time: "13:15", value: 16.2, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0 },
        { time: "13:20", value: 17.1, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0 },
        { time: "13:25", value: 18.4, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0 }
      ]
    },
    {
      id: "ALT-2026-0389",
      code: "WRN-LASER-109",
      machine: "IPG Photonics 6kW Fiber Laser Weld Cell",
      station: "Station 2 - Laser Busbar Welder",
      line: "Line 1: Cell Stacking & Module Assembly",
      severity: "warning",
      time_to_impact_min: 75.0,
      root_cause_summary: "Optics photodiode detected 12% attenuation in beam power. Protective cover slide temperature elevated to 68.5°C from copper spatter accumulation.",
      conflict_flags: [],
      sop_reference: "SOP-WLD-109",
      sop_recommendation: "SOP #19: Laser head quick-change. Prepare cleanroom cassette C-1 for 8-min swap at next batch changeover.",
      escalation_stage: 1,
      escalation_trail: [],
      status: "active",
      metric_name: "Protective Glass Temp",
      current_value: 68.5,
      nominal_value: 45.0,
      upper_limit: 60.0,
      lower_limit: 40.0,
      unit: "°C",
      telemetry_history: [
        { time: "13:00", value: 45.2, nominal: 45.0, upperLimit: 60.0, lowerLimit: 40.0 },
        { time: "13:05", value: 49.0, nominal: 45.0, upperLimit: 60.0, lowerLimit: 40.0 },
        { time: "13:10", value: 56.0, nominal: 45.0, upperLimit: 60.0, lowerLimit: 40.0 },
        { time: "13:15", value: 61.2, nominal: 45.0, upperLimit: 60.0, lowerLimit: 40.0 },
        { time: "13:20", value: 64.8, nominal: 45.0, upperLimit: 60.0, lowerLimit: 40.0 },
        { time: "13:25", value: 68.5, nominal: 45.0, upperLimit: 60.0, lowerLimit: 40.0 }
      ]
    },
    {
      id: "ALT-2026-0901",
      code: "SAF-HV-901",
      machine: "Chroma 19036 Battery Safety Analyzer",
      station: "Station 9 - High Voltage Hi-Pot Tester",
      line: "Line 3: EOL Testing & Quality Gate",
      severity: "critical",
      time_to_impact_min: 5.0,
      root_cause_summary: "SAFETY INTERLOCK TRIPPED: 840V residual capacitive charge detected on busbar terminal after dwell cycle. High voltage hazard present.",
      conflict_flags: ["Safety Interlock Mandatory Stop"],
      sop_reference: "SOP-SAF-01",
      sop_recommendation: "SOP #01: MANDATORY SAFETY STOP PROTOCOL. Engage high-voltage grounding wand immediately. Overrides all production quotas.",
      escalation_stage: 3,
      escalation_trail: [
        { role: "Safety System", name: "SCADA Interlock Gate", timestamp: "13:20:00", note: "High voltage interlock tripped. Station entered emergency lockout." }
      ],
      status: "active",
      metric_name: "Residual HV Terminal Voltage",
      current_value: 840.0,
      nominal_value: 0.0,
      upper_limit: 50.0,
      lower_limit: 0.0,
      unit: "V",
      telemetry_history: [
        { time: "13:00", value: 10.0, nominal: 0.0, upperLimit: 50.0, lowerLimit: 0.0 },
        { time: "13:10", value: 15.0, nominal: 0.0, upperLimit: 50.0, lowerLimit: 0.0 },
        { time: "13:20", value: 240.0, nominal: 0.0, upperLimit: 50.0, lowerLimit: 0.0 },
        { time: "13:25", value: 840.0, nominal: 0.0, upperLimit: 50.0, lowerLimit: 0.0 }
      ]
    }
  ];
}
