/**
 * AURA Manufacturing - Production Disruption Early Warning System
 * API Abstraction Layer & Mock Service
 * 
 * Ready to be swapped with live REST / WebSocket API endpoints.
 * All functions return Promises to maintain asynchronous contract compatibility.
 */

// Initial Mock Hierarchy
export const initialHierarchy = {
  facility: {
    id: "FAC-GIGA-01",
    name: "EV Gigafactory 1 (Austin Complex)",
    status: "disrupted", // 'healthy' | 'warning' | 'disrupted'
    activeBottleneckLine: "line-2",
  },
  lines: [
    {
      id: "line-1",
      name: "Line 1: Cell Stacking & Module Assembly",
      code: "MOD-ASY-L1",
      type: "module",
      status: "healthy",
      flowRate: 98.2, // %
      currentTakt: 44.2, // seconds
      targetTakt: 45.0,
      activeAlertsCount: 1,
      bottleneckStation: null,
      stations: [
        { id: "station-01", name: "Station 1: Cell Inspection & Sorting", status: "healthy", takt: 42.0 },
        { id: "station-02", name: "Station 2: Laser Busbar Welder", status: "warning", takt: 47.8 },
        { id: "station-03", name: "Station 3: Cold Plate Adhesive Bonding", status: "healthy", takt: 43.5 }
      ]
    },
    {
      id: "line-2",
      name: "Line 2: Pack Marriage & Thermal Management",
      code: "PCK-MAR-L2",
      type: "pack",
      status: "critical",
      flowRate: 64.5,
      currentTakt: 68.4,
      targetTakt: 45.0,
      activeAlertsCount: 2,
      bottleneckStation: "station-04",
      bufferCapacity: 24,
      bufferCurrent: 5,
      bufferDepletionMinutes: 28.2,
      stations: [
        { id: "station-04", name: "Station 4: Thermal Paste Dispenser (TIM-2)", status: "critical", takt: 68.4, asset: "Nordson Pro-Flow Dual-Axis Robot" },
        { id: "station-05", name: "Station 5: Module-to-Tray Structural Torquing", status: "warning", takt: 51.0, asset: "Atlas Copco Multi-Spindle Nutrunner" },
        { id: "station-06", name: "Station 6: High-Voltage Busbar Interconnect", status: "healthy", takt: 44.0, asset: "Fanuc M-20iB Robotic Cell" },
        { id: "station-07", name: "Station 7: Enclosure Lid Hermetic Sealing", status: "healthy", takt: 45.1, asset: "KUKA KR QUANTEC Sealant Cell" }
      ]
    },
    {
      id: "line-3",
      name: "Line 3: End-of-Line (EOL) Testing & Quality Gate",
      code: "EOL-TST-L3",
      type: "testing",
      status: "warning",
      flowRate: 88.0,
      currentTakt: 49.1,
      targetTakt: 45.0,
      activeAlertsCount: 1,
      bottleneckStation: null,
      stations: [
        { id: "station-08", name: "Station 8: Helium Leak & Enclosure Decay Test", status: "healthy", takt: 44.5 },
        { id: "station-09", name: "Station 9: High Voltage Hi-Pot & Insulation Safety", status: "warning", takt: 52.8 },
        { id: "station-10", name: "Station 10: BMS Telemetry & Cold Cranking Calibration", status: "healthy", takt: 43.8 }
      ]
    }
  ]
};

// Initial Alerts Mock
export const initialAlerts = [
  {
    id: "ALT-2026-0402",
    code: "ERR-DISP-402: Flow Rate Drift",
    title: "Thermal Paste Dispenser Metering Drift",
    lineId: "line-2",
    lineName: "Line 2: Pack Marriage",
    stationId: "station-04",
    stationName: "Station 4 - Thermal Paste Dispenser",
    assetName: "Nordson Pro-Flow Dispenser Dual-Axis Robot (Cell 4B)",
    severity: "critical", // 'critical' | 'warning' | 'watch'
    timestamp: "13:08:42",
    timeToImpactSeconds: 1692, // ~28m 12s
    unitsAtRisk: 18,
    scrapCostExposure: 42500,
    sensorMetric: "Dispenser Flow Rate",
    currentValue: 18.4,
    nominalValue: 14.0,
    unit: "mL/s",
    driftPercent: 14.2,
    failureMode: "Dispense Tip Micro-Clogging & Viscosity Surge causing backpressure spike & volumetric over-dispense",
    rootCauseSummary: "Inline pressure transducer PT-401 detected 2.8 bar surge (+34%). Viscous TIM-2 compound temperature dropped to 19.2°C causing non-Newtonian shear thickening.",
    status: "active", // 'active' | 'escalated' | 'acknowledged' | 'resolved'
    escalationLevel: "supervisor", // 'technician' | 'supervisor' | 'plant_manager'
    escalationTrail: [
      {
        role: "Maintenance Technician",
        name: "K. Vance (Tech #402)",
        timestamp: "13:10:15",
        note: "Visual inspection revealed cured thermal paste bead crusting on nozzle aperture. Automated purge cycle failed to clear obstruction."
      },
      {
        role: "Shift Supervisor",
        name: "M. Chen (Line 2 Lead)",
        timestamp: "13:14:30",
        note: "Staging accumulator depleted from 18 to 5 packs. Downstream Pack Marriage line will face starvation in under 28 minutes without rapid intervention."
      }
    ],
    sop: {
      title: "SOP-TIM-402: High-Pressure Dispense Orifice Remediation",
      revision: "Rev 4.2 (OEM Validated)",
      estimatedDuration: "12-15 mins",
      steps: [
        {
          step: 1,
          text: "Halt pneumatic feed & engage lockout/tagout (LOTO) on isolation valve PV-104.",
          warning: "Verify line pressure drops below 0.2 bar on gage G-2 before decoupling manifold.",
          completed: false
        },
        {
          step: 2,
          text: "Inspect nozzle tip for particulate buildup, thermal curing crusts, and mechanical distortion.",
          warning: "Use non-marring brass wire probe only (Part #TL-902). Never use hardened steel.",
          completed: false
        },
        {
          step: 3,
          text: "Execute automated 10-minute solvent flush (IPA 99%) through primary metering chamber.",
          warning: "Ensure static grounding clamp is secured to solvent catchment vessel.",
          completed: false
        },
        {
          step: 4,
          text: "Re-calibrate laser displacement sensor offset (Nominal: 1.25mm ± 0.05mm).",
          warning: "Run automated test coupon bead profile check before re-enabling production feed.",
          completed: false
        }
      ],
      ppe: ["Nitrile chemical gloves (ASTM D6978)", "Face shield + UV safety glasses", "Static-dissipative ESD footwear"],
      ragReference: "OEM Manual Nordson-PF Sec 8.4: Viscous Dispense Orifice Maintenance & Rheology Specs"
    }
  },
  {
    id: "ALT-2026-0389",
    code: "WRN-LASER-109: Beam Power Fluctuation",
    title: "Laser Busbar Welder Optics Degradation",
    lineId: "line-1",
    lineName: "Line 1: Cell Stacking & Module Assembly",
    stationId: "station-02",
    stationName: "Station 2 - Laser Busbar Welder",
    assetName: "IPG Photonics 6kW Fiber Laser Weld Cell",
    severity: "warning",
    timestamp: "12:45:10",
    timeToImpactSeconds: 4500, // 75 mins
    unitsAtRisk: 8,
    scrapCostExposure: 14200,
    sensorMetric: "Protective Glass Temperature",
    currentValue: 68.5,
    nominalValue: 45.0,
    unit: "°C",
    driftPercent: 8.7,
    failureMode: "Thermal lensing on protective cover slide caused by copper spatter accumulation",
    rootCauseSummary: "Optics monitoring photodiode detected 12% attenuation in primary focal beam profile.",
    status: "active",
    escalationLevel: "technician",
    escalationTrail: [],
    sop: {
      title: "SOP-WLD-109: Laser Optics Protective Slide Quick-Change",
      revision: "Rev 2.1",
      estimatedDuration: "8 mins",
      steps: [
        { step: 1, text: "Disable laser beam delivery and verify interlock shutter is locked.", warning: "Laser safety Class 4 environment.", completed: false },
        { step: 2, text: "Slide out cassette cartridge C-1 and inspect cover glass under UV lamp.", warning: "Work inside laminar clean hood.", completed: false },
        { step: 3, text: "Install pre-calibrated clean optic slide and verify seal O-ring seating.", warning: "Do not touch optical surfaces.", completed: false }
      ],
      ppe: ["Class 4 Laser safety goggles (OD 7+ @ 1070nm)", "Lint-free cleanroom gloves"],
      ragReference: "IPG Photonics Maintenance Manual Sec 4.1: Cover Glass Replacement"
    }
  },
  {
    id: "ALT-2026-0355",
    code: "WCH-EOL-301: Hi-Pot Test Dwell Variance",
    title: "EOL High Voltage Insulation Test Dwell Overrun",
    lineId: "line-3",
    lineName: "Line 3: End-of-Line (EOL) Testing",
    stationId: "station-09",
    stationName: "Station 9 - High Voltage Hi-Pot Tester",
    assetName: "Chroma 19036 Battery Safety Analyzer",
    severity: "watch",
    timestamp: "12:12:00",
    timeToImpactSeconds: 7200,
    unitsAtRisk: 4,
    scrapCostExposure: 5800,
    sensorMetric: "Dielectric Breakdown Dwell Time",
    currentValue: 4.8,
    nominalValue: 3.5,
    unit: "s",
    driftPercent: 5.1,
    failureMode: "High-voltage relay contact oxidation causing prolonged capacitive discharge duration",
    rootCauseSummary: "Relay bank R-03 showing intermittent resistance variance (+0.14 ohms).",
    status: "acknowledged",
    escalationLevel: "technician",
    escalationTrail: [],
    sop: {
      title: "SOP-EOL-301: Chroma Relay Bank Resistance Check",
      revision: "Rev 1.8",
      estimatedDuration: "10 mins",
      steps: [
        { step: 1, text: "Discharge high-voltage reservoir capacitors through grounding stick.", warning: "Verify 0.0V with calibrated multimeter.", completed: false },
        { step: 2, text: "Run automated self-test relay resistance diagnostic diagnostic routine.", warning: "Disconnect all pack harness leads.", completed: false }
      ],
      ppe: ["1000V rated dielectric safety gloves", "Arc flash face shield"],
      ragReference: "Chroma 19036 Service Guide Sec 6: Relay Matrix Calibration"
    }
  }
];

// Telemetry Time-Series Mock Data for Station 4 (Nordson Dispenser)
export const initialStationTelemetry = [
  { time: "12:45", flowRate: 14.1, backpressure: 114, temperature: 23.4, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "12:50", flowRate: 14.2, backpressure: 115, temperature: 23.2, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "12:55", flowRate: 14.0, backpressure: 116, temperature: 23.0, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "13:00", flowRate: 14.6, backpressure: 119, temperature: 22.4, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "13:05", flowRate: 15.2, backpressure: 123, temperature: 21.6, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "13:10", flowRate: 16.1, backpressure: 128, temperature: 20.9, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "13:15", flowRate: 16.9, backpressure: 133, temperature: 20.3, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "13:20", flowRate: 17.5, backpressure: 138, temperature: 19.8, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 },
  { time: "13:25", flowRate: 18.4, backpressure: 142, temperature: 19.2, nominal: 14.0, upperLimit: 16.0, lowerLimit: 12.0, maxPressure: 130 }
];

// In-memory state store for simulation
let currentHierarchy = JSON.parse(JSON.stringify(initialHierarchy));
let currentAlerts = JSON.parse(JSON.stringify(initialAlerts));
let currentTelemetry = JSON.parse(JSON.stringify(initialStationTelemetry));

// API Methods
export const api = {
  // 1. Hierarchy
  async getHierarchy() {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ data: currentHierarchy }), 80);
    });
  },

  // 2. Metrics tailored per role
  async getMetrics(role) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (role === "plant_manager") {
          resolve({
            data: {
              unitsAtRisk: { value: "18 Units", subtext: "+4 in last 60m", trend: "up", status: "danger" },
              scrapCostExposure: { value: "$42,500", subtext: "Max liability: $68,000", trend: "up", status: "danger" },
              plantOEE: { value: "82.4%", subtext: "Target: 85.5% (-3.1%)", trend: "down", status: "warning" },
              deliveryTargetFulfillment: { value: "91.2%", subtext: "SLA risk: Slot 4B delayed", trend: "down", status: "warning" },
              stoppageBurnRate: "$1,420 / min",
              activeDisruptionCount: 2,
              shiftTotalProduced: "142 / 160 packs"
            }
          });
        } else if (role === "shift_supervisor") {
          resolve({
            data: {
              shiftThroughput: { value: "142 / 160", subtext: "88.7% pacing against shift quota", trend: "down", status: "warning" },
              activeBottleneck: { value: "Station 4", subtext: "TIM Dispenser (Line 2)", trend: "critical", status: "danger" },
              bufferCountdown: { value: "28m 12s", subtext: "5 of 24 units in buffer", trend: "depleting", status: "danger" },
              taktVariance: { value: "+20.4%", subtext: "Current 54.2s (Nominal 45.0s)", trend: "up", status: "warning" },
              inflowRate: "32 packs/hr",
              outflowRate: "48 packs/hr",
              netDeficit: "-16 packs/hr"
            }
          });
        } else {
          // Maintenance Technician
          resolve({
            data: {
              stationHealth: { value: "64%", subtext: "Degrading (-18% / 2h)", trend: "down", status: "danger" },
              activeErrorCode: { value: "ERR-DISP-402", subtext: "Volumetric Flow Rate Drift", trend: "active", status: "danger" },
              sensorDrift: { value: "+14.2%", subtext: "Current: 18.4 mL/s (Nom 14.0)", trend: "up", status: "danger" },
              nozzleBackpressure: { value: "142 PSI", subtext: "Max allowable: 130 PSI", trend: "up", status: "danger" },
              fluidTemperature: "19.2°C (Cold compound)",
              valveCyclesRemaining: "14,800 cycles"
            }
          });
        }
      }, 70);
    });
  },

  // 3. Alerts
  async getAlerts() {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ data: currentAlerts }), 60);
    });
  },

  // 4. Station Telemetry
  async getStationTelemetry(stationId = "station-04") {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ data: currentTelemetry }), 70);
    });
  },

  // 5. Escalate Alert
  async escalateAlert(alertId, note, targetRole, escalatedBy = "Operator") {
    return new Promise((resolve) => {
      setTimeout(() => {
        currentAlerts = currentAlerts.map(alert => {
          if (alert.id === alertId) {
            const newTrail = [
              ...alert.escalationTrail,
              {
                role: escalatedBy,
                name: `${escalatedBy} Dispatch`,
                timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
                note: note || "Immediate operational intervention required."
              }
            ];
            return {
              ...alert,
              status: "escalated",
              escalationLevel: targetRole || "plant_manager",
              escalationTrail: newTrail
            };
          }
          return alert;
        });
        resolve({ success: true, alerts: currentAlerts });
      }, 100);
    });
  },

  // 6. Acknowledge Alert
  async acknowledgeAlert(alertId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        currentAlerts = currentAlerts.map(alert => 
          alert.id === alertId ? { ...alert, status: "acknowledged" } : alert
        );
        resolve({ success: true, alerts: currentAlerts });
      }, 80);
    });
  },

  // 7. Resolve Alert (restores nominal baseline)
  async resolveAlert(alertId, resolutionNotes = "Maintenance SOP completed. Nozzle purged and recalibrated.") {
    return new Promise((resolve) => {
      setTimeout(() => {
        currentAlerts = currentAlerts.map(alert => {
          if (alert.id === alertId) {
            return {
              ...alert,
              status: "resolved",
              severity: "watch",
              timeToImpactSeconds: 0,
              escalationTrail: [
                ...alert.escalationTrail,
                {
                  role: "Maintenance Technician",
                  name: "K. Vance (Tech #402)",
                  timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
                  note: `RESOLVED: ${resolutionNotes}`
                }
              ]
            };
          }
          return alert;
        });

        // Also normalize line 2 health in hierarchy
        if (alertId === "ALT-2026-0402") {
          currentHierarchy.lines[1].status = "healthy";
          currentHierarchy.lines[1].flowRate = 97.4;
          currentHierarchy.lines[1].currentTakt = 45.2;
          currentHierarchy.lines[1].bufferCurrent = 21;
          currentHierarchy.facility.status = "healthy";
        }

        resolve({ success: true, alerts: currentAlerts, hierarchy: currentHierarchy });
      }, 120);
    });
  },

  // 8. Rebalance Shift (Shift Supervisor Action)
  async rebalanceShift(lineId = "line-2", strategy = "dynamic_pacing") {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Adjust buffer depletion and pacing
        currentHierarchy.lines[1].bufferCurrent = 14;
        currentHierarchy.lines[1].bufferDepletionMinutes = 54.0;
        resolve({
          success: true,
          message: "Shift line balancing applied: Throttled upstream Cell Stacking to 38s takt; allocated backup manual dispense cart to relieve Station 4.",
          newBufferMinutes: 54.0
        });
      }, 150);
    });
  },

  // 9. Approve Batch Resequencing (Plant Manager Action)
  async approveBatchResequencing(planId = "SEQ-RUN-204") {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          planId,
          timestamp: new Date().toISOString(),
          message: "Batch Resequencing Approved: Prioritized Standard Range 75kWh packs requiring 15% lower paste volume, deferring Performance AWD 100kWh packs to Shift 3. Scrap cost exposure reduced by $28,000."
        });
      }, 180);
    });
  },

  // 10. AI Copilot RAG Query Engine
  async queryCopilot(prompt, role, activeAlert) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const lower = prompt.toLowerCase();
        let answer = "";
        let recommendations = [];

        if (lower.includes("summarize") || lower.includes("risk") || lower.includes("financial")) {
          answer = `### 📊 Shift Disruption Financial & Operational Summary
- **Primary Bottleneck**: Line 2 (Pack Marriage) at Station 4 (Nordson TIM-2 Dispenser).
- **Financial Exposure**: **$42,500** current scrap risk; compounding at **$1,420 per minute** if Marriage Line halts.
- **SLA Impact**: Staging buffer has **5 of 24 units remaining** (~28 mins until starvation). Failure to mitigate risks delayed dispatch of 48 battery packs for OEM Slot 4B.
- **Recommended Strategic Path**: Authorize **Batch Resequencing Plan SEQ-RUN-204** to shift to lower-viscosity pack specs while maintenance executes 12-minute SOP-TIM-402 nozzle flush.`;
          recommendations = ["Approve Batch Resequencing", "Review Line 2 Escalation Trail", "Inspect Buffer Depletion Curve"];
        } else if (lower.includes("station 4") || lower.includes("drift") || lower.includes("dispenser") || lower.includes("err-disp-402")) {
          answer = `### 🔍 Station 4 Diagnostic Telemetry Analysis
- **Root Cause**: Volumetric dispense drift (+14.2% over nominal 14.0 mL/s) caused by **thermal paste rheology degradation** and partial tip accretion.
- **Sensor Evidence**:
  - Pressure transducer **PT-401** reads **142 PSI** (Upper limit: 130 PSI).
  - Material supply temperature dropped to **19.2°C**, increasing viscosity from nominal 410,000 cPs to 485,000 cPs.
  - The displacement pump is over-torquing to maintain velocity, causing periodic surge deposition on module cold plates.
- **Safety Precaution**: Pneumatic supply must be locked out (PV-104) before tip decoupling.`;
          recommendations = ["Execute SOP-TIM-402 Step 1", "Check Line Pressure Gauge G-2", "View Sensor Drift Chart"];
        } else if (lower.includes("sop") || lower.includes("flush") || lower.includes("fix") || lower.includes("nozzle")) {
          answer = `### 🛠️ SOP-TIM-402 Step-by-Step Remediation Guide
1. **LOTO Isolation**: Engage Lockout/Tagout on pneumatic feed valve PV-104. Verify gauge G-2 < 0.2 bar.
2. **Orifice Inspection**: Unscrew nozzle cap and inspect laser aperture with optical loupe. Clear cured crust with non-marring brass probe #TL-902.
3. **Solvent Purge**: Run automated 10-minute IPA 99% flush cycle. Ensure static grounding clamp is clamped.
4. **Re-calibration**: Test dispense on coupon plate. Calibrate laser displacement sensor offset to **1.25mm ± 0.05mm**.`;
          recommendations = ["Mark Step 1 Complete", "Log Maintenance Action", "Run Test Purge"];
        } else if (lower.includes("buffer") || lower.includes("starvation") || lower.includes("prevent")) {
          answer = `### ⏱️ Buffer Flow & Line Starvation Mitigation
- **Current Dynamic**: Upstream inflow is **32 packs/hr** vs Downstream consumption of **48 packs/hr**.
- **Net Depletion Rate**: -16 packs/hr.
- **Starvation Horizon**: **28 minutes 12 seconds**.
- **Intervention Options**:
  1. *Dynamic Pacing*: Throttle Line 1 cell welder to 38s takt and engage auxiliary manual dispense cart at Station 4B.
  2. *Buffer Insertion*: Draw 8 pre-inspected buffer packs from Staging Bay Alpha.`;
          recommendations = ["Apply Dynamic Pacing Override", "Draw Pre-Inspected Buffer Packs", "Escalate to Plant Manager"];
        } else {
          answer = `### 🤖 AURA Copilot Analysis (${role.replace('_', ' ').toUpperCase()})
Based on real-time SCADA telemetry for **EV Gigafactory 1**:
- Active disruption flagged at **Line 2: Station 4 (TIM-2 Dispenser)**.
- Severity index is currently **CRITICAL** due to imminent downstream pack marriage starvation in under 30 minutes.
- All live metrics reflect verified PLC sensor streams. Please select a contextual action or ask for specific SOP guidance.`;
          recommendations = ["Explain Root Cause", "Check Buffer Runout", "Show Required SOP"];
        }

        resolve({
          answer,
          recommendations,
          timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
          source: "AURA Manufacturing Industrial RAG v3.4"
        });
      }, 250);
    });
  },

  // Reset entire simulation to initial or nominal state
  resetSimulation(toNominal = false) {
    if (toNominal) {
      currentHierarchy = JSON.parse(JSON.stringify(initialHierarchy));
      currentHierarchy.facility.status = "healthy";
      currentHierarchy.lines.forEach(l => {
        l.status = "healthy";
        l.flowRate = 98.0;
        l.currentTakt = 45.0;
      });
      currentAlerts = currentAlerts.map(a => ({
        ...a,
        status: "resolved",
        severity: "watch"
      }));
    } else {
      currentHierarchy = JSON.parse(JSON.stringify(initialHierarchy));
      currentAlerts = JSON.parse(JSON.stringify(initialAlerts));
      currentTelemetry = JSON.parse(JSON.stringify(initialStationTelemetry));
    }
    return { currentHierarchy, currentAlerts };
  }
};
