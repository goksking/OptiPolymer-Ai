import React, { useState, useRef, useEffect } from 'react';
import { usePolymer } from '../context/PolymerContext';
import { Sparkles, Send, Bot, User, RefreshCw, Trash2, AlertCircle } from 'lucide-react';

interface AICompoundingAssistantProps {
  aiAnalysisText: string | null;
  onRefreshAnalysis: () => void;
  isAiLoading: boolean;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

const QUICK_QUESTIONS = [
  'How does SMA reactively compatibilize the SAN matrix and MBS core-shell rubber?',
  'What is the risk if the twin-screw melt temperature exceeds 220°C?',
  'Why is nano-CaCO3 fed at the downstream side-feeder rather than the main hopper?',
  'How do I use this app to optimize a new batch?',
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

  const initialGreeting: ChatMessage = {
    role: 'assistant',
    content: `Hi! I'm OptiPolymer AI. Ask me anything—whether it's a quick general question, help using this dashboard, or deep technical advice on your current batch (${batchCode}, Initial Izod: ${initialIzod} J/m).`,
  };

  const [messages, setMessages] = useState<ChatMessage[]>([initialGreeting]);
  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  const handleClearChat = () => {
    if (isSending) return;
    setMessages([initialGreeting]);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? inputQuery).trim();
    if (!query || isSending) return;

    const userMsg: ChatMessage = { role: 'user', content: query };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputQuery('');
    setIsSending(true);

    // Send only non-error messages to the API for clean conversation context
    const payloadMessages = updatedMessages
      .filter((m) => !m.isError)
      .map(({ role, content }) => ({ role, content }));

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          context: {
            batch: batchMetrics,
            formulation,
            extrusion: extrusionProfile,
            predicted: predictedProperties,
          },
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }

      if (!data.reply) {
        throw new Error('The assistant returned an empty reply. Please try again.');
      }

      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: data.reply,
        },
      ]);
    } catch (err: any) {
      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: err?.message || 'Unable to reach the assistant right now. Please try again.',
          isError: true,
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
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Ask OptiPolymer AI
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              Lot #{batchCode} Linked
            </span>
            <button
              onClick={handleClearChat}
              disabled={isSending || messages.length <= 1}
              className="px-2.5 py-1 text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 disabled:opacity-40 rounded-md transition-colors flex items-center gap-1"
              title="Clear conversation"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Quick Questions */}
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              disabled={isSending}
              className="text-left text-[11px] font-medium text-slate-300 bg-slate-950 hover:bg-slate-800/80 hover:text-white border border-slate-800 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Thread */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 min-h-[240px] max-h-[380px] overflow-y-auto space-y-3">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 text-xs ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div
                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                    msg.isError
                      ? 'bg-rose-950/80 border-rose-500/40 text-rose-400'
                      : 'bg-cyan-950 border-cyan-500/40 text-cyan-400'
                  }`}
                >
                  {msg.isError ? (
                    <AlertCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === 'user'
                    ? 'bg-cyan-500 text-slate-950 font-medium'
                    : msg.isError
                    ? 'bg-rose-950/50 border border-rose-500/40 text-rose-200'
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
                <Bot className="w-3.5 h-3.5 animate-pulse" />
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-400 italic">
                Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="flex gap-2">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Ask anything — a quick question, app help, or details about your rABS batch..."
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
