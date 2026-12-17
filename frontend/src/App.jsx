import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { KpiStrip } from './components/KpiStrip';
import { AlertFeed } from './components/AlertFeed';
import { DetailPanel } from './components/DetailPanel';
import { CopilotModal } from './components/CopilotModal';
import {
  CheckCircle2,
  AlertTriangle,
  Radio,
  X,
  ShieldCheck,
  Server,
  Zap,
  Activity
} from 'lucide-react';

const DashboardContent = () => {
  const { toastMessage, dismissToast, isLiveConnected, isLoading } = useApp();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* 1. Global Navigation & Single Role Selector Top Bar */}
      <Header />

      {/* 2. System Toast / Notification Banner */}
      {toastMessage && (
        <div className="sticky top-14 z-30 px-4 py-2 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-b border-slate-700/80 shadow-md flex items-center justify-between text-xs font-mono animate-in slide-in-from-top-2 duration-150">
          <div className="flex items-center gap-2 max-w-[90%]">
            {toastMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
            {toastMessage.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />}
            {toastMessage.type === 'info' && <Radio className="w-4 h-4 text-cyan-400 flex-shrink-0 animate-pulse" />}
            <span className="text-slate-200">{toastMessage.message}</span>
          </div>
          <button
            onClick={dismissToast}
            className="p-1 rounded text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Primary Central Single-Page Adaptive Workspace */}
      <main className="flex-1 px-4 lg:px-6 py-5 max-w-[1700px] w-full mx-auto space-y-4">
        
        {/* Dynamic 4-Card Role KPI Metric Strip */}
        <section aria-label="Role KPI Summary">
          <KpiStrip />
        </section>

        {/* 2-Column Operational Grid: Left = Alert Feed, Right = Diagnostic Panel */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start" aria-label="Operational Board">
          
          {/* Left Column: Unified Early Warning & Escalation Feed (5 cols) */}
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col">
            <AlertFeed />
          </div>

          {/* Right Column: Diagnostic & Context Panel (7 cols) */}
          <div className="lg:col-span-7 xl:col-span-7 flex flex-col sticky top-16">
            <DetailPanel />
          </div>
        </section>
      </main>

      {/* 4. AI Copilot Slide-over Modal / Drawer */}
      <CopilotModal />

      {/* 5. Minimal High-Contrast Industrial SCADA Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-950 px-4 lg:px-6 py-2.5 text-[11px] font-mono text-slate-500">
        <div className="flex flex-wrap items-center justify-between gap-3 max-w-[1700px] mx-auto">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className={`w-2 h-2 rounded-full ${isLiveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
              SCADA Gateway: {isLiveConnected ? 'Live Fast-API (0.8ms)' : 'In-Memory Telemetry'}
            </span>
            <span className="text-slate-700">|</span>
            <span>OPC-UA / MQTT Sparkplug B</span>
            <span className="text-slate-700">|</span>
            <span>ChromaDB Vector RAG: Active</span>
          </div>

          <div className="flex items-center gap-3">
            <span>Gigafactory 1 (EV Battery Pack & Powertrain)</span>
            <span className="text-slate-700">|</span>
            <span className="text-slate-400">AURA Manufacturing Systems © 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}
