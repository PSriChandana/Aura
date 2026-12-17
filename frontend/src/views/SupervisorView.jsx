import React, { useState } from 'react';
import { useAlert } from '../context/AlertContext';
import { useRole, ROLES } from '../context/RoleContext';
import { AlertCard } from '../components/AlertCard';
import { 
  Activity, 
  Clock, 
  AlertTriangle, 
  TrendingDown, 
  Layers, 
  Sliders, 
  Share2, 
  ArrowUpRight, 
  CheckCircle2, 
  Zap, 
  Filter, 
  Gauge, 
  RotateCw,
  RefreshCw,
  Box,
  Flame
} from 'lucide-react';

export const SupervisorView = () => {
  const { 
    metrics, 
    alerts, 
    hierarchy, 
    bufferSecondsRemaining, 
    formattedBufferRemaining, 
    rebalanceShift, 
    openEscalationModal, 
    openCopilotWithPrompt,
    activeAlert
  } = useAlert();

  const { setRole } = useRole();

  const [severityFilter, setSeverityFilter] = useState('all');
  const [isRebalancing, setIsRebalancing] = useState(false);

  const supMetrics = metrics || {
    shiftThroughput: { value: "142 / 160", subtext: "88.7% pacing against shift quota", trend: "down", status: "warning" },
    activeBottleneck: { value: "Station 4", subtext: "TIM Dispenser (Line 2)", trend: "critical", status: "danger" },
    bufferCountdown: { value: "28m 12s", subtext: "5 of 24 units in buffer", trend: "depleting", status: "danger" },
    taktVariance: { value: "+20.4%", subtext: "Current 54.2s (Nominal 45.0s)", trend: "up", status: "warning" },
    inflowRate: "32 packs/hr",
    outflowRate: "48 packs/hr",
    netDeficit: "-16 packs/hr"
  };

  const line2 = hierarchy?.lines?.find(l => l.id === 'line-2') || {
    bufferCapacity: 24,
    bufferCurrent: 5
  };

  const currentBufferUnits = line2.bufferCurrent || 5;
  const bufferCap = line2.bufferCapacity || 24;
  const bufferPercentage = Math.round((currentBufferUnits / bufferCap) * 100);

  const handleApplyRebalance = async () => {
    setIsRebalancing(true);
    await rebalanceShift('line-2', 'dynamic_pacing');
    setIsRebalancing(false);
  };

  const filteredAlerts = alerts.filter(a => {
    if (severityFilter === 'all') return true;
    return a.severity === severityFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. TOP KPI METRIC RIBBON */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Shift Throughput Target vs Actual */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Shift Throughput Target</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-slate-100">
              {supMetrics.shiftThroughput?.value || "142 / 160"}
            </span>
            <span className="text-xs font-mono font-semibold text-amber-400">
              88.7% Pacing
            </span>
          </div>
          {/* Progress bar */}
          <div className="mt-2 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: '88.7%' }}></div>
          </div>
          <p className="mt-1.5 text-xs text-slate-400 font-mono">
            {supMetrics.shiftThroughput?.subtext || "Target: 160 packs by 15:00"}
          </p>
        </div>

        {/* Metric 2: Active Bottleneck Station */}
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-900/60 shadow-sm relative overflow-hidden group hover:border-rose-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Active Bottleneck</span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-rose-400">
              {supMetrics.activeBottleneck?.value || "Station 4"}
            </span>
            <span className="text-xs font-mono font-bold text-rose-400 uppercase">
              Line 2 TIM
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-300 font-mono">
            Nordson Dual-Axis Dispenser
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 font-mono">
            Takt: 68.4s (Nominal 45.0s)
          </p>
        </div>

        {/* Metric 3: Buffer Depletion Countdown */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Buffer Runout Countdown</span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-rose-400 tabular-nums">
              {formattedBufferRemaining}
            </span>
            <span className="text-xs font-mono text-rose-400 font-bold animate-pulse">
              Starvation Risk
            </span>
          </div>
          <div className="mt-2 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-rose-500 rounded-full transition-all duration-500" 
              style={{ width: `${Math.max(5, (bufferSecondsRemaining / 1800) * 100)}%` }}
            ></div>
          </div>
          <p className="mt-1.5 text-xs text-slate-400 font-mono">
            Downstream Marriage starvation imminent
          </p>
        </div>

        {/* Metric 4: Takt Time Variance */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Takt Deviation</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-slate-100">
              {supMetrics.taktVariance?.value || "+20.4%"}
            </span>
            <span className="text-xs font-mono text-amber-400">
              54.2s Avg
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400 font-mono">
            {supMetrics.taktVariance?.subtext || "Current 54.2s (Nominal 45.0s)"}
          </p>
        </div>
      </div>

      {/* 2. BUFFER FLOW & LINE BALANCING TIMELINE */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Buffer Flow Dynamics & Real-Time Line Balancing (Line 2)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Accumulator staging capacity between Station 4 (TIM Dispense) and Downstream Pack Marriage
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleApplyRebalance}
              disabled={isRebalancing}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-semibold shadow-md shadow-cyan-950/60 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRebalancing ? 'animate-spin' : ''}`} />
              {isRebalancing ? 'Simulating Balancing...' : 'Apply Dynamic Pacing Override'}
            </button>

            <button
              onClick={() => openCopilotWithPrompt("How can I balance Line 2 flow to prevent starvation in 28 minutes?")}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono text-xs flex items-center gap-1.5 transition-colors"
            >
              AI Balance Advice
            </button>
          </div>
        </div>

        {/* Dynamic Buffer Visualization */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Inflow Rate (Upstream):</span>
              <span className="font-bold text-amber-400">32 packs / hr</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">Consumption (Marriage):</span>
              <span className="font-bold text-emerald-400">48 packs / hr</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Net Depletion Deficit:</span>
              <span className="font-bold text-rose-400">-16 packs / hr</span>
            </div>
          </div>

          {/* Visual Buffer Slot Meter */}
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="text-slate-300 font-semibold">
                Staging Accumulator Slots: {currentBufferUnits} / {bufferCap} Packs Loaded ({bufferPercentage}%)
              </span>
              <span className="text-rose-400 font-bold">
                {currentBufferUnits <= 6 ? 'CRITICAL DEPLETION LEVEL' : 'BALANCED'}
              </span>
            </div>

            {/* 24 discrete accumulator slots representing physical staging conveyor */}
            <div className="grid grid-cols-12 sm:grid-cols-24 gap-1.5">
              {Array.from({ length: bufferCap }).map((_, i) => {
                const isOccupied = i < currentBufferUnits;
                return (
                  <div
                    key={i}
                    title={`Accumulator Slot ${i + 1}: ${isOccupied ? 'Pack Loaded' : 'Empty'}`}
                    className={`h-7 rounded border flex items-center justify-center text-[9px] font-mono transition-all duration-300 ${
                      isOccupied 
                        ? i < 4 
                          ? 'bg-rose-500/30 border-rose-500 text-rose-300 shadow-sm shadow-rose-950' 
                          : 'bg-cyan-500/20 border-cyan-500/80 text-cyan-300'
                        : 'bg-slate-900 border-slate-800 text-slate-600'
                    }`}
                  >
                    {i + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Flow Balance Timeline Narrative */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">Upstream Cell Welder</span>
              <span className="text-slate-200 font-semibold mt-0.5 block">Takt Throttled: 44s -&gt; 38s</span>
              <p className="text-[11px] text-slate-400 mt-1">Accelerated module output to stage buffer reserve.</p>
            </div>

            <div className="p-2.5 rounded bg-slate-900 border border-rose-900/40">
              <span className="text-[10px] font-mono uppercase text-rose-400 block font-bold">Station 4 TIM Dispenser</span>
              <span className="text-rose-300 font-semibold mt-0.5 block">Bottleneck: 68.4s Takt</span>
              <p className="text-[11px] text-slate-300 mt-1">Solvent flush required to restore 45s nominal takt.</p>
            </div>

            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">Downstream Marriage Cell</span>
              <span className="text-slate-200 font-semibold mt-0.5 block">Starvation Horizon: {formattedBufferRemaining}</span>
              <p className="text-[11px] text-slate-400 mt-1">Will halt cell when accumulator hits 0 packs.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ACTIVE EARLY WARNING ALERT QUEUE */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
              <Filter className="w-4 h-4 text-cyan-400" />
              Active Early Warning Alert Queue ({filteredAlerts.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time failure mode queue with time-to-impact countdowns and tactical dispatch
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono">
            {['all', 'critical', 'warning', 'watch'].map((f) => (
              <button
                key={f}
                onClick={() => setSeverityFilter(f)}
                className={`px-2.5 py-1 rounded text-[11px] uppercase transition-colors ${
                  severityFilter === f
                    ? 'bg-slate-800 text-cyan-300 font-bold border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Alert Cards List */}
        <div className="space-y-3">
          {filteredAlerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}

          {filteredAlerts.length === 0 && (
            <div className="p-8 text-center text-xs font-mono text-slate-500 bg-slate-950/40 rounded-lg border border-slate-800">
              No alerts match the selected severity filter.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
