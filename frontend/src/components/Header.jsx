import React from 'react';
import { useApp, ROLES } from '../context/AppContext';
import { 
  Cpu, 
  Sparkles, 
  ChevronDown, 
  Activity, 
  Radio, 
  ShieldAlert, 
  CheckCircle2, 
  RefreshCw 
} from 'lucide-react';

export const Header = () => {
  const { 
    activeRole, 
    setActiveRole, 
    roleLabels, 
    openCopilot, 
    activeAlertCount, 
    isLiveConnected,
    alerts 
  } = useApp();

  const hasCritical = alerts.some(a => a.severity === 'critical' && a.status === 'active');

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-6 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-[1700px] mx-auto">
        
        {/* Brand & Plant Status Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 via-slate-900 to-indigo-950 border border-cyan-500/30 text-cyan-400">
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs uppercase tracking-wider text-slate-100 font-mono">
                AURA <span className="text-cyan-400 font-normal">Disruption Early Warning</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                EV Battery & Powertrain
              </span>
            </div>
            
            {/* Active Plant Status Badge */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${
                hasCritical ? 'bg-rose-500 animate-pulse' : 'bg-emerald-400'
              }`}></span>
              <span className={`text-[11px] font-mono font-medium ${
                hasCritical ? 'text-rose-400' : 'text-emerald-400'
              }`}>
                {hasCritical 
                  ? 'Line 2 Alert • Bottleneck Imminent (~28m to Starvation)' 
                  : 'All Lines Operating Within Nominal Baseline'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Section: Single Role Selector & Copilot Button */}
        <div className="flex items-center gap-3">
          
          {/* Live SCADA connection status */}
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-slate-500 px-2 py-1 rounded bg-slate-900 border border-slate-800">
            <span className={`w-1.5 h-1.5 rounded-full ${isLiveConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            <span>{isLiveConnected ? 'FastAPI SCADA: Live' : 'SCADA: Local In-Memory'}</span>
          </div>

          {/* Single "Active Role" Selector */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setActiveRole(ROLES.PLANT_MANAGER)}
              className={`px-2.5 py-1 rounded transition-colors ${
                activeRole === ROLES.PLANT_MANAGER
                  ? 'bg-slate-800 text-indigo-300 font-semibold border border-indigo-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Plant Manager
            </button>

            <button
              onClick={() => setActiveRole(ROLES.SHIFT_SUPERVISOR)}
              className={`px-2.5 py-1 rounded transition-colors ${
                activeRole === ROLES.SHIFT_SUPERVISOR
                  ? 'bg-slate-800 text-amber-300 font-semibold border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Shift Supervisor
            </button>

            <button
              onClick={() => setActiveRole(ROLES.MAINTENANCE_TECH)}
              className={`px-2.5 py-1 rounded transition-colors ${
                activeRole === ROLES.MAINTENANCE_TECH
                  ? 'bg-slate-800 text-emerald-300 font-semibold border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Maintenance Technician
            </button>
          </div>

          {/* Open AI Copilot Button */}
          <button
            onClick={() => openCopilot('')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900/90 text-cyan-200 border border-cyan-700/60 hover:border-cyan-500 text-xs font-mono font-medium transition-all shadow-sm group focus:outline-none"
            title="Open AI Copilot Drawer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span className="hidden sm:inline">AI Copilot</span>

            {activeAlertCount > 0 && (
              <span className="flex items-center justify-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                {activeAlertCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
