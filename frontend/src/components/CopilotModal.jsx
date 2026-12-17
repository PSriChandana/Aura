import React, { useState, useEffect, useRef } from 'react';
import { useApp, ROLE_LABELS } from '../context/AppContext';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Terminal,
  Activity,
  Layers,
  Radio
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export const CopilotModal = () => {
  const {
    copilotOpen,
    setCopilotOpen,
    copilotInitialPrompt,
    selectedAlert,
    activeRole,
    acknowledgeAlert,
    resolveAlert
  } = useApp();

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      text: "Hello! I am your AURA Multi-Agent Industrial Copilot, grounded in live EV Gigafactory 1 telemetry and maintenance SOP knowledge bases. How can I assist your shift?",
      citations: ['SCADA Stream: Plant 1', 'OPC-UA Sparkplug B'],
      actions: ['Summarize Shift Disruptions', 'Explain Station 4 Bottleneck']
    }
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle incoming initial prompt from cards
  useEffect(() => {
    if (copilotOpen && copilotInitialPrompt) {
      handleSendPrompt(copilotInitialPrompt);
    }
  }, [copilotOpen, copilotInitialPrompt]);

  const quickChips = [
    "Summarize Shift Disruptions",
    "Explain Station 4 Bottleneck",
    "Show Root-Cause for Battery Cell Rejection",
    "Analyze Maintenance vs Scrap Trade-off",
    "Safety Interlock E-Stop Protocol"
  ];

  const handleSendPrompt = async (promptText) => {
    const textToSend = promptText || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: textToSend
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/copilot/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          role: activeRole,
          alert_id: selectedAlert?.id || null
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'assistant',
            text: data.reply,
            citations: data.citations || [],
            actions: data.recommended_actions || []
          }
        ]);
        setIsLoading(false);
        return;
      }
    } catch (e) {
      console.warn('Copilot backend unreachable, generating local RAG response:', e);
    }

    // Local RAG fallback
    setTimeout(() => {
      const fallbackResponse = generateLocalCopilotResponse(textToSend, selectedAlert, activeRole);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          text: fallbackResponse.reply,
          citations: fallbackResponse.citations,
          actions: fallbackResponse.actions
        }
      ]);
      setIsLoading(false);
    }, 600);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendPrompt();
    }
  };

  const handleActionClick = (action) => {
    if (action.toLowerCase().includes('acknowledge') && selectedAlert) {
      acknowledgeAlert(selectedAlert.id);
    } else if (action.toLowerCase().includes('purge') && selectedAlert) {
      resolveAlert(selectedAlert.id, 'Executed SOP #44 solvent purge via AI Copilot recommendation.');
    } else {
      handleSendPrompt(action);
    }
  };

  if (!copilotOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      
      {/* Slide-over Container */}
      <div className="w-full max-w-xl h-full bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500/20 to-indigo-600/30 border border-cyan-500/30 text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold font-mono text-slate-100">
                  AURA Multi-Agent Copilot
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  {ROLE_LABELS[activeRole]}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Grounding: ChromaDB RAG Vector Store + SQLite SCADA
              </span>
            </div>
          </div>

          <button
            onClick={() => setCopilotOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Context Banner */}
        {selectedAlert && (
          <div className="px-4 py-2 bg-slate-950 border-b border-slate-800/80 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 truncate">
              <span className="text-slate-500">Active Focus:</span>
              <span className="text-cyan-400 font-bold">{selectedAlert.station}</span>
              <span className="text-slate-400">({selectedAlert.code})</span>
            </div>
            <span className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded ${
              selectedAlert.severity === 'critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
            }`}>
              {selectedAlert.severity}
            </span>
          </div>
        )}

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl p-3.5 text-xs font-mono leading-relaxed space-y-2.5 ${
                    isUser
                      ? 'bg-indigo-600 text-white font-medium shadow-md'
                      : 'bg-slate-950/90 text-slate-200 border border-slate-800 shadow-sm'
                  }`}
                >
                  {/* Message body */}
                  <div className="whitespace-pre-wrap">{msg.text}</div>

                  {/* Citations if available */}
                  {!isUser && msg.citations && msg.citations.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 text-slate-500 font-semibold">
                        <BookOpen className="w-3 h-3 text-slate-400" />
                        Citations:
                      </span>
                      {msg.citations.map((cite, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-700">
                          {cite}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Recommended Action Pills */}
                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                      {msg.actions.map((act, i) => (
                        <button
                          key={i}
                          onClick={() => handleActionClick(act)}
                          className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[11px] text-indigo-300 hover:text-indigo-200 border border-indigo-900/80 flex items-center gap-1 transition-colors"
                        >
                          <ArrowRight className="w-3 h-3 text-indigo-400" />
                          <span>{act}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-900 border border-indigo-700 text-indigo-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 items-center text-slate-400 font-mono text-xs">
              <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-400 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2">
                <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>Querying ChromaDB vector index & Multi-Agent engine...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-slate-950/90 border-t border-slate-800/80 overflow-x-auto flex gap-1.5 no-scrollbar">
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendPrompt(chip)}
              className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-[11px] font-mono text-slate-400 hover:text-cyan-300 border border-slate-800 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-slate-950 border-t border-slate-800">
          <div className="flex items-center gap-2 bg-slate-900 rounded-lg border border-slate-800 px-3 py-1.5 focus-within:border-cyan-500 transition-colors">
            <Terminal className="w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask AURA Copilot (${ROLE_LABELS[activeRole]} context)...`}
              className="flex-1 bg-transparent text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            <button
              onClick={() => handleSendPrompt()}
              disabled={!input.trim() || isLoading}
              className={`p-1.5 rounded-lg transition-colors ${
                input.trim() && !isLoading
                  ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold'
                  : 'text-slate-600 cursor-not-allowed'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

// Local RAG Fallback Response Generator
function generateLocalCopilotResponse(prompt, alert, role) {
  const p = prompt.toLowerCase();

  if (p.includes('station 4') || p.includes('bottleneck') || p.includes('dispenser') || p.includes('paste')) {
    return {
      reply: `**Station 4 Bottleneck Diagnostics (ERR-DISP-402):**\n\n- **Root Cause:** Volumetric dispense flow has surged to **18.4 mL/s (+14.2% drift)** against nominal 14.0 mL/s. Telemetry indicates thermal paste rheology thickening at 19.2°C combined with partial nozzle tip accretion.\n- **Buffer Depletion Countdown:** Current inter-station buffer holds **5 units** (~28 minutes before Line 2 Pack Marriage starvation).\n- **Prescribed Remediation (SOP-TIM-402):** Halt feed, perform 10-minute isopropyl alcohol purge at 3.2 bar backpressure, verify test bead weight.\n- **Trade-Off Decision:** Planned 10-min stop ($21,300) vs. scrap risk ($42,500). Immediate purge within the 28-min buffer window yields net savings of $21,200.`,
      citations: ['SOP-TIM-402 Rev C', 'telemetry_stream.csv (Station 4)', 'production_schedule_buffer.csv'],
      actions: ['Acknowledge Alert', 'Authorize Nozzle Purge', 'Resequence to Line 2B']
    };
  }

  if (p.includes('summarize') || p.includes('disruption') || p.includes('shift')) {
    return {
      reply: `**Shift Disruption Executive Brief:**\n\n1. **Critical Disruption - Line 2 (Pack Marriage):** Station 4 thermal dispenser flow drift (+14.2%). Starvation buffer is at 28 minutes. Scrap exposure: $42,500.\n2. **Critical Safety Interlock - Station 6 (Hi-Pot EOL):** Residual busbar potential measured at 54.2V (E-Stop threshold >50V). Hard interlock engaged; zero scrap risk.\n3. **Degradation Warning - Line 1 (Laser Welding):** Laser protective cover optic temp at 58.4°C (Limit 65.0°C). 42 minutes before focal plane aberration.\n\n**Overall Shift Status:** Output is pacing at 142/160 packs (88.7%). Plant OEE is currently 82.4% (-3.1% vs target).`,
      citations: ['production_schedule_buffer.csv', 'line_hierarchy.csv', 'maintenance_knowledge_base.json'],
      actions: ['Review Station 4', 'Inspect Hi-Pot Interlock', 'Approve Batch Resequencing']
    };
  }

  if (p.includes('trade-off') || p.includes('scrap') || p.includes('financial')) {
    return {
      reply: `**Multi-Agent Trade-Off Matrix for Station 4:**\n\n- **Scenario A (Immediate Maintenance Stop):**\n  - Stop Duration: 10 minutes\n  - Cost of Planned Downtime: $21,300\n  - Scrap Risk: $0 (Buffer absorbs stoppage; Marriage Line does not starve)\n\n- **Scenario B (Run-to-Failure / Continuity):**\n  - Expected Scrap Packs: 3 units ($42,500)\n  - Unplanned Marriage Line Halt: 45+ minutes ($63,900 idle time)\n\n**Recommendation:** Execute immediate nozzle purge now while buffer is at 28 minutes.`,
      citations: ['Financial Risk Model', 'SOP-TIM-402', 'Shift Buffer Pacing'],
      actions: ['Authorize Maintenance Stop', 'Notify Shift Supervisor']
    };
  }

  if (p.includes('safety') || p.includes('e-stop') || p.includes('voltage') || p.includes('hi-pot')) {
    return {
      reply: `**Safety Interlock Mandatory Stop Protocol (SAF-HV-901):**\n\n- **Condition:** Residual busbar voltage after high-potential test measured **54.2V**, violating the OSHA/NFPA 70E safe threshold (<50V).\n- **System Action:** Hardware E-Stop hard-interlock engaged automatically. Station conveyor locked.\n- **Mandatory Procedure (SOP-SAF-901):**\n  1. Do NOT manually bypass safety interlocks.\n  2. Trigger passive bleeding shunt circuit.\n  3. Verify zero potential (<5.0V) using calibrated CAT IV 1000V probe before touching enclosure.`,
      citations: ['NFPA 70E Standard', 'SOP-SAF-901 Rev A', 'telemetry_stream.csv'],
      actions: ['Verify Safe Voltage (<50V)', 'Mark Fixed']
    };
  }

  return {
    reply: `I have analyzed your query in the context of **${role.replace('_', ' ').toUpperCase()}**. \n\nCurrent plant telemetry shows **1 Active Bottleneck on Line 2 (Station 4)** and **1 Safety Interlock on Station 6**. All other stations operate within 3-sigma process limits.\n\nRecommended next step: Execute SOP #44 on Station 4 to restore nominal paste flow before the 28-minute buffer depletes.`,
    citations: ['line_hierarchy.csv', 'telemetry_stream.csv'],
    actions: ['Explain Station 4 Bottleneck', 'Summarize Shift Disruptions']
  };
}
