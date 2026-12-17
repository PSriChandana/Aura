import React, { useState, useRef, useEffect } from 'react';
import { useRole, ROLES } from '../context/RoleContext';
import { Building2, Activity, Wrench, ChevronDown, Check, Shield } from 'lucide-react';

const iconMap = {
  Building2: Building2,
  Activity: Activity,
  Wrench: Wrench
};

export const RoleSwitcher = () => {
  const { currentRole, setRole, availableRoles, currentRoleConfig } = useRole();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const CurrentIcon = iconMap[currentRoleConfig.icon] || Shield;

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-md bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 hover:border-slate-600 transition-all text-sm group focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
        title="Switch Operational Persona / Access Tier"
      >
        <div className={`p-1 rounded ${
          currentRole === ROLES.PLANT_MANAGER ? 'bg-indigo-500/20 text-indigo-400' :
          currentRole === ROLES.SHIFT_SUPERVISOR ? 'bg-amber-500/20 text-amber-400' :
          'bg-emerald-500/20 text-emerald-400'
        }`}>
          <CurrentIcon className="w-3.5 h-3.5" />
        </div>
        
        <div className="text-left flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-200 tracking-tight">
              {currentRoleConfig.label}
            </span>
            <span className="text-[10px] uppercase font-mono px-1 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
              RBAC
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">
            {currentRoleConfig.level.split(' ')[0]}
          </span>
        </div>

        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-cyan-400' : 'group-hover:text-slate-200'}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-lg bg-slate-900 border border-slate-800 shadow-2xl z-50 overflow-hidden divide-y divide-slate-800/80 backdrop-blur-md animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-2 bg-slate-950/60">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-medium">
              Switch Access Role
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Dynamically tailors KPIs, telemetry focus & AI response scope
            </p>
          </div>

          <div className="py-1">
            {availableRoles.map((role) => {
              const RoleIcon = iconMap[role.icon] || Shield;
              const isSelected = currentRole === role.id;
              
              return (
                <button
                  key={role.id}
                  onClick={() => {
                    setRole(role.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 flex items-start gap-3 transition-colors ${
                    isSelected ? 'bg-slate-800/80 text-white' : 'hover:bg-slate-800/40 text-slate-300'
                  }`}
                >
                  <div className={`mt-0.5 p-1.5 rounded ${
                    role.id === ROLES.PLANT_MANAGER ? 'bg-indigo-500/10 text-indigo-400' :
                    role.id === ROLES.SHIFT_SUPERVISOR ? 'bg-amber-500/10 text-amber-400' :
                    'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    <RoleIcon className="w-4 h-4" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-100">
                        {role.label}
                      </span>
                      {isSelected && (
                        <span className="flex items-center gap-1 text-[10px] text-cyan-400 font-mono">
                          <Check className="w-3 h-3 stroke-[3]" /> Active
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                      {role.level}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5 italic">
                      Key focus: {role.kpiFocus}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="px-3 py-1.5 bg-slate-950/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>SCADA Auth: Active Token</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Sync
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
