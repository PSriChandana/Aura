import React, { useState } from 'react';
import { useAlert } from '../context/AlertContext';
import { 
  X, 
  Layers, 
  ArrowRight, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles,
  FileCheck
} from 'lucide-react';

export const ResequencingModal = () => {
  const { resequenceModalOpen, setResequenceModalOpen, approveBatchResequencing } = useAlert();
  const [selectedPlan, setSelectedPlan] = useState('SEQ-RUN-204');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!resequenceModalOpen) return null;

  const handleApprove = async () => {
    setIsSubmitting(true);
    await approveBatchResequencing(selectedPlan);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Strategic Batch Resequencing Optimization
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                MES Schedule Adjustment • Line 2 Disruption Mitigation
              </p>
            </div>
          </div>

          <button
            onClick={() => setResequenceModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300">
            <div className="flex items-center gap-2 text-indigo-400 font-mono font-semibold mb-1">
              <Sparkles className="w-4 h-4" />
              AI MES Resequencing Recommendation (Plan SEQ-RUN-204)
            </div>
            <p>
              To prevent Line 2 Pack Marriage starvation while Station 4 undergoes nozzle maintenance, the AI optimizer recommends dynamically swapping the scheduled batch order:
            </p>
          </div>

          {/* Comparison Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Current Schedule */}
            <div className="p-3 rounded-lg bg-slate-950/60 border border-rose-900/40">
              <span className="text-[10px] font-mono uppercase text-rose-400 font-bold block mb-2">
                Current Scheduled Run (High Risk)
              </span>
              <div className="space-y-2">
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Batch Model:</span>
                  <span className="font-semibold text-slate-200">AWD Performance 100kWh</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Paste Dispense Vol:</span>
                  <span className="font-mono text-rose-400 font-bold">18.4 mL/s (+14.2% drift)</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Scrap Risk Liability:</span>
                  <span className="font-mono text-rose-400 font-bold">$42,500</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Buffer Starvation:</span>
                  <span className="font-mono text-rose-400 font-bold">28 minutes</span>
                </div>
              </div>
            </div>

            {/* Resequenced Plan */}
            <div className="p-3 rounded-lg bg-indigo-950/20 border border-indigo-700/60">
              <span className="text-[10px] font-mono uppercase text-indigo-300 font-bold block mb-2">
                Proposed Resequencing (Plan SEQ-204)
              </span>
              <div className="space-y-2">
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Batch Model:</span>
                  <span className="font-semibold text-indigo-200">Standard Range 75kWh</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Paste Dispense Vol:</span>
                  <span className="font-mono text-emerald-400 font-bold">12.0 mL/s (-34% load)</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Scrap Risk Liability:</span>
                  <span className="font-mono text-emerald-400 font-bold">$14,500 (-$28k)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Buffer Starvation:</span>
                  <span className="font-mono text-emerald-400 font-bold">Extended to 65m</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-800/60 text-xs text-emerald-200 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">SLA Compliance Guarantee</span>
              <span>
                Standard Range packs fulfill OEM Slot 4B delivery schedule without risking Tier 1 delay penalties. Performance pack run is re-allocated to Shift 3 following scheduled cleaning.
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] font-mono text-slate-400">
            Authorization: Plant Manager Digital Signature Required
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setResequenceModalOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApprove}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-mono font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/50 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <FileCheck className="w-4 h-4" />
              {isSubmitting ? 'Pushing to MES...' : 'Authorize & Broadcast Resequencing'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
