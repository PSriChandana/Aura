import React from 'react';
import { useApp, ROLES } from '../context/AppContext';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Send,
  Wrench,
  BookOpen,
  DollarSign,
  Cpu,
  Layers,
  FileText,
  UserCheck
} from 'lucide-react';

export const DetailPanel = () => {
  const { selectedAlert, activeRole, openCopilot } = useApp();

  if (!selectedAlert) {
    return (
      <div className="h-full rounded-lg bg-slate-900 border border-slate-800 p-8 flex flex-col items-center justify-center text-center">
        <Activity className="w-10 h-10 text-slate-600 mb-3 animate-pulse" />
        <span className="text-xs font-mono font-semibold text-slate-300">
          No Disruption Selected
        </span>
        <span className="text-[11px] font-mono text-slate-500 mt-1">
          Select an alert from the left feed to inspect telemetry, diagnostic SOPs, and escalation trails.
        </span>
      </div>
    );
  }

  const {
    id,
    code,
    machine,
    station,
    line,
    severity,
    time_to_impact_min,
    root_cause_summary,
    conflict_flags,
    sop_reference,
    sop_recommendation,
    escalation_stage = 1,
    escalation_trail = [],
    metric_name,
    current_value,
    nominal_value,
    upper_limit,
    lower_limit,
    unit,
    telemetry_history = []
  } = selectedAlert;

  const isCritical = severity === 'critical';
  const driftPct = nominal_value > 0 ? (((current_value - nominal_value) / nominal_value) * 100).toFixed(1) : 0;
  const isDriftPositive = parseFloat(driftPct) >= 0;

  // Custom Recharts Dark Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-2.5 rounded bg-slate-950 border border-slate-800 shadow-xl text-xs font-mono">
          <div className="text-slate-400 font-semibold mb-1">Time: {label}</div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Recorded:</span>
            <span className="text-rose-400 font-bold">{data.value} {unit}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Nominal:</span>
            <span className="text-slate-300">{data.nominal} {unit}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Tolerance:</span>
            <span className="text-amber-400 font-medium">[{data.lowerLimit} - {data.upperLimit}]</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // 3-step escalation stages
  const stages = [
    { id: 1, label: 'Tech', fullName: 'Station Technician', role: ROLES.MAINTENANCE_TECH },
    { id: 2, label: 'Supervisor', fullName: 'Shift Supervisor', role: ROLES.SHIFT_SUPERVISOR },
    { id: 3, label: 'Plant Manager', fullName: 'Plant Operations Manager', role: ROLES.PLANT_MANAGER }
  ];

  return (
    <div className="flex flex-col gap-3.5">
      
      {/* 1. Header & Machine Identity Card */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 relative overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold font-mono text-slate-100">
                {station}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300 border border-slate-700">
                {code}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                isCritical 
                  ? 'bg-rose-950/80 text-rose-300 border border-rose-800' 
                  : 'bg-amber-950/80 text-amber-300 border border-amber-800'
              }`}>
                {severity}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1">
              Asset: <span className="text-slate-200">{machine}</span> • {line}
            </div>
          </div>

          {/* Quick AI Assist CTA */}
          <button
            onClick={() => openCopilot(`Explain the root cause and recommended remediation for ${code} on ${station}`)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-950/80 to-indigo-950/80 hover:from-cyan-900/90 hover:to-indigo-900/90 text-cyan-300 text-xs font-mono border border-cyan-800/80 shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Consult AI Copilot</span>
          </button>
        </div>

        {/* Live Drift Metrics Readout Strip */}
        <div className="mt-3.5 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
          <div className="p-2 rounded bg-slate-950/60 border border-slate-800/60">
            <span className="text-[10px] text-slate-500 uppercase block">Active Reading</span>
            <span className={`text-base font-bold ${isCritical ? 'text-rose-400' : 'text-amber-300'}`}>
              {current_value} <span className="text-xs font-normal text-slate-400">{unit}</span>
            </span>
          </div>

          <div className="p-2 rounded bg-slate-950/60 border border-slate-800/60">
            <span className="text-[10px] text-slate-500 uppercase block">Nominal Baseline</span>
            <span className="text-base font-bold text-slate-200">
              {nominal_value} <span className="text-xs font-normal text-slate-400">{unit}</span>
            </span>
          </div>

          <div className="p-2 rounded bg-slate-950/60 border border-slate-800/60">
            <span className="text-[10px] text-slate-500 uppercase block">Tolerance Band</span>
            <span className="text-xs font-semibold text-slate-300 mt-1 block">
              {lower_limit} – {upper_limit} {unit}
            </span>
          </div>

          <div className="p-2 rounded bg-slate-950/60 border border-slate-800/60">
            <span className="text-[10px] text-slate-500 uppercase block">Drift Variance</span>
            <span className={`text-base font-bold ${
              Math.abs(parseFloat(driftPct)) > 10 ? 'text-rose-400' : 'text-amber-300'
            }`}>
              {isDriftPositive ? `+${driftPct}%` : `${driftPct}%`}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Telemetry Drift Graph (Recharts Line Chart) */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              Telemetry Drift vs. Nominal Limits ({metric_name})
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-0.5 bg-rose-500"></span> Sensor Actual
            </span>
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span className="w-2.5 h-0.5 bg-cyan-400 stroke-dasharray"></span> Nominal
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2.5 h-0.5 bg-amber-500"></span> Tolerance Upper
            </span>
          </div>
        </div>

        {/* Chart Container */}
        <div className="h-52 w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={telemetry_history} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis 
                dataKey="time" 
                stroke="#64748b" 
                tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'monospace' }} 
              />
              <YAxis 
                stroke="#64748b" 
                domain={['auto', 'auto']}
                tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'monospace' }} 
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Reference Lines */}
              <ReferenceLine 
                y={upper_limit} 
                stroke="#f59e0b" 
                strokeDasharray="4 4" 
                label={{ value: 'Upper Limit', fill: '#f59e0b', fontSize: 10, position: 'top', fontFamily: 'monospace' }} 
              />
              <ReferenceLine 
                y={nominal_value} 
                stroke="#06b6d4" 
                strokeDasharray="2 2" 
                label={{ value: 'Nominal', fill: '#06b6d4', fontSize: 10, position: 'bottom', fontFamily: 'monospace' }} 
              />
              <ReferenceLine 
                y={lower_limit} 
                stroke="#f59e0b" 
                strokeDasharray="4 4" 
              />

              {/* Main Line */}
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={isCritical ? '#f43f5e' : '#f59e0b'} 
                strokeWidth={2.5} 
                dot={{ r: 3, fill: isCritical ? '#f43f5e' : '#f59e0b', strokeWidth: 1, stroke: '#020617' }}
                activeDot={{ r: 5, fill: '#38bdf8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. AI Recommended Action & SOP Box (RAG Retrieved) */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              AI Recommended Action & SOP (RAG Grounded)
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-indigo-900">
            <BookOpen className="w-3 h-3 text-indigo-400" />
            <span>Ref: {sop_reference}</span>
          </div>
        </div>

        {/* Primary Action Guidance */}
        <div className="mt-3 p-3 rounded-lg bg-slate-950/70 border border-slate-800/80">
          <p className="text-xs text-slate-200 font-mono leading-relaxed">
            {sop_recommendation}
          </p>
        </div>

        {/* Conflict / Trade-off Analysis Card */}
        {conflict_flags && conflict_flags.length > 0 && (
          <div className="mt-3 p-3 rounded-lg bg-amber-950/20 border border-amber-900/40">
            <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-300 mb-1.5">
              <DollarSign className="w-3.5 h-3.5 text-amber-400" />
              <span>Multi-Agent Trade-Off Matrix:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-slate-300">
              <div className="p-2 rounded bg-slate-900/90 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Option A: Immediate Purge Stop</span>
                <span className="text-rose-400 font-bold">$21,300 Planned Stoppage Cost</span>
                <span className="text-slate-400 block text-[10px] mt-0.5">Line 2 buffer absorbs 15 min; zero pack scrap.</span>
              </div>
              <div className="p-2 rounded bg-slate-900/90 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Option B: Run-to-Failure</span>
                <span className="text-rose-500 font-bold">$42,500 Direct Scrap Risk</span>
                <span className="text-slate-400 block text-[10px] mt-0.5">High probability of paste void in cell marriage.</span>
              </div>
            </div>
            <div className="mt-2 text-[11px] font-mono text-emerald-400 font-medium">
              ➔ Autonomous Recommendation: Execute immediate 10-minute nozzle purge within current 28-min buffer window.
            </div>
          </div>
        )}

        {/* SOP Physical Execution Checklist */}
        <div className="mt-3 pt-3 border-t border-slate-800">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Technician Physical SOP Checklist:
          </span>
          <div className="space-y-1.5 text-xs font-mono text-slate-300">
            <div className="flex items-start gap-2 p-1.5 rounded bg-slate-950/40">
              <span className="text-cyan-400 font-bold">1.</span>
              <span>Halt pneumatic material feed & engage dual mechanical lockout pins on Axis A/B.</span>
            </div>
            <div className="flex items-start gap-2 p-1.5 rounded bg-slate-950/40">
              <span className="text-cyan-400 font-bold">2.</span>
              <span>Inspect ceramic nozzle orifice (0.8mm) for particulate accretion with 10x borescope.</span>
            </div>
            <div className="flex items-start gap-2 p-1.5 rounded bg-slate-950/40">
              <span className="text-cyan-400 font-bold">3.</span>
              <span>Execute 10-minute isopropyl alcohol solvent purge at 3.2 bar backpressure cycle.</span>
            </div>
            <div className="flex items-start gap-2 p-1.5 rounded bg-slate-950/40">
              <span className="text-cyan-400 font-bold">4.</span>
              <span>Run test bead dispense across calibration scale; confirm flow rate 13.8 – 14.2 mL/s.</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Escalation Trail Tracker (Compact 3-Step Progress Bar) */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              Multi-Tier Escalation Trail
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Stage {escalation_stage} of 3
          </span>
        </div>

        {/* 3-Step Progress Visual Bar */}
        <div className="grid grid-cols-3 gap-2 relative mb-4">
          {stages.map((stage) => {
            const isCompleted = escalation_stage > stage.id;
            const isCurrent = escalation_stage === stage.id;
            const isPending = escalation_stage < stage.id;

            return (
              <div
                key={stage.id}
                className={`p-2.5 rounded-lg border text-center font-mono transition-all ${
                  isCompleted
                    ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-300'
                    : isCurrent
                    ? 'bg-purple-950/60 border-purple-500 shadow-md shadow-purple-950/50 text-purple-200 ring-1 ring-purple-500'
                    : 'bg-slate-950/50 border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping"></span>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-700"></span>
                  )}
                  <span className="text-[10px] uppercase font-bold">
                    Tier {stage.id}
                  </span>
                </div>
                <div className="text-xs font-bold truncate">{stage.label}</div>
              </div>
            );
          })}
        </div>

        {/* Escalation Audit History Logs */}
        <div className="space-y-2 pt-2 border-t border-slate-800/80">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block mb-1">
            Dispatch Audit Log:
          </span>
          {escalation_trail.length === 0 ? (
            <div className="text-xs font-mono text-slate-500 italic p-2 bg-slate-950/40 rounded">
              Alert is currently being monitored at Station Technician Tier 1.
            </div>
          ) : (
            escalation_trail.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded bg-slate-950/60 border border-slate-800 text-xs font-mono space-y-1"
              >
                <div className="flex items-center justify-between text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-bold text-slate-200">{item.name || item.role}</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-slate-800 rounded text-slate-400">
                      {item.role}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">{item.timestamp}</span>
                </div>
                <p className="text-slate-300 text-[11px] pl-5">{item.note}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
