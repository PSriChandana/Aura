import React, { useState } from 'react';
import { useAlert } from '../context/AlertContext';
import { useRole } from '../context/RoleContext';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ReferenceLine, 
  Legend 
} from 'recharts';
import { 
  Wrench, 
  CheckSquare, 
  Square, 
  AlertTriangle, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles, 
  BookOpen, 
  FileText, 
  Gauge, 
  Sliders, 
  RotateCcw,
  Zap,
  Clock,
  Layers
} from 'lucide-react';

export const TechnicianView = () => {
  const { 
    metrics, 
    activeAlert, 
    telemetry, 
    toggleSopStep, 
    acknowledgeAlert, 
    resolveAlert, 
    setMaintenanceModalOpen, 
    openCopilotWithPrompt,
    alerts,
    setActiveAlertId
  } = useAlert();

  const [selectedMetric, setSelectedMetric] = useState('flowRate'); // 'flowRate' | 'backpressure' | 'temperature'
  const [timeRange, setTimeRange] = useState('15m');

  const alert = activeAlert || alerts[0];
  const sop = alert?.sop;

  const techMetrics = metrics || {
    stationHealth: { value: "64%", subtext: "Degrading (-18% / 2h)", trend: "down", status: "danger" },
    activeErrorCode: { value: "ERR-DISP-402", subtext: "Volumetric Flow Rate Drift", trend: "active", status: "danger" },
    sensorDrift: { value: "+14.2%", subtext: "Current: 18.4 mL/s (Nom 14.0)", trend: "up", status: "danger" },
    nozzleBackpressure: { value: "142 PSI", subtext: "Max allowable: 130 PSI", trend: "up", status: "danger" }
  };

  const isResolved = alert?.status === 'resolved';

  // Metric chart configurations
  const metricConfigs = {
    flowRate: {
      name: "Dispenser Flow Rate (mL/s)",
      dataKey: "flowRate",
      stroke: "#f43f5e",
      unit: "mL/s",
      nominal: 14.0,
      upperLimit: 16.0,
      lowerLimit: 12.0,
      domain: [10, 20]
    },
    backpressure: {
      name: "Nozzle Backpressure (PSI)",
      dataKey: "backpressure",
      stroke: "#f59e0b",
      unit: "PSI",
      nominal: 115,
      upperLimit: 130,
      lowerLimit: 100,
      domain: [90, 160]
    },
    temperature: {
      name: "Compound Temperature (°C)",
      dataKey: "temperature",
      stroke: "#06b6d4",
      unit: "°C",
      nominal: 23.0,
      upperLimit: 26.0,
      lowerLimit: 20.0,
      domain: [16, 28]
    }
  };

  const activeMetricConfig = metricConfigs[selectedMetric];

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs font-mono">
          <div className="text-slate-400 font-semibold mb-1">Time: {label}</div>
          <div className="text-slate-200">
            Actual: <span className="text-rose-400 font-bold">{dataPoint[activeMetricConfig.dataKey]} {activeMetricConfig.unit}</span>
          </div>
          <div className="text-slate-400">
            Nominal: <span className="text-cyan-400">{activeMetricConfig.nominal} {activeMetricConfig.unit}</span>
          </div>
          <div className="text-slate-500 text-[10px] mt-1">
            Upper Limit: {activeMetricConfig.upperLimit} {activeMetricConfig.unit}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">

      {/* Station Selector Pill Bar if multiple alerts */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono font-bold uppercase text-slate-200">
            Active Station Diagnostic:
          </span>
          <span className="text-xs font-mono text-cyan-400 font-semibold">
            {alert?.stationName || "Station 4 - Thermal Paste Dispenser"}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-xs font-mono text-slate-400">
            Asset: {alert?.assetName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-slate-500">Switch Alert:</span>
          {alerts.map(a => (
            <button
              key={a.id}
              onClick={() => setActiveAlertId(a.id)}
              className={`px-2 py-0.5 rounded text-[11px] uppercase transition-colors ${
                alert?.id === a.id
                  ? 'bg-slate-800 text-cyan-300 font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {a.id.split('-').pop()}
            </button>
          ))}
        </div>
      </div>
      
      {/* 1. TOP KPI METRIC RIBBON */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Station Health Index */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Station Health Index</span>
            <div className={`p-1.5 rounded-lg ${isResolved ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-2xl font-bold font-mono tracking-tight ${isResolved ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isResolved ? '98.5%' : techMetrics.stationHealth?.value || "64%"}
            </span>
            <span className={`text-xs font-mono font-semibold ${isResolved ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isResolved ? 'Optimal' : 'Degrading'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            {isResolved ? 'Nominal operation restored' : techMetrics.stationHealth?.subtext || "MTBS: 3.2 hrs (down from 14.5h)"}
          </p>
        </div>

        {/* Metric 2: Active Error Code */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Active Error Code</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-bold font-mono tracking-tight text-slate-100">
              {isResolved ? 'NONE (CLEARED)' : alert?.code || "ERR-DISP-402"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            {isResolved ? 'All interlocks cleared' : "Volumetric Flow Rate Drift"}
          </p>
        </div>

        {/* Metric 3: Sensor Drift % */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Sensor Drift %</span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-2xl font-bold font-mono tracking-tight ${isResolved ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isResolved ? '+0.4%' : `+${alert?.driftPercent || 14.2}%`}
            </span>
            <span className="text-xs font-mono text-slate-400">
              vs Baseline
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            Current: {isResolved ? '14.05' : alert?.currentValue || '18.4'} {alert?.unit} (Nom {alert?.nominalValue || '14.0'})
          </p>
        </div>

        {/* Metric 4: Nozzle Backpressure */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Nozzle Backpressure</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-2xl font-bold font-mono tracking-tight ${isResolved ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isResolved ? '116 PSI' : techMetrics.nozzleBackpressure?.value || "142 PSI"}
            </span>
            <span className="text-xs font-mono text-slate-400">
              Max: 130 PSI
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            PT-401 In-line Transducer
          </p>
        </div>
      </div>

      {/* 2. LIVE SENSOR DRIFT CHART */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Live SCADA Sensor Drift Telemetry (Station 4)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              High-frequency sensor acquisition with upper and lower statistical tolerance limits
            </p>
          </div>

          {/* Metric Selector Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setSelectedMetric('flowRate')}
              className={`px-2.5 py-1 rounded transition-colors ${
                selectedMetric === 'flowRate' 
                  ? 'bg-rose-950 text-rose-300 font-bold border border-rose-800' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Flow Rate (mL/s)
            </button>
            <button
              onClick={() => setSelectedMetric('backpressure')}
              className={`px-2.5 py-1 rounded transition-colors ${
                selectedMetric === 'backpressure' 
                  ? 'bg-amber-950 text-amber-300 font-bold border border-amber-800' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Backpressure (PSI)
            </button>
            <button
              onClick={() => setSelectedMetric('temperature')}
              className={`px-2.5 py-1 rounded transition-colors ${
                selectedMetric === 'temperature' 
                  ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Temperature (°C)
            </button>
          </div>
        </div>

        {/* Recharts Line Chart */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={telemetry} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis 
                dataKey="time" 
                stroke="#64748b" 
                fontSize={11} 
                tickLine={false} 
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={11} 
                domain={activeMetricConfig.domain} 
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
              />

              {/* Upper Tolerance Threshold */}
              <ReferenceLine 
                y={activeMetricConfig.upperLimit} 
                stroke="#f43f5e" 
                strokeDasharray="4 4" 
                label={{ value: `Upper Tol (${activeMetricConfig.upperLimit})`, fill: '#f43f5e', fontSize: 10, position: 'right' }} 
              />

              {/* Nominal Baseline */}
              <ReferenceLine 
                y={activeMetricConfig.nominal} 
                stroke="#06b6d4" 
                label={{ value: `Nominal (${activeMetricConfig.nominal})`, fill: '#06b6d4', fontSize: 10, position: 'insideBottomRight' }} 
              />

              {/* Lower Tolerance */}
              <ReferenceLine 
                y={activeMetricConfig.lowerLimit} 
                stroke="#f43f5e" 
                strokeDasharray="4 4" 
                label={{ value: `Lower Tol (${activeMetricConfig.lowerLimit})`, fill: '#f43f5e', fontSize: 10, position: 'right' }} 
              />

              {/* Measured Live Sensor Value */}
              <Line 
                type="monotone" 
                dataKey={activeMetricConfig.dataKey} 
                name={activeMetricConfig.name}
                stroke={activeMetricConfig.stroke} 
                strokeWidth={2.5}
                dot={{ r: 3, fill: activeMetricConfig.stroke }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>Sampling Rate: 10 Hz (Aggregated 5m intervals)</span>
          <span className="text-rose-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            Breached Statistical Tolerance at 13:10 UTC
          </span>
        </div>
      </div>

      {/* 3. DIAGNOSTIC SOP CARD (AI/RAG ASSISTED) & REMEDIATION CONTROLS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Step-by-Step SOP Card */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold">
                  SOP ASSIST
                </span>
                <h3 className="text-sm font-bold text-slate-100 font-mono">
                  {sop?.title || "Standard Operating Procedure"}
                </h3>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {sop?.revision || "Rev 4.2"} • Est Duration: {sop?.estimatedDuration || "12-15m"}
              </p>
            </div>

            <button
              onClick={() => openCopilotWithPrompt(`Walk me through safety precautions and step execution for ${sop?.title}`)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 text-xs font-mono transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask SOP Copilot
            </button>
          </div>

          {/* Interactive Checkbox Steps */}
          <div className="space-y-3">
            {sop?.steps.map((st) => (
              <div 
                key={st.step}
                onClick={() => alert && toggleSopStep(alert.id, st.step)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  st.completed 
                    ? 'bg-emerald-950/20 border-emerald-800/80 text-slate-200' 
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    {st.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500" />
                    )}
                  </div>

                  <div className="flex-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-cyan-400">
                        STEP 0{st.step}
                      </span>
                      <span className={`font-medium ${st.completed ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                        {st.text}
                      </span>
                    </div>

                    {st.warning && (
                      <div className="mt-1.5 text-[11px] text-amber-300/90 font-mono bg-amber-950/30 p-1.5 rounded border border-amber-900/40 flex items-start gap-1.5">
                        <AlertTriangle className="w-3 h-3 text-amber-400 flex-shrink-0 mt-0.5" />
                        <span>{st.warning}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Required PPE Checklist & RAG Citation */}
          <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block mb-1.5">
                Mandatory PPE Checklist
              </span>
              <ul className="space-y-1 text-slate-300">
                {sop?.ppe.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3 rounded bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block mb-1.5">
                RAG Knowledge Reference
              </span>
              <div className="flex items-start gap-1.5 text-[11px] text-slate-300">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>{sop?.ragReference}</span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono mt-2">
                Ingested from Gigafactory Engineering Docs (Rev 2026.2)
              </p>
            </div>
          </div>
        </div>

        {/* Remediation Action Controls */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-200 font-mono font-semibold text-xs uppercase tracking-wider mb-3">
              <Wrench className="w-4 h-4 text-emerald-400" />
              Technician Action Controls
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-normal">
              Execute machine-level state transitions and synchronize work orders with SAP PM / CMMS.
            </p>

            <div className="space-y-3">
              {/* Action 1: Acknowledge Alert */}
              <button
                onClick={() => alert && acknowledgeAlert(alert.id)}
                disabled={isResolved || alert?.status === 'acknowledged'}
                className="w-full p-3 rounded-lg bg-slate-800 hover:bg-slate-700/80 disabled:opacity-40 text-slate-200 border border-slate-700 text-xs font-mono font-semibold flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <div className="text-left">
                    <div>Acknowledge Alert</div>
                    <span className="text-[10px] text-slate-400 font-normal">Confirms operator on site</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500">
                  {alert?.status === 'acknowledged' ? 'Acknowledged' : 'Ack'}
                </span>
              </button>

              {/* Action 2: Log Maintenance Action */}
              <button
                onClick={() => setMaintenanceModalOpen(true)}
                className="w-full p-3 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-mono text-xs font-semibold shadow-md shadow-emerald-950/60 flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-emerald-200" />
                  <div className="text-left">
                    <div>Log Maintenance Action</div>
                    <span className="text-[10px] text-emerald-200 font-normal">Record parts, torque & sign-off</span>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold text-white bg-emerald-700/60 px-1.5 py-0.5 rounded">
                  CMMS
                </span>
              </button>

              {/* Action 3: Mark Resolved Quick Action */}
              <button
                onClick={() => alert && resolveAlert(alert.id, "Nozzle purge verified by operator. Baseline nominal.")}
                disabled={isResolved}
                className="w-full p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-emerald-300 border border-emerald-900/60 text-xs font-mono flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                {isResolved ? 'Station 4 Baseline Restored' : 'Quick Resolve & Reset Drift'}
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500 flex items-center justify-between">
            <span>Interlock: LOTO Enforced</span>
            <span className="text-emerald-400">Pneumatic Status: Offline</span>
          </div>
        </div>

      </div>

    </div>
  );
};
