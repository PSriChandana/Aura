import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useRole } from './RoleContext';

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
  const { currentRole } = useRole();

  // Primary data states
  const [alerts, setAlerts] = useState([]);
  const [hierarchy, setHierarchy] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [telemetry, setTelemetry] = useState([]);
  const [activeAlertId, setActiveAlertId] = useState('ALT-2026-0402');
  const [isLoading, setIsLoading] = useState(true);

  // Modals & Drawers
  const [escalationModalOpen, setEscalationModalOpen] = useState(false);
  const [selectedAlertForEscalation, setSelectedAlertForEscalation] = useState(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotInitialPrompt, setCopilotInitialPrompt] = useState('');
  const [resequenceModalOpen, setResequenceModalOpen] = useState(false);
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);

  // Toast / System Notification
  const [systemNotification, setSystemNotification] = useState(null);

  // Live Shift Clock
  const [shiftTime, setShiftTime] = useState(() => {
    const now = new Date();
    return now.toTimeString().split(' ')[0] + ' UTC';
  });

  // Takt Countdown timer (for buffer depletion simulation)
  const [bufferSecondsRemaining, setBufferSecondsRemaining] = useState(1692); // ~28m 12s

  // Toast helper
  const showNotification = useCallback((message, type = 'info') => {
    setSystemNotification({ message, type, id: Date.now() });
    setTimeout(() => {
      setSystemNotification(prev => (prev?.id ? null : prev));
    }, 4500);
  }, []);

  // Fetch initial data
  const refreshAllData = useCallback(async () => {
    try {
      const [hRes, aRes, mRes, tRes] = await Promise.all([
        api.getHierarchy(),
        api.getAlerts(),
        api.getMetrics(currentRole),
        api.getStationTelemetry('station-04')
      ]);
      setHierarchy(hRes.data);
      setAlerts(aRes.data);
      setMetrics(mRes.data);
      setTelemetry(tRes.data);
    } catch (err) {
      console.error('Failed to load manufacturing SCADA state:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentRole]);

  // Initial load
  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Refresh role-specific metrics whenever the current role changes
  useEffect(() => {
    api.getMetrics(currentRole).then(res => setMetrics(res.data));
  }, [currentRole]);

  // Shift clock ticker & buffer depletion countdown
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setShiftTime(d.toTimeString().split(' ')[0] + ' UTC');

      setBufferSecondsRemaining(prev => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Active alert object
  const activeAlert = alerts.find(a => a.id === activeAlertId) || alerts[0] || null;

  // Active alerts count (unresolved)
  const activeAlertsCount = alerts.filter(a => a.status === 'active' || a.status === 'escalated').length;

  // Format seconds to mm:ss or hh:mm:ss
  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  // Actions
  const handleOpenEscalation = (alert) => {
    setSelectedAlertForEscalation(alert || activeAlert);
    setEscalationModalOpen(true);
  };

  const handleCloseEscalation = () => {
    setEscalationModalOpen(false);
    setSelectedAlertForEscalation(null);
  };

  const handleEscalateAlert = async (alertId, note, targetRole, userRoleLabel) => {
    const res = await api.escalateAlert(alertId, note, targetRole, userRoleLabel);
    if (res.success) {
      setAlerts([...res.alerts]);
      showNotification(`Alert ${alertId} escalated to ${targetRole.replace('_', ' ').toUpperCase()} with incident note logged.`, 'warning');
      handleCloseEscalation();
    }
  };

  const handleAcknowledgeAlert = async (alertId) => {
    const res = await api.acknowledgeAlert(alertId);
    if (res.success) {
      setAlerts([...res.alerts]);
      showNotification(`Incident ${alertId} acknowledged. Operator triage logged in audit stream.`, 'info');
    }
  };

  const handleResolveAlert = async (alertId, notes) => {
    const res = await api.resolveAlert(alertId, notes);
    if (res.success) {
      setAlerts([...res.alerts]);
      if (res.hierarchy) setHierarchy({ ...res.hierarchy });
      showNotification(`Alert ${alertId} marked as RESOLVED. Line 2 telemetry baseline restored.`, 'success');
      // Refetch metrics
      const mRes = await api.getMetrics(currentRole);
      setMetrics(mRes.data);
    }
  };

  const handleRebalanceShift = async (lineId, strategy) => {
    const res = await api.rebalanceShift(lineId, strategy);
    if (res.success) {
      setBufferSecondsRemaining(Math.round(res.newBufferMinutes * 60));
      showNotification(res.message, 'success');
      refreshAllData();
    }
  };

  const handleApproveResequencing = async (planId) => {
    const res = await api.approveBatchResequencing(planId);
    if (res.success) {
      showNotification(res.message, 'success');
      setResequenceModalOpen(false);
      refreshAllData();
    }
  };

  const handleOpenCopilot = (prompt = '') => {
    setCopilotInitialPrompt(prompt);
    setCopilotOpen(true);
  };

  // Toggle SOP step completion
  const handleToggleSopStep = (alertId, stepNumber) => {
    setAlerts(prev => prev.map(a => {
      if (a.id === alertId && a.sop) {
        const updatedSteps = a.sop.steps.map(s => 
          s.step === stepNumber ? { ...s, completed: !s.completed } : s
        );
        return {
          ...a,
          sop: { ...a.sop, steps: updatedSteps }
        };
      }
      return a;
    }));
  };

  // Simulation reset trigger
  const handleResetSimulation = (toNominal = false) => {
    const { currentHierarchy: newH, currentAlerts: newA } = api.resetSimulation(toNominal);
    setHierarchy({ ...newH });
    setAlerts([...newA]);
    setBufferSecondsRemaining(toNominal ? 3600 : 1692);
    api.getMetrics(currentRole).then(res => setMetrics(res.data));
    showNotification(
      toNominal ? "System state restored to Nominal Production Baseline." : "Simulation re-initialized with active Line 2 bottleneck.",
      toNominal ? "success" : "info"
    );
  };

  return (
    <AlertContext.Provider
      value={{
        alerts,
        hierarchy,
        metrics,
        telemetry,
        activeAlert,
        activeAlertId,
        setActiveAlertId,
        activeAlertsCount,
        isLoading,
        shiftTime,
        bufferSecondsRemaining,
        formattedBufferRemaining: formatTime(bufferSecondsRemaining),
        
        // Modals & Drawers
        escalationModalOpen,
        selectedAlertForEscalation,
        openEscalationModal: handleOpenEscalation,
        closeEscalationModal: handleCloseEscalation,
        copilotOpen,
        setCopilotOpen,
        copilotInitialPrompt,
        openCopilotWithPrompt: handleOpenCopilot,
        resequenceModalOpen,
        setResequenceModalOpen,
        maintenanceModalOpen,
        setMaintenanceModalOpen,

        // Actions
        escalateAlert: handleEscalateAlert,
        acknowledgeAlert: handleAcknowledgeAlert,
        resolveAlert: handleResolveAlert,
        rebalanceShift: handleRebalanceShift,
        approveBatchResequencing: handleApproveResequencing,
        toggleSopStep: handleToggleSopStep,
        resetSimulation: handleResetSimulation,

        // Notifications
        systemNotification,
        showNotification,
        dismissNotification: () => setSystemNotification(null)
      }}
    >
      {children}
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};
