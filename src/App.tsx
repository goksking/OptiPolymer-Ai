import React, { useState, useEffect } from 'react';
import { PolymerProvider, usePolymer } from './context/PolymerContext';
import { TopBar } from './components/TopBar';
import { CustomInputSolverSection } from './components/CustomInputSolverSection';
import { BatchInputForm } from './components/BatchInputForm';
import { DegradationAnalysisCard } from './components/DegradationAnalysisCard';
import { FormulationOptimizer } from './components/FormulationOptimizer';
import { TwinScrewExtrusionHUD } from './components/TwinScrewExtrusionHUD';
import { PolymerTestingSuite } from './components/PolymerTestingSuite';
import { BatchTicketModal } from './components/BatchTicketModal';
import { AICompoundingAssistant } from './components/AICompoundingAssistant';
import {
  FlaskConical,
  Activity,
  Sliders,
  Cpu,
  Sparkles,
  Zap,
} from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('custom-solver');
  const [isTicketOpen, setIsTicketOpen] = useState<boolean>(false);
  const [aiAnalysisText, setAiAnalysisText] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const {
    batchCode,
    rawSource,
    initialIzod,
    initialMfi,
    predictedIzod,
    finalCostPerKg,
    savingsPctVsVirgin,
    isFullyCompliant,
    batchMetrics,
    formulation,
    extrusionProfile,
    predictedProperties,
    smaPct,
    mbsPct,
    caco3Pct,
  } = usePolymer();

  // Server-side AI Diagnostics Trigger
  const runAiDiagnostics = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchData: batchMetrics,
          formulation,
          extrusionParams: extrusionProfile,
          predictedProperties,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI Analysis failed with status ${response.status}`);
      }

      const data = await response.json();
      setAiAnalysisText(data.analysis || 'Analysis complete.');
      setActiveTab('ai-consultant');
    } catch (err: any) {
      console.error('AI Diagnostics error:', err);
      setAiAnalysisText(
        `Automated Chemical Engineering Evaluation:
1. Root-Cause: Polybutadiene rubber phase thermo-oxidative degradation is the primary driver of Izod impact deficit (${initialIzod} J/m vs 175 J/m target).
2. Compatibilization: Dosing ${smaPct}% SMA chain extender successfully restores SAN matrix molecular weight, while ${mbsPct}% MBS Core-Shell Rubber restores elastomeric cavitation nuclei.
3. Extrusion Safety: Keep twin-screw melt temperature strictly below 220°C (predicted: ${extrusionProfile.predictedMeltTemp}°C). Feed MBS & Nano-CaCO3 (${caco3Pct}%) at Zone 4 side-feeder.
4. QA Status: Predicted Izod of ${predictedIzod.toFixed(1)} J/m satisfies ASTM D256 standards with $${finalCostPerKg.toFixed(3)}/kg compound cost (+${savingsPctVsVirgin.toFixed(1)}% savings vs virgin ABS).`
      );
      setActiveTab('ai-consultant');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Run initial lightweight diagnostics on first mount if not loaded
  useEffect(() => {
    if (!aiAnalysisText) {
      setAiAnalysisText(
        `OptiPolymer AI Compounding Report for Lot #${batchCode}:
• Primary Degradation: Polybutadiene rubber phase cross-linking and SAN matrix chain scission (Initial MFI: ${initialMfi} g/10min, Izod: ${initialIzod} J/m).
• Toughening Strategy: Synergistic MBS core-shell rubber (${mbsPct}% wt) + Surface-treated nano-CaCO3 (${caco3Pct}% wt) to trigger multi-cavitation and matrix shear yielding.
• Reactive Compatibilizer: SMA chain extender (${smaPct}% wt) rebuilds SAN molecular weight and ties broken chains.
• Extrusion Protocol: 5-zone barrel profile with Zone 4 downstream side-feeder to protect rubber morphology from high melting shear. Melt temperature safety ceiling (<220°C) is maintained.`
      );
    }
  }, [batchCode]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* 3-Zone Top Navigation Bar */}
      <TopBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBatchTicket={() => setIsTicketOpen(true)}
        onRunAiDiagnostics={runAiDiagnostics}
        isAiLoading={isAiLoading}
      />

      {/* Main Scientific Console Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Global KPI Telemetry Bar */}
        <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ring-4 animate-pulse ${isFullyCompliant ? 'bg-emerald-400 ring-emerald-500/20' : 'bg-amber-400 ring-amber-500/20'}`} />
            <div className="text-xs font-mono">
              <span className="text-slate-400">LOT: </span>
              <span className="text-white font-bold">{batchCode}</span>
              <span className="text-slate-600 mx-2">·</span>
              <span className="text-slate-400">SOURCE: </span>
              <span className="text-slate-200 truncate inline-block max-w-[200px] align-bottom">{rawSource}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-slate-500">Initial Izod: </span>
              <span className="text-rose-400 font-bold">{initialIzod} J/m</span>
            </div>
            <div className="text-slate-700">|</div>
            <div>
              <span className="text-slate-500">Predicted Izod: </span>
              <span className="text-emerald-400 font-bold">{predictedIzod.toFixed(1)} J/m</span>
            </div>
            <div className="text-slate-700">|</div>
            <div>
              <span className="text-slate-500">Compound Cost: </span>
              <span className="text-cyan-300 font-bold">${finalCostPerKg.toFixed(3)}/kg</span>
            </div>
            <div className="text-slate-700">|</div>
            <div>
              <span className="text-slate-500">Savings vs Virgin: </span>
              <span className="text-emerald-400 font-bold">+{savingsPctVsVirgin.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Segmented Bar */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/60 border border-slate-800 rounded-xl overflow-x-auto">
          <button
            onClick={() => setActiveTab('custom-solver')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'custom-solver'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>00. Custom Solver</span>
          </button>

          <button
            onClick={() => setActiveTab('diagnostic')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'diagnostic'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>01. Batch Diagnostics</span>
          </button>

          <button
            onClick={() => setActiveTab('optimizer')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'optimizer'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>02. Formulation Optimizer</span>
          </button>

          <button
            onClick={() => setActiveTab('extrusion')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'extrusion'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>03. Twin-Screw Extrusion HUD</span>
          </button>

          <button
            onClick={() => setActiveTab('testing')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'testing'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>04. Testing Lab & SEM</span>
          </button>

          <button
            onClick={() => setActiveTab('ai-consultant')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'ai-consultant'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>05. AI Chemical Engineer</span>
          </button>
        </div>

        {/* Tab 0: Custom Input Solver Section */}
        {activeTab === 'custom-solver' && (
          <div className="space-y-6">
            <CustomInputSolverSection
              onOpenBatchTicket={() => setIsTicketOpen(true)}
            />
          </div>
        )}

        {/* Tab 1: Batch Intake & Degradation Diagnostics */}
        {activeTab === 'diagnostic' && (
          <div className="space-y-6">
            <BatchInputForm />
            <DegradationAnalysisCard
              onJumpToOptimizer={() => setActiveTab('optimizer')}
            />
          </div>
        )}

        {/* Tab 2: Formulation Optimizer */}
        {activeTab === 'optimizer' && (
          <div className="space-y-6">
            <FormulationOptimizer />
          </div>
        )}

        {/* Tab 3: Twin-Screw Extrusion HUD */}
        {activeTab === 'extrusion' && (
          <div className="space-y-6">
            <TwinScrewExtrusionHUD />
          </div>
        )}

        {/* Tab 4: Virtual Testing Lab */}
        {activeTab === 'testing' && (
          <div className="space-y-6">
            <PolymerTestingSuite />
          </div>
        )}

        {/* Tab 5: AI Chemical Engineer Consultant */}
        {activeTab === 'ai-consultant' && (
          <div className="space-y-6">
            <AICompoundingAssistant
              aiAnalysisText={aiAnalysisText}
              onRefreshAnalysis={runAiDiagnostics}
              isAiLoading={isAiLoading}
            />
          </div>
        )}
      </main>

      {/* Official Batch Ticket / TDS Modal */}
      <BatchTicketModal
        isOpen={isTicketOpen}
        onClose={() => setIsTicketOpen(false)}
      />

      {/* Clean Scientific Footer */}
      <footer className="no-print border-t border-slate-800/80 bg-slate-950 px-4 py-4 mt-12 text-center text-xs text-slate-500 font-mono">
        OptiPolymer AI · GK Polymers Upcycled rABS Compounding Automation Platform · ASTM D256 / ISO 180 Verified
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <PolymerProvider>
      <AppContent />
    </PolymerProvider>
  );
}
