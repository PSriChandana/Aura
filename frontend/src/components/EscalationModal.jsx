import React, { useState } from 'react';
import { useAlert } from '../context/AlertContext';
import { useRole, ROLES } from '../context/RoleContext';
import { 
  X, 
  Share2, 
  ArrowRight, 
  ShieldAlert, 
  Clock, 
  UserCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Layers
} from 'lucide-react';

export const EscalationModal = () => {
  const { 
    escalationModalOpen, 
    closeEscalationModal, 
    selectedAlertForEscalation, 
    escalateAlert 
  } = useAlert();

  const { currentRole, currentRoleConfig } = useRole();

  const alert = selectedAlertForEscalation;

  const [notes, setNotes] = useState('');
  const [targetTier, setTargetTier] = useState(
    currentRole === ROLES.MAINTENANCE_TECH ? ROLES.SHIFT_SUPERVISOR : ROLES.PLANT_MANAGER
  );
  const [urgency, setUrgency] = useState('Critical - Line Starvation Risk (<30m)');
  const [taggedDownstream, setTaggedDownstream] = useState(['Line 2 Pack Marriage Cell', 'EOL Quality Gate']);

  if (!escalationModalOpen || !alert) return null;

  const handleEscalate = (e) => {
    e.preventDefault();
    if (!notes.trim()) {
      alert("Please provide an incident note or remediation context before escalating.");
      return;
    }
    escalateAlert(
      alert.id,
      notes,
      targetTier,
      currentRoleConfig.label
    );
  };

  // 3-step escalation trail progress
  const tiers = [
    { 
      id: ROLES.MAINTENANCE_TECH, 
      label: 'Station Technician', 
      level: 'Tier 1 - Diagnostic SOP',
      done: true 
    },
    { 
      id: ROLES.SHIFT_SUPERVISOR, 
      label: 'Shift Supervisor', 
      level: 'Tier 2 - Line Balancing & Buffer Control',
      done: alert.escalationTrail?.some(t => t.role.includes('Supervisor')) || targetTier === ROLES.PLANT_MANAGER 
    },
    { 
      id: ROLES.PLANT_MANAGER, 
      label: 'Plant Manager', 
      level: 'Tier 3 - Strategic Resequencing & SLA Defense',
      done: alert.escalationLevel === 'plant_manager' 
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100">
                  Multi-Tier Disruption Escalation
                </h3>
                <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800">
                  {alert.severity}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Incident ID: {alert.id} • {alert.code}
              </p>
            </div>
          </div>

          <button
            onClick={closeEscalationModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Target Asset Summary */}
          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
            <div className="flex items-center justify-between text-slate-400 font-mono mb-1">
              <span>LOCATION & ASSET</span>
              <span className="text-rose-400 font-bold">~28 MINS UNTIL STARVATION</span>
            </div>
            <div className="text-slate-200 font-semibold text-sm">
              {alert.lineName} • {alert.stationName}
            </div>
            <div className="text-slate-400 text-xs mt-0.5 font-mono">
              Asset: {alert.assetName}
            </div>
            <p className="text-slate-300 text-xs mt-2 italic bg-slate-900/80 p-2 rounded border border-slate-800/80">
              "{alert.rootCauseSummary}"
            </p>
          </div>

          {/* Stepper: Escalation Chain */}
          <div>
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold block mb-2">
              Command Escalation Stepper
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {tiers.map((tier, idx) => (
                <div 
                  key={tier.id}
                  className={`p-3 rounded-lg border text-xs flex flex-col justify-between transition-colors ${
                    tier.done
                      ? 'bg-purple-950/30 border-purple-800/60 text-slate-200'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[10px] text-purple-400 font-bold">
                      STEP 0{idx + 1}
                    </span>
                    {tier.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-100">{tier.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{tier.level}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Existing Escalation History Log */}
          {alert.escalationTrail && alert.escalationTrail.length > 0 && (
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold block mb-2">
                Audit Trail & Prior Dispatches
              </label>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {alert.escalationTrail.map((trail, index) => (
                  <div key={index} className="p-2.5 rounded bg-slate-950/80 border border-slate-800 text-xs">
                    <div className="flex items-center justify-between text-slate-400 font-mono text-[11px] mb-1">
                      <span className="text-cyan-400 font-semibold">{trail.name} ({trail.role})</span>
                      <span>{trail.timestamp}</span>
                    </div>
                    <p className="text-slate-200 text-xs">{trail.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Escalation Form */}
          <form onSubmit={handleEscalate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">
                  Target Escalation Tier *
                </label>
                <select
                  value={targetTier}
                  onChange={(e) => setTargetTier(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
                >
                  <option value={ROLES.SHIFT_SUPERVISOR}>Shift Supervisor (Line Balancing)</option>
                  <option value={ROLES.PLANT_MANAGER}>Plant Manager (Batch Resequencing & SLA)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">
                  Urgency / Starvation Window
                </label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
                >
                  <option>Critical - Starvation Risk (&lt;30m)</option>
                  <option>High - Quality Drift Degradation (&lt;2h)</option>
                  <option>Moderate - Predictive Maintenance Advisory</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-300 block mb-1">
                Technician / Operational Notes & Diagnostic Findings *
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detail physical inspection observations, pressure transducer spikes, attempted purges, and requested downstream actions..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder:text-slate-600 font-sans"
                required
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] font-mono text-slate-400">
                Dispatch will notify on-duty leads via SCADA Pager & Dashboard.
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeEscalationModal}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-mono font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-950/50 transition-all flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Push Escalation Up Chain
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
