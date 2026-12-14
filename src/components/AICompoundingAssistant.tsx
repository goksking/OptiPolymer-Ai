import React, { useState } from 'react';
import { usePolymer } from '../context/PolymerContext';
import { Sparkles, Send, Bot, User, RefreshCw } from 'lucide-react';

interface AICompoundingAssistantProps {
  aiAnalysisText: string | null;
  onRefreshAnalysis: () => void;
  isAiLoading: boolean;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_QUESTIONS = [
  "How does SMA reactively compatibilize the SAN matrix and MBS core-shell rubber?",
  "What is the risk if the twin-screw melt temperature exceeds 220°C?",
  "Why is nano-CaCO3 fed at the downstream side-feeder rather than the main hopper?",
  "How should we handle legacy brominated flame retardants (Br-FR) in WEEE rABS?",
];

export const AICompoundingAssistant: React.FC<AICompoundingAssistantProps> = ({
  aiAnalysisText,
  onRefreshAnalysis,
  isAiLoading,
}) => {
  const {
    batchMetrics,
    formulation,
    extrusionProfile,
    predictedProperties,
    batchCode,
    initialIzod,
  } = usePolymer();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello, I am OptiPolymer AI, your senior polymer chemical engineering consultant for GK Polymers. I have analyzed your current batch (${batchCode}, Initial Izod: ${initialIzod} J/m). How can I assist with your formulation chemistry, shear heating mitigation, or twin-screw extrusion parameters?`,
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim() || isSending) return;

    const userMsg: ChatMessage = { role: 'user', content: query };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputQuery('');
    setIsSending(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          context: {
            batch: batchMetrics,
            formulation,
            extrusion: extrusionProfile,
            predicted: predictedProperties,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: data.reply || 'Analysis completed.',
        },
      ]);
    } catch (err: any) {
      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: `Expert note: ${err.message || 'Unable to connect to AI server.'} Based on standard polymer physics: Ensure melt temperature stays strictly below 220°C to protect the polybutadiene rubber phase, and feed MBS core-shell at Zone 4.`,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Comprehensive AI Chemical Engineering Report Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium uppercase tracking-wide">
              <Sparkles className="w-4 h-4" />
              <span>OptiPolymer Chemical Engineering Report</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">Problem Statement 04 Diagnosis</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">
              Deep Degradation Physics & Compounding Synthesis Report
            </h3>
          </div>

          <button
            onClick={onRefreshAnalysis}
            disabled={isAiLoading}
            className="px-3.5 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 hover:bg-cyan-900/60 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50 self-start md:self-auto active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
            <span>{isAiLoading ? 'Synthesizing...' : 'Regenerate Report'}</span>
          </button>
        </div>

        {/* AI Analysis Display */}
        <div className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-5 text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line space-y-3">
          {aiAnalysisText ? (
            aiAnalysisText
          ) : (
            <div className="flex items-center gap-2 text-slate-400">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>Click "Regenerate Report" or "AI Diagnostics" to generate a complete molecular & extrusion synthesis report for this lot.</span>
            </div>
          )}
        </div>
      </div>

      {/* Interactive AI Chat Console */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Ask OptiPolymer AI Engineer
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Lot #{batchCode} Context Active
          </span>
        </div>

        {/* Quick Questions */}
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="text-left text-[11px] font-medium text-slate-300 bg-slate-950 hover:bg-slate-800/80 hover:text-white border border-slate-800 rounded-lg px-3 py-1.5 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Thread */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 min-h-[220px] max-h-[360px] overflow-y-auto space-y-3">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 text-xs ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-6 h-6 rounded-md bg-cyan-950 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-xl px-4 py-2.5 leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-cyan-500 text-slate-950 font-medium'
                    : 'bg-slate-900 border border-slate-800 text-slate-200'
                }`}
              >
                {msg.content}
              </div>

              {msg.role === 'user' && (
                <div className="w-6 h-6 rounded-md bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
          {isSending && (
            <div className="flex gap-3 text-xs justify-start">
              <div className="w-6 h-6 rounded-md bg-cyan-950 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 animate-spin" />
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-400 italic">
                OptiPolymer AI is reasoning over polymer degradation kinetics...
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="flex gap-2">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask about MBS core-shell dispersion, vacuum venting, flame retardants, or barrel profiles..."
            className="flex-1 bg-slate-950 border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={isSending || !inputQuery.trim()}
            className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};
