import React, { useState } from 'react';
import { useAlert } from '../context/AlertContext';
import { useRole, ROLES } from '../context/RoleContext';
import { 
  Building2, 
  TrendingDown, 
  TrendingUp, 
  AlertOctagon, 
  DollarSign, 
  Gauge, 
  Truck, 
  Layers, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  FileText, 
  Download, 
  ShieldAlert,
  ChevronRight,
  ExternalLink,
  Zap,
  Activity
} from 'lucide-react';

export const PlantManagerView = () => {
  const { 
    hierarchy, 
    metrics, 
    activeAlert, 
    setResequenceModalOpen, 
    acknowledgeAlert, 
    openCopilotWithPrompt, 
    showNotification,
    setActiveAlertId
  } = useAlert();

  const { setRole } = useRole();

  const [selectedLineId, setSelectedLineId] = useState('line-2');

  const pmMetrics = metrics || {
    unitsAtRisk: { value: "18 Units", subtext: "+4 in last 60m", trend: "up", status: "danger" },
    scrapCostExposure: { value: "$42,500", subtext: "Max liability: $68,000", trend: "up", status: "danger" },
    plantOEE: { value: "82.4%", subtext: "Target: 85.5% (-3.1%)", trend: "down", status: "warning" },
    deliveryTargetFulfillment: { value: "91.2%", subtext: "SLA risk: Slot 4B delayed", trend: "down", status: "warning" },
    stoppageBurnRate: "$1,420 / min"
  };

  const lines = hierarchy?.lines || [];
  const selectedLine = lines.find(l => l.id === selectedLineId) || lines[1];

  const handleExportReport = () => {
    showNotification("Shift Executive Brief (PDF) generated and queued for Plant Leadership distribution.", "info");
  };

  return (
    <div className="space-y-6">
      
      {/* 1. TOP KPI METRIC RIBBON */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Units at Risk */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Units at Risk</span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-slate-100">
              {pmMetrics.unitsAtRisk?.value || "18 Units"}
            </span>
            <span className="text-xs font-mono font-semibold text-rose-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" />
              Critical
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            {pmMetrics.unitsAtRisk?.subtext || "+4 in last 60m • Shift 2"}
          </p>
        </div>

        {/* Metric 2: Scrap Cost Exposure */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Scrap Cost Exposure</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-slate-100">
              {pmMetrics.scrapCostExposure?.value || "$42,500"}
            </span>
            <span className="text-xs font-mono text-amber-400 font-semibold">
              Burn: $1,420/min
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            {pmMetrics.scrapCostExposure?.subtext || "Compounding without resequence"}
          </p>
        </div>

        {/* Metric 3: Plant OEE */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Plant OEE</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-slate-100">
              {pmMetrics.plantOEE?.value || "82.4%"}
            </span>
            <span className="text-xs font-mono text-rose-400 flex items-center">
              <TrendingDown className="w-3 h-3 mr-0.5" />
              -3.1% vs Target
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            Target: 85.5% (Line 2 Drag: -4.8%)
          </p>
        </div>

        {/* Metric 4: Delivery Target Fulfillment */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Delivery Target (SLA)</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-slate-100">
              {pmMetrics.deliveryTargetFulfillment?.value || "91.2%"}
            </span>
            <span className="text-xs font-mono text-amber-400">
              Risk: Slot 4B
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            {pmMetrics.deliveryTargetFulfillment?.subtext || "48 battery packs at risk"}
          </p>
        </div>
      </div>

      {/* 2. EXECUTIVE AI SHIFT SUMMARY & STRATEGIC ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Executive AI Shift Summary Card */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-indigo-900/50 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded bg-cyan-500/20 text-cyan-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
                Executive AI Shift Summary Brief
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
              SCADA Real-Time Grounded
            </span>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
            {/* Bullet 1: Financial & Bottleneck */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
              <span className="w-2 h-2 rounded-full bg-rose-500 mt-2 flex-shrink-0 animate-ping"></span>
              <div>
                <span className="font-semibold text-rose-300 font-mono text-xs uppercase block">
                  Root Cause & Line 2 Bottleneck
                </span>
                <p className="text-xs text-slate-300 mt-0.5">
                  Thermal Paste Dispenser at <strong>Station 4 (Cell 4B)</strong> is experiencing volumetric drift (+14.2%) due to material viscosity surges and tip clogging, reducing Line 2 throughput to <strong>64.5%</strong>.
                </p>
              </div>
            </div>

            {/* Bullet 2: Scrap & Financial Risk */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
              <span className="w-2 h-2 rounded-full bg-amber-500 mt-2 flex-shrink-0"></span>
              <div>
                <span className="font-semibold text-amber-300 font-mono text-xs uppercase block">
                  Compounding Financial Liability
                </span>
                <p className="text-xs text-slate-300 mt-0.5">
                  Current scrap exposure stands at <strong>$42,500</strong>. Continued starvation of downstream Pack Marriage will incur line idling penalties at <strong>$1,420 per minute</strong>.
                </p>
              </div>
            </div>

            {/* Bullet 3: Scheduled Order & SLA */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
              <span className="w-2 h-2 rounded-full bg-indigo-400 mt-2 flex-shrink-0"></span>
              <div>
                <span className="font-semibold text-indigo-300 font-mono text-xs uppercase block">
                  OEM Delivery SLA Impact & Recommendation
                </span>
                <p className="text-xs text-slate-300 mt-0.5">
                  Shipment Slot 4B (48 packs) faces an estimated <strong>2.2-hour dispatch delay</strong>. Authorizing <strong>Batch Resequencing Plan SEQ-RUN-204</strong> swaps to standard-range packs, mitigating $28k in scrap while technicians perform a 12-minute orifice flush.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400">
            <span>Model: AURA-PlantExec-3.4</span>
            <button
              onClick={() => openCopilotWithPrompt("Provide full executive financial risk breakdown for Line 2 disruption")}
              className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              Ask Copilot for Deep Breakdown <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Strategic Decision & Action Controls */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-200 font-mono font-semibold text-xs uppercase tracking-wider mb-3">
              <Layers className="w-4 h-4 text-indigo-400" />
              Strategic Executive Actions
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-normal">
              High-level operational overrides authorized for the Plant Manager role.
            </p>

            <div className="space-y-3">
              {/* Action 1: Approve Batch Resequencing */}
              <button
                onClick={() => setResequenceModalOpen(true)}
                className="w-full p-3 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-mono text-xs font-semibold shadow-md shadow-indigo-950/60 flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-indigo-200" />
                  <div className="text-left">
                    <div>Approve Batch Resequencing</div>
                    <span className="text-[10px] text-indigo-200 font-normal">Plan SEQ-RUN-204 (Saves $28k)</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Action 2: Acknowledge Operations Risk */}
              <button
                onClick={() => acknowledgeAlert(activeAlert?.id || 'ALT-2026-0402')}
                className="w-full p-3 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700 text-xs font-mono font-semibold flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <div className="text-left">
                    <div>Acknowledge Operations Risk</div>
                    <span className="text-[10px] text-slate-400 font-normal">Logs Plant Manager sign-off</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500">Sign-off</span>
              </button>

              {/* Action 3: Export Brief */}
              <button
                onClick={handleExportReport}
                className="w-full p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                Export Shift Exec Brief (.PDF / .CSV)
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500 flex items-center justify-between">
            <span>Audit: Continuous</span>
            <span className="text-emerald-400">Authorized Access</span>
          </div>
        </div>
      </div>

      {/* 3. MACRO PLANT HIERARCHY FLOW MAP */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Macro Plant Manufacturing Hierarchy & Flow Map
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time line health, flow rate balance, and inter-line buffer telemetry
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Healthy (Flow &gt;95%)
            </span>
            <span className="flex items-center gap-1 text-amber-400 ml-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Warning (Flow 80-95%)
            </span>
            <span className="flex items-center gap-1 text-rose-400 ml-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span> Critical (&lt;80%)
            </span>
          </div>
        </div>

        {/* Lines Multi-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {lines.map((line) => {
            const isLineCritical = line.status === 'critical';
            const isLineWarning = line.status === 'warning';
            const isSelected = selectedLineId === line.id;

            return (
              <div
                key={line.id}
                onClick={() => setSelectedLineId(line.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 relative overflow-hidden ${
                  isLineCritical 
                    ? 'bg-rose-950/20 border-rose-800/80 hover:border-rose-600'
                    : isLineWarning 
                    ? 'bg-amber-950/20 border-amber-800/80 hover:border-amber-600'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                } ${isSelected ? 'ring-2 ring-cyan-500/50 shadow-lg' : ''}`}
              >
                {/* Status indicator bar */}
                <div className={`absolute top-0 left-0 right-0 h-1 ${
                  isLineCritical ? 'bg-rose-500' : isLineWarning ? 'bg-amber-500' : 'bg-emerald-500'
                }`}></div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      {line.code}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-100 mt-0.5">
                      {line.name}
                    </h4>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${
                    isLineCritical ? 'bg-rose-950 text-rose-300 border-rose-800' :
                    isLineWarning ? 'bg-amber-950 text-amber-300 border-amber-800' :
                    'bg-emerald-950 text-emerald-300 border-emerald-800'
                  }`}>
                    {line.status}
                  </span>
                </div>

                {/* Line Metrics */}
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Flow Rate</span>
                    <span className={`text-base font-bold font-mono ${
                      isLineCritical ? 'text-rose-400' : isLineWarning ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {line.flowRate}%
                    </span>
                  </div>

                  <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Current Takt</span>
                    <span className="text-base font-bold font-mono text-slate-200">
                      {line.currentTakt}s <span className="text-[10px] text-slate-500 font-normal">/ {line.targetTakt}s</span>
                    </span>
                  </div>
                </div>

                {/* Bottleneck Callout */}
                {line.bottleneckStation && (
                  <div className="mt-3 p-2 rounded bg-rose-950/40 border border-rose-900/60 text-xs text-rose-300 flex items-center justify-between font-mono">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                      Station 4 Bottleneck
                    </span>
                    <span className="text-[10px] text-rose-400 font-bold">TIM-2 Drift</span>
                  </div>
                )}

                {/* Buffer info if line 2 */}
                {line.bufferCurrent !== undefined && (
                  <div className="mt-2 text-[11px] font-mono text-slate-400 flex justify-between">
                    <span>Buffer Fill: {line.bufferCurrent} / {line.bufferCapacity}</span>
                    <span className="text-rose-400 font-bold">~28m runout</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Line Stations Expansion Pipeline */}
        {selectedLine && (
          <div className="mt-5 p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-mono text-slate-300 font-semibold uppercase tracking-wider">
                {selectedLine.name} • Station Pipeline Flow
              </span>
              <span className="font-mono text-slate-500 text-[11px]">
                Click station to inspect technician telemetry
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {selectedLine.stations.map((st, sIdx) => {
                const isStationCritical = st.status === 'critical';
                const isStationWarning = st.status === 'warning';

                return (
                  <div
                    key={st.id}
                    onClick={() => {
                      if (st.id === 'station-04') {
                        setActiveAlertId('ALT-2026-0402');
                        setRole(ROLES.MAINTENANCE_TECH);
                      }
                    }}
                    className={`p-3 rounded-lg border text-xs transition-all ${
                      isStationCritical 
                        ? 'bg-rose-950/30 border-rose-700 shadow-rose-950/50 shadow cursor-pointer hover:bg-rose-900/30' 
                        : isStationWarning
                        ? 'bg-amber-950/20 border-amber-800/80'
                        : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-mono text-slate-400">0{sIdx + 1}</span>
                      <span className={`w-2 h-2 rounded-full ${
                        isStationCritical ? 'bg-rose-500 animate-pulse' :
                        isStationWarning ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}></span>
                    </div>

                    <div className="font-semibold text-slate-200 mt-1 line-clamp-1" title={st.name}>
                      {st.name}
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Takt: {st.takt}s</span>
                      {isStationCritical ? (
                        <span className="text-rose-400 font-bold flex items-center gap-0.5">
                          Inspect SOP <ChevronRight className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-emerald-400">Nominal</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
