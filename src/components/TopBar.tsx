import React from 'react';
import { usePolymer } from '../context/PolymerContext';
import { Layers, FileSpreadsheet, Sparkles } from 'lucide-react';

interface TopBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenBatchTicket: () => void;
  onRunAiDiagnostics: () => void;
  isAiLoading: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  setActiveTab,
  onOpenBatchTicket,
  onRunAiDiagnostics,
  isAiLoading,
}) => {
  const { batchCode, isFullyCompliant, finalCostPerKg, savingsPctVsVirgin } = usePolymer();

  const navItems = [
    { id: 'custom-solver', label: '00. Custom Solver' },
    { id: 'diagnostic', label: '01. Batch Diagnostics' },
    { id: 'optimizer', label: '02. Formulation Optimizer' },
    { id: 'extrusion', label: '03. Twin-Screw Extrusion' },
    { id: 'testing', label: '04. Virtual Testing Lab' },
    { id: 'ai-consultant', label: '05. AI Engineer' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3.5 flex items-center justify-between transition-colors">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
          <Layers className="w-4 h-4" />
        </div>
        <div>
          <a href="#" className="text-base lg:text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <span>OptiPolymer AI</span>
            <span className="text-xs font-normal text-slate-400 hidden sm:inline">GK Polymers Decision Support</span>
          </a>
        </div>
      </div>

      {/* Zone 2: Clean text navigation links */}
      <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Primary action buttons & Live Status */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Live Cost & Compliance Badge in Header */}
        <div className="hidden xl:flex items-center gap-2 text-xs font-mono px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg">
          <span className="text-slate-400">${finalCostPerKg.toFixed(3)}/kg</span>
          <span className="text-slate-600">·</span>
          <span className={isFullyCompliant ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
            {isFullyCompliant ? '● PASS' : '▲ OUT'}
          </span>
        </div>

        <button
          onClick={onRunAiDiagnostics}
          disabled={isAiLoading}
          className="px-3 py-1.5 text-xs font-medium text-cyan-200 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 hover:border-cyan-400 transition-all flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : 'text-cyan-400'}`} />
          <span>{isAiLoading ? 'Analyzing...' : 'AI Diagnostics'}</span>
        </button>

        <button
          onClick={onOpenBatchTicket}
          className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-all flex items-center gap-1.5 whitespace-nowrap active:scale-95"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Batch Ticket (TDS)</span>
        </button>
      </div>
    </header>
  );
};
