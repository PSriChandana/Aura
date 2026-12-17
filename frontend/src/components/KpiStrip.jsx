import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertOctagon, 
  DollarSign, 
  Gauge, 
  Truck, 
  Activity, 
  Clock, 
  Wrench, 
  Zap, 
  CheckCircle2 
} from 'lucide-react';

export const KpiStrip = () => {
  const { kpis, isLoading } = useApp();

  const getIcon = (label) => {
    const l = label.toLowerCase();
    if (l.includes('units at risk') || l.includes('bottleneck') || l.includes('station status')) {
      return AlertOctagon;
    } else if (l.includes('scrap') || l.includes('financial')) {
      return DollarSign;
    } else if (l.includes('oee') || l.includes('drift')) {
      return Gauge;
    } else if (l.includes('delivery') || l.includes('health') || l.includes('sla')) {
      return Truck;
    } else if (l.includes('buffer') || l.includes('time')) {
      return Clock;
    } else if (l.includes('output') || l.includes('takt')) {
      return Activity;
    } else {
      return Zap;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {kpis.map((kpi, idx) => {
        const IconComponent = getIcon(kpi.label);
        const isDanger = kpi.status === 'danger';
        const isWarning = kpi.status === 'warning';

        return (
          <div 
            key={idx} 
            className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">
                {kpi.label}
              </span>
              <div className={`p-1.5 rounded ${
                isDanger ? 'bg-rose-500/10 text-rose-400' :
                isWarning ? 'bg-amber-500/10 text-amber-400' :
                'bg-emerald-500/10 text-emerald-400'
              }`}>
                <IconComponent className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className={`text-xl font-bold font-mono tracking-tight ${
                isDanger ? 'text-rose-400' : isWarning ? 'text-amber-300' : 'text-slate-100'
              }`}>
                {kpi.value}
              </span>

              {kpi.trend === 'critical' && (
                <span className="text-[10px] font-mono font-bold text-rose-400 uppercase">
                  Alert
                </span>
              )}
              {kpi.trend === 'up' && (
                <span className="text-[10px] font-mono text-amber-400 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" />
                </span>
              )}
              {kpi.trend === 'down' && (
                <span className="text-[10px] font-mono text-rose-400 flex items-center">
                  <TrendingDown className="w-3 h-3 mr-0.5" />
                </span>
              )}
            </div>

            <p className="mt-1 text-[11px] text-slate-400 font-mono truncate">
              {kpi.subtext}
            </p>
          </div>
        );
      })}
    </div>
  );
};
