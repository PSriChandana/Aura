import React from 'react';
import { useAlert } from '../context/AlertContext';
import { useRole, ROLES } from '../context/RoleContext';
import { 
  AlertCircle, 
  AlertTriangle, 
  Clock, 
  ArrowUpRight, 
  Share2, 
  Check, 
  Sparkles, 
  ShieldAlert, 
  Gauge, 
  Zap, 
  Layers
} from 'lucide-react';

export const AlertCard = ({ alert, compact = false }) => {
  const { 
    activeAlertId, 
    setActiveAlertId, 
    openEscalationModal, 
    acknowledgeAlert, 
    openCopilotWithPrompt, 
    formattedBufferRemaining 
  } = useAlert();
  
  const { setRole } = useRole();

  const isSelected = activeAlertId === alert.id;
  const isCritical = alert.severity === 'critical';
  const isWarning = alert.severity === 'warning';
  const isResolved = alert.status === 'resolved';

  const severityStyles = {
    critical: {
      badge: 'bg-rose-950/70 text-rose-300 border-rose-800',
      border: isSelected ? 'border-rose-500 shadow-rose-950/50 shadow-md' : 'border-rose-900/60 hover:border-rose-700/80',
      dot: 'bg-rose-500 animate-pulse',
      icon: AlertCircle,
      accentText: 'text-rose-400'
    },
    warning: {
      badge: 'bg-amber-950/70 text-amber-300 border-amber-800',
      border: isSelected ? 'border-amber-500 shadow-amber-950/50 shadow-md' : 'border-amber-900/60 hover:border-amber-700/80',
      dot: 'bg-amber-500',
      icon: AlertTriangle,
      accentText: 'text-amber-400'
    },
    watch: {
      badge: 'bg-cyan-950/70 text-cyan-300 border-cyan-800',
      border: isSelected ? 'border-cyan-500' : 'border-slate-800 hover:border-slate-700',
      dot: 'bg-cyan-400',
      icon: Gauge,
      accentText: 'text-cyan-400'
    }
  };

  const style = severityStyles[alert.severity] || severityStyles.watch;
  const SeverityIcon = style.icon;

  const handleInspect = () => {
    setActiveAlertId(alert.id);
    setRole(ROLES.MAINTENANCE_TECH);
  };

  return (
    <div 
      className={`rounded-lg bg-slate-900/90 border transition-all duration-200 relative overflow-hidden ${style.border} ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Top indicator bar if selected */}
      {isSelected && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-cyan-500"></div>
      )}

      {/* Header Info */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold uppercase border flex items-center gap-1.5 ${style.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`}></span>
            {alert.severity}
          </span>
          <span className="text-xs font-mono text-slate-400">
            {alert.code}
          </span>
          {alert.status === 'escalated' && (
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800">
              Escalated ({alert.escalationLevel})
            </span>
          )}
          {alert.status === 'acknowledged' && (
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-800">
              Acknowledged
            </span>
          )}
          {isResolved && (
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800">
              Resolved
            </span>
          )}
        </div>

        {/* Time-to-Impact Countdown */}
        {!isResolved && (
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Impact in:</span>
            <span className={`font-bold tabular-nums ${isCritical ? 'text-rose-400 font-semibold' : 'text-amber-300'}`}>
              {alert.id === 'ALT-2026-0402' ? formattedBufferRemaining : `${Math.round(alert.timeToImpactSeconds / 60)}m`}
            </span>
          </div>
        )}
      </div>

      {/* Title & Location */}
      <div className="mt-2.5">
        <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
          {alert.title}
        </h4>
        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400">
          <span className="text-cyan-400 font-medium">{alert.lineName}</span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-300">{alert.stationName}</span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-400 font-mono text-[11px]">{alert.assetName}</span>
        </div>
      </div>

      {/* Sensor Drift & Failure Mode Details */}
      {!compact && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5 p-2.5 rounded bg-slate-950/60 border border-slate-800/80 text-xs">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Sensor Telemetry Drift</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-mono text-sm font-bold text-slate-100">
                {alert.currentValue} {alert.unit}
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                (Nominal: {alert.nominalValue} {alert.unit})
              </span>
              <span className={`font-mono text-[11px] font-bold ${alert.driftPercent > 10 ? 'text-rose-400' : 'text-amber-400'}`}>
                +{alert.driftPercent}%
              </span>
            </div>
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Identified Failure Mode</span>
            <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5" title={alert.failureMode}>
              {alert.failureMode}
            </p>
          </div>
        </div>
      )}

      {/* Escalation Trail Preview if exists */}
      {alert.escalationTrail && alert.escalationTrail.length > 0 && !compact && (
        <div className="mt-2.5 text-[11px] font-mono bg-slate-950/40 p-2 rounded border border-slate-800/60 text-slate-400">
          <span className="text-slate-400 font-semibold uppercase text-[10px] block mb-1">
            Escalation Trail ({alert.escalationTrail.length} Logged)
          </span>
          <div className="space-y-1">
            {alert.escalationTrail.slice(-1).map((trail, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-slate-300">
                <span className="text-cyan-400 font-semibold">[{trail.timestamp}] {trail.role}:</span>
                <span className="text-slate-300 italic truncate">{trail.note}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveAlertId(alert.id)}
            className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors ${
              isSelected 
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isSelected ? 'Viewing' : 'Select'}
          </button>

          <button
            onClick={handleInspect}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            title="Inspect Machine Diagnostics & Step-by-Step SOP"
          >
            Diagnostics SOP
            <ArrowUpRight className="w-3 h-3 text-cyan-400" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          {alert.status === 'active' && (
            <button
              onClick={() => acknowledgeAlert(alert.id)}
              className="flex items-center gap-1 px-2 py-1 rounded text-xs font-mono bg-slate-800/80 text-slate-300 hover:bg-slate-700 transition-colors"
              title="Acknowledge Incident"
            >
              <Check className="w-3 h-3 text-blue-400" />
              Ack
            </button>
          )}

          <button
            onClick={() => openEscalationModal(alert)}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono bg-purple-950/50 hover:bg-purple-900/60 text-purple-300 border border-purple-800/80 transition-colors"
            title="Escalate Alert to Next Command Tier"
          >
            <Share2 className="w-3 h-3 text-purple-400" />
            Escalate
          </button>

          <button
            onClick={() => openCopilotWithPrompt(`Analyze root cause and buffer risk for ${alert.code}: ${alert.title}`)}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs font-mono bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-800/80 transition-colors"
            title="Ask AURA Copilot about this alert"
          >
            <Sparkles className="w-3 h-3 text-cyan-400" />
            AI Root Cause
          </button>
        </div>
      </div>
    </div>
  );
};
