import React, { useState, useEffect, useRef } from 'react';
import { useAlert } from '../context/AlertContext';
import { useRole, ROLES } from '../context/RoleContext';
import { api } from '../services/api';
import { 
  X, 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Terminal, 
  CheckCircle2, 
  ArrowRight, 
  Layers, 
  ShieldAlert, 
  FileText,
  RotateCcw
} from 'lucide-react';

export const CopilotDrawer = () => {
  const { 
    copilotOpen, 
    setCopilotOpen, 
    copilotInitialPrompt, 
    activeAlert, 
    openEscalationModal, 
    setResequenceModalOpen,
    rebalanceShift
  } = useAlert();

  const { currentRole } = useRole();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'msg-init-1',
      sender: 'assistant',
      text: `### 🤖 AURA Copilot Initialized
SCADA telemetry ingested for **EV Gigafactory 1**. Grounded on real-time line metrics, active disruptions, and OEM maintenance SOPs.

How can I assist your operational decisions this shift?`,
      timestamp: '13:00:00',
      recommendations: [
        'Summarize shift financial risks',
        'Why is Station 4 drifting?',
        'How to prevent Line 2 starvation?'
      ]
    }
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  // Pre-fill prompt if triggered with context
  useEffect(() => {
    if (copilotInitialPrompt && copilotOpen) {
      handleSend(copilotInitialPrompt);
    }
  }, [copilotInitialPrompt, copilotOpen]);

  // Role-specific suggested prompt chips
  const rolePrompts = {
    [ROLES.PLANT_MANAGER]: [
      'Summarize shift financial risks',
      'What is the batch resequencing trade-off?',
      'Forecast Line 2 delivery SLA impact'
    ],
    [ROLES.SHIFT_SUPERVISOR]: [
      'Why is Station 4 starving Pack Marriage?',
      'Calculate buffer runout at current takt',
      'Suggest shift line-balancing adjustment'
    ],
    [ROLES.MAINTENANCE_TECH]: [
      'Explain ERR-DISP-402 root cause',
      'Walk me through nozzle flush SOP',
      'Check pressure gauge G-2 specifications'
    ]
  };

  const currentPrompts = rolePrompts[currentRole] || rolePrompts[ROLES.PLANT_MANAGER];

  // Streaming response simulation
  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || isStreaming) return;

    setInput('');
    const userMsgId = 'usr-' + Date.now();
    const newMsg = {
      id: userMsgId,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false })
    };

    setMessages(prev => [...prev, newMsg]);
    setIsStreaming(true);

    try {
      // Query mock service
      const res = await api.queryCopilot(query, currentRole, activeAlert);
      
      // Simulate progressive typing / streaming chunk delivery
      const fullAnswer = res.answer;
      const botMsgId = 'bot-' + Date.now();

      // Placeholder bot message
      setMessages(prev => [
        ...prev,
        {
          id: botMsgId,
          sender: 'assistant',
          text: '',
          timestamp: res.timestamp,
          recommendations: res.recommendations || []
        }
      ]);

      let index = 0;
      const chunkSize = 8;
      const interval = setInterval(() => {
        index += chunkSize;
        if (index >= fullAnswer.length) {
          setMessages(prev => 
            prev.map(m => m.id === botMsgId ? { ...m, text: fullAnswer } : m)
          );
          clearInterval(interval);
          setIsStreaming(false);
        } else {
          setMessages(prev => 
            prev.map(m => m.id === botMsgId ? { ...m, text: fullAnswer.slice(0, index) + ' ▍' } : m)
          );
        }
      }, 15);

    } catch (err) {
      console.error(err);
      setIsStreaming(false);
    }
  };

  if (!copilotOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] lg:w-[520px] bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
      
      {/* Drawer Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Sparkles className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100 font-sans">
                AURA Industrial Copilot
              </h3>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                RAG v3.4
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Grounding: SCADA Telemetry • SOP-TIM-402 • Line 2
            </p>
          </div>
        </div>

        <button
          onClick={() => setCopilotOpen(false)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Close Copilot Drawer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Suggested Chips */}
      <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800/80">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1.5 font-semibold">
          Recommended Role Prompts
        </span>
        <div className="flex flex-wrap gap-1.5">
          {currentPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              disabled={isStreaming}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 hover:text-cyan-300 border border-slate-700/60 hover:border-cyan-500/40 transition-all text-left disabled:opacity-50"
            >
              + {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div 
              key={msg.id} 
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-md bg-cyan-950 border border-cyan-800/80 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-cyan-400" />
                </div>
              )}

              <div className={`max-w-[85%] rounded-lg p-3 text-xs leading-relaxed ${
                isUser 
                  ? 'bg-cyan-600/20 text-cyan-100 border border-cyan-500/30' 
                  : 'bg-slate-950/80 text-slate-200 border border-slate-800'
              }`}>
                {/* Message Header */}
                <div className="flex items-center justify-between gap-2 mb-1 text-[10px] font-mono text-slate-400">
                  <span>{isUser ? 'You' : 'AURA Copilot (Industrial LLM)'}</span>
                  <span>{msg.timestamp}</span>
                </div>

                {/* Markdown text representation */}
                <div className="space-y-1.5 whitespace-pre-wrap font-sans text-xs">
                  {msg.text.split('\n').map((line, idx) => {
                    if (line.startsWith('### ')) {
                      return <h5 key={idx} className="font-bold text-sm text-cyan-300 mt-2 mb-1">{line.replace('### ', '')}</h5>;
                    }
                    if (line.startsWith('- ')) {
                      return (
                        <div key={idx} className="flex items-start gap-1.5 ml-1">
                          <span className="text-cyan-400 mt-1">•</span>
                          <span>{line.replace('- ', '')}</span>
                        </div>
                      );
                    }
                    if (line.match(/^\d+\.\s/)) {
                      return (
                        <div key={idx} className="flex items-start gap-1.5 ml-1">
                          <span className="text-purple-400 font-mono font-bold">{line.match(/^\d+\./)[0]}</span>
                          <span>{line.replace(/^\d+\.\s/, '')}</span>
                        </div>
                      );
                    }
                    return <p key={idx}>{line}</p>;
                  })}
                </div>

                {/* Recommendations actions */}
                {msg.recommendations && msg.recommendations.length > 0 && !isStreaming && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block mb-1">
                      Direct SCADA Actions:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.recommendations.map((rec, rIdx) => (
                        <button
                          key={rIdx}
                          onClick={() => {
                            if (rec.includes('Resequencing')) {
                              setResequenceModalOpen(true);
                            } else if (rec.includes('Pacing') || rec.includes('Balance')) {
                              rebalanceShift('line-2', 'dynamic_pacing');
                            } else if (rec.includes('Escalate')) {
                              openEscalationModal(activeAlert);
                            } else {
                              handleSend(rec);
                            }
                          }}
                          className="px-2 py-1 rounded bg-slate-900 hover:bg-cyan-950 text-cyan-300 border border-slate-700 hover:border-cyan-600 text-[10px] font-mono flex items-center gap-1 transition-colors"
                        >
                          <ArrowRight className="w-2.5 h-2.5" />
                          {rec}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Drawer Input */}
      <div className="p-3 bg-slate-950 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
            placeholder="Ask about root cause, buffer physics, or SOP execution..."
            className="flex-1 bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-sans"
          />

          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="p-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:hover:bg-cyan-600 text-white transition-colors"
            title="Send query to Copilot"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-2 px-1">
          <span>Model: SCADA-Industrial-3.4</span>
          <span>Latency: ~180ms</span>
        </div>
      </div>
    </div>
  );
};
