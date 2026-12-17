import React, { createContext, useContext, useState, useEffect } from 'react';

export const ROLES = {
  PLANT_MANAGER: 'plant_manager',
  SHIFT_SUPERVISOR: 'shift_supervisor',
  MAINTENANCE_TECH: 'maintenance_tech'
};

export const ROLE_CONFIG = {
  [ROLES.PLANT_MANAGER]: {
    id: ROLES.PLANT_MANAGER,
    label: 'Plant Manager',
    level: 'Enterprise / Strategic View',
    description: 'Monitors overall plant OEE, financial scrap risk, delivery SLAs, and batch resequencing.',
    badgeColor: 'bg-indigo-950/80 text-indigo-300 border-indigo-700/60',
    accentColor: 'indigo',
    icon: 'Building2',
    kpiFocus: 'OEE, Scrap Liability & Delivery SLAs'
  },
  [ROLES.SHIFT_SUPERVISOR]: {
    id: ROLES.SHIFT_SUPERVISOR,
    label: 'Shift Supervisor',
    level: 'Line Flow / Operational View',
    description: 'Tracks shift pacing, live bottleneck stations, buffer depletion, and line balancing.',
    badgeColor: 'bg-amber-950/80 text-amber-300 border-amber-700/60',
    accentColor: 'amber',
    icon: 'Activity',
    kpiFocus: 'Throughput Quotas, Takt Deviation & Buffers'
  },
  [ROLES.MAINTENANCE_TECH]: {
    id: ROLES.MAINTENANCE_TECH,
    label: 'Maintenance Technician',
    level: 'Station Diagnostics & Remediation',
    description: 'Inspects machine telemetry drift, executes step-by-step SOPs, and logs repairs.',
    badgeColor: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60',
    accentColor: 'emerald',
    icon: 'Wrench',
    kpiFocus: 'Sensor Drift, Error Codes & RAG SOPs'
  }
};

const RoleContext = createContext(null);

export const RoleProvider = ({ children }) => {
  const [currentRole, setCurrentRole] = useState(() => {
    const saved = localStorage.getItem('aura_ev_user_role');
    return saved && ROLE_CONFIG[saved] ? saved : ROLES.PLANT_MANAGER;
  });

  useEffect(() => {
    localStorage.setItem('aura_ev_user_role', currentRole);
  }, [currentRole]);

  const setRole = (role) => {
    if (ROLE_CONFIG[role]) {
      setCurrentRole(role);
    }
  };

  const currentRoleConfig = ROLE_CONFIG[currentRole];

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        setRole,
        currentRoleConfig,
        availableRoles: Object.values(ROLE_CONFIG)
      }}
    >
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};
