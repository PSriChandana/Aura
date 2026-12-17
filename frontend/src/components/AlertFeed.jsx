import React, { useState } from 'react';
import { useApp, ROLES } from '../context/AppContext';
import {
  AlertTriangle,
  AlertOctagon,
  Clock,
  ShieldAlert,
  ArrowUpRight,
  CheckCircle2,
  Check,
  Send,
  Zap,
  Activity,
  Layers,
  Sparkles,
  ChevronRight,
  Wrench,
  RotateCcw,
  Sliders,
  DollarSign
} from 'lucide-react';

export const AlertFeed = () => {
  const {
    activeRole,
    alerts,
    selectedAlertId,
    setSelectedAlertId,
    acknowledgeAlert,
    resolveAlert,
    overrideAlert,
    escalateAlert,
    openCopilot
  } = useApp();

  // Filter state (All, Critical, Warning, Resolved)
  const [filter, setFilter] = useState('all');

  // Modal dialog states
  const [resolveModalAlert, setResolveModalAlert] = useState(null);
  const [resolveNotes, setResolveNotes] = useState('');

  const [overrideModalAlert, setOverrideModalAlert] = useState(null);
  const [overrideReason, setOverrideReason] = useState('');

  const [escalateModalAlert, setEscalateModalAlert] = useState(null);
  const [escalateNotes, setEscalateNotes] = useState('');

  const [resequenceModalAlert, setResequenceModalAlert] = useState(null);

  // Filter alerts
  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'critical') return alert.severity === 'critical';
    if (filter === 'warning') return alert.severity === 'warning';
    if (filter === 'active') return alert.status === 'active' || alert.status === 'escalated';
    if (filter === 'resolved') return alert.status === 'resolved' || alert.status === 'self_resolved';
    return true;
  });

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase bg-rose-950/80 text-rose-300 border border-rose-800/80">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            Critical Disruption
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-semibold uppercase bg-amber-950/80 text-amber-300 border border-amber-800/80">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Degradation Warning
          </span>
        );
      case 'watch':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-medium uppercase bg-cyan-950/70 text-cyan-300 border border-cyan-800/70">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            Telemetry Watch
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-medium uppercase bg-slate-800 text-slate-300 border border-slate-700">
            Nominal
          </span>
        );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'escalated':
        return (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-purple-950/70 text-purple-300 border border-purple-800/80">
            Escalated
          </span>
        );
      case 'acknowledged':
        return (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-blue-950/70 text-blue-300 border border-blue-800/80">
            Acknowledged
          </span>
        );
      case 'overridden':
        return (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-950/70 text-amber-300 border border-amber-800/80">
            Overridden
          </span>
        );
      case 'resolved':
      case 'self_resolved':
        return (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-950/70 text-emerald-300 border border-emerald-800/80">
            Resolved
          </span>
        );
      default:
        return null;
    }
  };

  const handleOpenResolve = (e, alert) => {
    e.stopPropagation();
    setResolveModalAlert(alert);
    setResolveNotes(
      alert.code === 'ERR-DISP-402'
        ? 'Completed 10-minute nozzle solvent flush. Nozzle orifice checked, flow rate restored to 14.1 mL/s.'
        : alert.code === 'SAF-HV-901'
        ? 'Discharge relay manual shunt triggered. Busbar voltage verified at 0.0V with calibrated probe.'
        : 'Maintenance procedure completed according to SOP. Telemetry returned to nominal operating window.'
    );
  };

  const handleConfirmResolve = () => {
    if (!resolveModalAlert) return;
    resolveAlert(resolveModalAlert.id, resolveNotes);
    setResolveModalAlert(null);
  };

  const handleOpenOverride = (e, alert) => {
    e.stopPropagation();
    setOverrideModalAlert(alert);
    setOverrideReason('Shift target prioritization: Buffer rebalancing allows delaying maintenance until end of shift.');
  };

  const handleConfirmOverride = () => {
    if (!overrideModalAlert) return;
    overrideAlert(overrideModalAlert.id, overrideReason);
    setOverrideModalAlert(null);
  };

  const handleOpenEscalate = (e, alert) => {
    e.stopPropagation();
    setEscalateModalAlert(alert);
    setEscalateNotes(
      activeRole === ROLES.MAINTENANCE_TECH
        ? 'Nozzle tip crusting recurring within 12 minutes. Requesting supervisor to inspect paste lot viscosity.'
        : 'Line 2 starvation imminent in <28 minutes. Requesting plant manager authorization for batch resequence.'
    );
  };

  const handleConfirmEscalate = () => {
    if (!escalateModalAlert) return;
    const targetTier = activeRole === ROLES.MAINTENANCE_TECH ? 'supervisor' : 'plant_manager';
    escalateAlert(escalateModalAlert.id, escalateNotes, targetTier);
    setEscalateModalAlert(null);
  };

  const handleOpenResequence = (e, alert) => {
    e.stopPropagation();
    setResequenceModalAlert(alert);
  };

  const handleConfirmResequence = () => {
    if (!resequenceModalAlert) return;
    escalateAlert(resequenceModalAlert.id, 'Plant Manager authorized Batch Resequencing: Pack marriage rerouted to Parallel Line 2B.', 'plant_manager');
    setResequenceModalAlert(null);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Feed Filter Strip & Summary */}
      <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-5 h-5 rounded bg-rose-500/20 text-rose-400">
            <AlertOctagon className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-200">
            Disruption Feed
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
            {filteredAlerts.length} Alerts
          </span>
        </div>

        {/* Quick Filter Tabs */}
        <div className="flex items-center gap-1 text-[11px] font-mono">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-1 rounded transition-colors ${
              filter === 'all'
                ? 'bg-slate-800 text-slate-100 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('critical')}
            className={`px-2 py-1 rounded transition-colors ${
              filter === 'critical'
                ? 'bg-rose-950/80 text-rose-300 font-semibold border border-rose-800/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Critical
          </button>
          <button
            onClick={() => setFilter('warning')}
            className={`px-2 py-1 rounded transition-colors ${
              filter === 'warning'
                ? 'bg-amber-950/80 text-amber-300 font-semibold border border-amber-800/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Warning
          </button>
          <button
            onClick={() => setFilter('resolved')}
            className={`px-2 py-1 rounded transition-colors ${
              filter === 'resolved'
                ? 'bg-emerald-950/80 text-emerald-300 font-semibold border border-emerald-800/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Resolved
          </button>
        </div>
      </div>

      {/* Alert Cards List */}
      <div className="flex flex-col gap-3">
        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
            <span className="text-xs font-mono font-medium text-slate-300">
              No matching disruption alerts
            </span>
            <span className="text-[11px] font-mono text-slate-500 mt-1">
              All monitored stations operating within normal parameters.
            </span>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isSelected = selectedAlertId === alert.id;
            const isCritical = alert.severity === 'critical';
            const isResolved = alert.status === 'resolved' || alert.status === 'self_resolved';
            const isOverridden = alert.status === 'overridden';

            const cardBorder = isSelected
              ? isCritical
                ? 'border-rose-500 shadow-lg shadow-rose-950/40 ring-1 ring-rose-500/40'
                : 'border-indigo-500 shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500/40'
              : isCritical
              ? 'border-rose-900/60 hover:border-rose-700/80 bg-slate-900/90'
              : 'border-slate-800 hover:border-slate-700 bg-slate-900/80';

            return (
              <div
                key={alert.id}
                onClick={() => setSelectedAlertId(alert.id)}
                className={`rounded-lg border transition-all duration-150 p-4 cursor-pointer relative overflow-hidden group ${cardBorder}`}
              >
                {/* Active Indicator Top Edge */}
                {isSelected && (
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 ${
                      isCritical ? 'bg-rose-500' : 'bg-indigo-500'
                    }`}
                  />
                )}

                {/* Header Row: Station & Severity */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                        {alert.station}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {alert.code}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {alert.machine} • {alert.line}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {getSeverityBadge(alert.severity)}
                    {getStatusBadge(alert.status)}
                  </div>
                </div>

                {/* Conflict Flags (Safety Interlock, Maintenance vs Production, Shortage) */}
                {alert.conflict_flags && alert.conflict_flags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {alert.conflict_flags.map((flag, idx) => {
                      const isSafety = flag.toLowerCase().includes('safety');
                      return (
                        <div
                          key={idx}
                          className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-medium ${
                            isSafety
                              ? 'bg-rose-950/80 text-rose-300 border border-rose-800/80 animate-pulse'
                              : 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                          }`}
                        >
                          {isSafety ? (
                            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span>{flag}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Natural Language Root Cause Summary ("Why") */}
                <div className="mt-3 p-2.5 rounded bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-slate-300 font-mono leading-relaxed">
                      {alert.root_cause_summary}
                    </p>
                  </div>
                </div>

                {/* Time-to-Impact & Metrics Bar */}
                <div className="mt-3 flex items-center justify-between text-xs font-mono pt-2 border-t border-slate-800/70">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Impact Window:</span>
                      <span
                        className={`font-bold ${
                          alert.time_to_impact_min <= 0
                            ? 'text-rose-400'
                            : alert.time_to_impact_min < 30
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {alert.time_to_impact_min <= 0
                          ? 'IMMEDIATE HALT'
                          : `${Math.round(alert.time_to_impact_min)}m remaining`}
                      </span>
                    </div>

                    <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
                      <span>Telemetry:</span>
                      <span className="text-slate-200 font-bold">
                        {alert.current_value} {alert.unit}
                      </span>
                      <span className="text-slate-500">
                        (Nominal {alert.nominal_value})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                    <span>Inspect</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Role-Specific Integrated Actions */}
                <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2" onClick={e => e.stopPropagation()}>
                  
                  {/* TECHNICIAN ACTIONS */}
                  {activeRole === ROLES.MAINTENANCE_TECH && (
                    <div className="flex items-center gap-2 w-full justify-between">
                      <div className="flex items-center gap-2">
                        {alert.status === 'active' && (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono flex items-center gap-1 border border-slate-700 transition-colors"
                          >
                            <Check className="w-3 h-3 text-cyan-400" />
                            Acknowledge
                          </button>
                        )}
                        <button
                          onClick={() => openCopilot(`Show step-by-step diagnostic and maintenance SOP for ${alert.code} at ${alert.station}`)}
                          className="px-2.5 py-1 rounded bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-300 text-xs font-mono flex items-center gap-1 border border-indigo-800 transition-colors"
                        >
                          <Wrench className="w-3 h-3 text-indigo-400" />
                          View SOP
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleOpenEscalate(e, alert)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-mono flex items-center gap-1 border border-purple-900 transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          Escalate
                        </button>
                        {!isResolved && (
                          <button
                            onClick={(e) => handleOpenResolve(e, alert)}
                            className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1 shadow-sm transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Fixed
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* SHIFT SUPERVISOR ACTIONS */}
                  {activeRole === ROLES.SHIFT_SUPERVISOR && (
                    <div className="flex items-center gap-2 w-full justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleOpenResequence(e, alert)}
                          className="px-2.5 py-1 rounded bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 text-xs font-mono flex items-center gap-1 border border-cyan-800 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3 text-cyan-400" />
                          Approve Re-route
                        </button>
                        <button
                          onClick={(e) => handleOpenOverride(e, alert)}
                          className="px-2.5 py-1 rounded bg-amber-950/70 hover:bg-amber-900/80 text-amber-300 text-xs font-mono flex items-center gap-1 border border-amber-800 transition-colors"
                        >
                          <Sliders className="w-3 h-3 text-amber-400" />
                          Override AI
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleOpenEscalate(e, alert)}
                          className="px-2.5 py-1 rounded bg-purple-950/80 hover:bg-purple-900 text-purple-200 text-xs font-mono font-semibold flex items-center gap-1 border border-purple-700 transition-colors"
                        >
                          <Send className="w-3 h-3 text-purple-400" />
                          Escalate to Ops
                        </button>
                      </div>
                    </div>
                  )}

                  {/* PLANT MANAGER ACTIONS */}
                  {activeRole === ROLES.PLANT_MANAGER && (
                    <div className="flex items-center gap-2 w-full justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleOpenResequence(e, alert)}
                          className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          Authorize Resequence
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openCopilot(`Provide executive financial scrap risk and schedule impact breakdown for ${alert.code} at ${alert.station}`)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-mono flex items-center gap-1 border border-indigo-900/60 transition-colors"
                        >
                          <DollarSign className="w-3 h-3 text-indigo-400" />
                          Review Impact
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: Mark Fixed / Resolve */}
      {resolveModalAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl bg-slate-900 border border-slate-800 p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-bold font-mono text-slate-100">
                  Mark Alert Resolved ({resolveModalAlert.code})
                </span>
              </div>
              <button
                onClick={() => setResolveModalAlert(null)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono"
              >
                Cancel
              </button>
            </div>

            <div className="mt-4">
              <p className="text-xs font-mono text-slate-400 mb-2">
                Station: <span className="text-slate-200 font-bold">{resolveModalAlert.station}</span>
              </p>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Technician Resolution Notes (logged to SCADA & Vector DB):
              </label>
              <textarea
                value={resolveNotes}
                onChange={(e) => setResolveNotes(e.target.value)}
                rows={4}
                className="w-full p-2.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setResolveModalAlert(null)}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono"
              >
                Abort
              </button>
              <button
                onClick={handleConfirmResolve}
                className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-md"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Confirm Resolution
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Override AI Recommendation */}
      {overrideModalAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl bg-slate-900 border border-amber-900/60 p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold font-mono text-slate-100">
                  Override AI Recommendation
                </span>
              </div>
              <button
                onClick={() => setOverrideModalAlert(null)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono"
              >
                Cancel
              </button>
            </div>

            <div className="mt-4">
              <div className="p-2.5 rounded bg-amber-950/40 border border-amber-900/50 mb-3 text-xs font-mono text-amber-300">
                Warning: Overriding suppresses early warning alerts for this station for the current shift. An audit log entry will be attributed to Shift Supervisor.
              </div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Operational Rationale:
              </label>
              <textarea
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setOverrideModalAlert(null)}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmOverride}
                className="px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-mono font-bold flex items-center gap-1.5 shadow-md"
              >
                <Sliders className="w-3.5 h-3.5" />
                Submit Override
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Escalate Alert */}
      {escalateModalAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl bg-slate-900 border border-purple-900/60 p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-bold font-mono text-slate-100">
                  Escalate Alert Chain
                </span>
              </div>
              <button
                onClick={() => setEscalateModalAlert(null)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono"
              >
                Cancel
              </button>
            </div>

            <div className="mt-4">
              <p className="text-xs font-mono text-slate-400 mb-2">
                Escalating from <span className="text-purple-300 font-bold">{activeRole.replace('_', ' ').toUpperCase()}</span> to{' '}
                <span className="text-cyan-300 font-bold">
                  {activeRole === ROLES.MAINTENANCE_TECH ? 'SHIFT SUPERVISOR' : 'PLANT MANAGER'}
                </span>
              </p>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Escalation Notes & Context:
              </label>
              <textarea
                value={escalateNotes}
                onChange={(e) => setEscalateNotes(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setEscalateModalAlert(null)}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmEscalate}
                className="px-4 py-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
                Dispatch Escalation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Resequence Authorization */}
      {resequenceModalAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl bg-slate-900 border border-indigo-900/60 p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span className="text-sm font-bold font-mono text-slate-100">
                  Authorize Batch Resequencing
                </span>
              </div>
              <button
                onClick={() => setResequenceModalAlert(null)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono"
              >
                Cancel
              </button>
            </div>

            <div className="mt-4 text-xs font-mono text-slate-300 space-y-2">
              <p>
                Authorizing dynamic resequencing for <span className="text-indigo-300 font-bold">{resequenceModalAlert.station}</span>.
              </p>
              <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Line:</span>
                  <span className="text-slate-200 font-bold">Line 2 (Pack Marriage)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Diverted Volume:</span>
                  <span className="text-amber-400 font-bold">18 Units to Parallel Cell 2B</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Starvation Risk Mitigation:</span>
                  <span className="text-emerald-400 font-bold">+45 min buffer added</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setResequenceModalAlert(null)}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResequence}
                className="px-4 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-md"
              >
                <Layers className="w-3.5 h-3.5" />
                Authorize & Broadcast
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
