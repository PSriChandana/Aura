import React, { useState } from 'react';
import { useAlert } from '../context/AlertContext';
import { 
  X, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  ShieldCheck, 
  Sparkles,
  ClipboardList
} from 'lucide-react';

export const LogMaintenanceModal = () => {
  const { 
    maintenanceModalOpen, 
    setMaintenanceModalOpen, 
    activeAlert, 
    resolveAlert 
  } = useAlert();

  const [partsReplaced, setPartsReplaced] = useState('Nozzle Tip TL-902 (Brass 1.2mm), FKM Flange O-ring');
  const [solventVolume, setSolventVolume] = useState('250 mL IPA (99.8%)');
  const [finalFlowRate, setFinalFlowRate] = useState('14.05 mL/s');
  const [techSignOff, setTechSignOff] = useState('K. Vance - Tech ID #402');
  const [maintenanceNotes, setMaintenanceNotes] = useState('Cleared cured paste buildup from nozzle orifice. Solvent flush completed. Calibrated laser displacement to 1.25mm. Test bead verified.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!maintenanceModalOpen || !activeAlert) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await resolveAlert(
      activeAlert.id,
      `Work Order Complete by ${techSignOff}. Parts: [${partsReplaced}]. Calibrated Flow: ${finalFlowRate}. Note: ${maintenanceNotes}`
    );
    setIsSubmitting(false);
    setMaintenanceModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Log Maintenance Work Order & Resolution
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Target: {activeAlert.stationName} • {activeAlert.code}
              </p>
            </div>
          </div>

          <button
            onClick={() => setMaintenanceModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded bg-slate-950/80 border border-slate-800 text-xs">
            <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
              Active Incident
            </span>
            <div className="font-semibold text-slate-100 text-sm">
              {activeAlert.title}
            </div>
            <p className="text-slate-400 text-xs mt-1">
              Standard Operating Procedure: <span className="text-cyan-400">{activeAlert.sop?.title || 'Standard Remediation'}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-slate-300 font-mono block mb-1">
                Parts & Consumables Replaced
              </label>
              <input
                type="text"
                value={partsReplaced}
                onChange={(e) => setPartsReplaced(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-xs"
                required
              />
            </div>

            <div>
              <label className="text-slate-300 font-mono block mb-1">
                Flushing Agent / Solvent
              </label>
              <input
                type="text"
                value={solventVolume}
                onChange={(e) => setSolventVolume(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-xs"
              />
            </div>

            <div>
              <label className="text-slate-300 font-mono block mb-1">
                Post-Calibration Flow Rate
              </label>
              <input
                type="text"
                value={finalFlowRate}
                onChange={(e) => setFinalFlowRate(e.target.value)}
                placeholder="e.g. 14.05 mL/s"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-xs"
                required
              />
            </div>

            <div>
              <label className="text-slate-300 font-mono block mb-1">
                Technician ID & Signature
              </label>
              <input
                type="text"
                value={techSignOff}
                onChange={(e) => setTechSignOff(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-300 font-mono block mb-1">
              Corrective Action Summary & Verification Notes
            </label>
            <textarea
              rows={3}
              value={maintenanceNotes}
              onChange={(e) => setMaintenanceNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
              required
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] font-mono text-slate-400">
              CMMS synchronization: SAP PM / Maximo
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMaintenanceModalOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg text-xs font-mono font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                {isSubmitting ? 'Logging & Syncing...' : 'Sign Off & Mark Resolved'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
