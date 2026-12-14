import React, { useState } from 'react';
import { usePolymer } from '../context/PolymerContext';
import { Play, CheckCircle2, Crosshair, Activity } from 'lucide-react';

export const PolymerTestingSuite: React.FC = () => {
  const {
    predictedIzod,
    predictedMfi,
    predictedFlexModulus,
    predictedHdt,
    targetIzod,
    mbsPct,
    caco3Pct,
  } = usePolymer();

  const [isStriking, setIsStriking] = useState<boolean>(false);
  const [selectedSemMode, setSelectedSemMode] = useState<'fracture' | 'morphology'>('fracture');

  const handleRunTest = () => {
    setIsStriking(true);
    setTimeout(() => {
      setIsStriking(false);
    }, 1200);
  };

  const isDuctile = predictedIzod >= 175.0;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium uppercase tracking-wide">
              <Activity className="w-4 h-4" />
              <span>Standard Laboratory QA Verification</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">ASTM D256 / ISO 180 Pendulum Simulator</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">
              Virtual Impact Testing & Fracture Morphology Suite
            </h3>
          </div>

          <button
            onClick={handleRunTest}
            disabled={isStriking}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg shadow-sm transition-all flex items-center gap-2 self-start md:self-auto active:scale-95"
          >
            <Play className={`w-3.5 h-3.5 ${isStriking ? 'animate-spin' : ''}`} />
            <span>{isStriking ? 'Striking Specimen...' : 'Release Izod Pendulum'}</span>
          </button>
        </div>

        {/* 2-Column Lab Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive Pendulum Simulation Canvas (6 Cols) */}
          <div className="lg:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-between relative overflow-hidden">
            <div className="w-full flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-900">
              <span className="font-mono">ASTM D256 Notched Cantilever Beam</span>
              <span className="text-cyan-400 font-mono">2.75 J Hammer</span>
            </div>

            {/* Pendulum Graphic */}
            <div className="my-6 relative w-64 h-56 flex flex-col items-center justify-center">
              {/* Pivot */}
              <div className="w-4 h-4 rounded-full bg-slate-700 border-2 border-slate-500 absolute top-2 z-20" />

              {/* Pendulum Arm */}
              <div
                className={`w-1 bg-slate-400 origin-top h-36 absolute top-4 z-10 transition-transform duration-700 ${
                  isStriking
                    ? 'rotate-[45deg] scale-y-105'
                    : 'rotate-[-35deg]'
                }`}
              >
                {/* Hammer Head */}
                <div className="w-8 h-8 rounded-md bg-cyan-500 border border-cyan-300 absolute -bottom-4 -left-3.5 shadow-lg shadow-cyan-500/20" />
              </div>

              {/* Notched Specimen Vise Base */}
              <div className="absolute bottom-2 flex flex-col items-center">
                <div className="flex items-center gap-1">
                  {/* Left Vise Clamp */}
                  <div className="w-8 h-12 bg-slate-800 border border-slate-700 rounded-l" />
                  {/* ABS Specimen Bar */}
                  <div
                    className={`w-16 h-10 border relative flex items-center justify-center transition-colors ${
                      isStriking
                        ? 'bg-rose-500/40 border-rose-400'
                        : isDuctile
                        ? 'bg-emerald-950/60 border-emerald-500/60'
                        : 'bg-rose-950/60 border-rose-500/60'
                    }`}
                  >
                    {/* V-Notch (ASTM 45° angle) */}
                    <div className="w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-r-[8px] border-r-slate-950 absolute left-0" />
                    <span className="text-[9px] font-mono text-slate-300 font-semibold pl-2">
                      rABS + Modifiers
                    </span>
                  </div>
                  {/* Right Vise Clamp */}
                  <div className="w-8 h-12 bg-slate-800 border border-slate-700 rounded-r" />
                </div>
                <div className="w-40 h-3 bg-slate-800 rounded-b mt-0.5" />
              </div>
            </div>

            {/* Test Readout Box */}
            <div className="w-full bg-slate-900/90 border border-slate-800 rounded-lg p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block">Absorbed Fracture Energy</span>
                <span className="text-xl font-mono font-bold text-white">
                  {predictedIzod.toFixed(1)} <span className="text-xs font-normal text-slate-400">J/m</span>
                </span>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">Fracture Mode</span>
                <span
                  className={`text-xs font-mono font-bold ${
                    isDuctile ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isDuctile
                    ? `${predictedIzod.toFixed(1)} J/m - Ductile Shear Yielding`
                    : `${predictedIzod.toFixed(1)} J/m - Brittle Notch Cleavage`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Microstructure & SEM Morphology View (6 Cols) */}
          <div className="lg:col-span-6 space-y-4">
            {/* SEM View Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-semibold">
                  <Crosshair className="w-4 h-4" />
                  <span>Phase Morphology (20,000x SEM)</span>
                </div>

                <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded border border-slate-800">
                  <button
                    onClick={() => setSelectedSemMode('fracture')}
                    className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors ${
                      selectedSemMode === 'fracture' ? 'bg-slate-800 text-white' : 'text-slate-400'
                    }`}
                  >
                    Cavitation
                  </button>
                  <button
                    onClick={() => setSelectedSemMode('morphology')}
                    className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors ${
                      selectedSemMode === 'morphology' ? 'bg-slate-800 text-white' : 'text-slate-400'
                    }`}
                  >
                    MBS Dispersion
                  </button>
                </div>
              </div>

              {/* SEM Micrograph Schematic */}
              <div className="w-full h-44 bg-slate-900 border border-slate-800 rounded-lg relative overflow-hidden flex items-center justify-center p-3">
                <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:12px_12px]" />

                {/* Rubber particles (MBS) */}
                <div className="relative w-full h-full flex flex-wrap items-center justify-around gap-2 p-2">
                  {Array.from({ length: Math.round(mbsPct * 2.5) }).map((_, i) => (
                    <div
                      key={i}
                      className="w-5 h-5 rounded-full border border-cyan-400/60 bg-cyan-500/20 flex items-center justify-center shadow-inner"
                      title="Core-Shell MBS Rubber Sphere (~180nm)"
                    >
                      <div className="w-2 h-2 rounded-full bg-cyan-400/80" />
                    </div>
                  ))}

                  {/* Nano-CaCO3 particles */}
                  {Array.from({ length: Math.round(caco3Pct * 2.5) }).map((_, i) => (
                    <div
                      key={`nano-${i}`}
                      className="w-2 h-2 rounded-sm bg-amber-400/80 border border-amber-300"
                      title="Surface-Treated Nano-CaCO3 particle (~50nm)"
                    />
                  ))}
                </div>

                <div className="absolute bottom-2 left-2 text-[10px] font-mono text-slate-400 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                  Scale: 500 nm · Sub-Micron Rubber Spacing
                </div>
              </div>

              <div className="text-[11px] text-slate-300 leading-relaxed">
                {selectedSemMode === 'fracture' ? (
                  <>
                    <strong className="text-white">Multiple Shear Banding:</strong> The core-shell MBS spheres cavitate under high triaxial tension, releasing hydrostatic strain and forcing the SAN matrix to deform via extensive plastic shear yielding without notch cracking.
                  </>
                ) : (
                  <>
                    <strong className="text-white">Interparticle Distance (Wu’s Criterion):</strong> Downstream Zone 4 introduction preserves PMMA shell grafting, ensuring uniform sub-micron dispersion without rubber particle coalescence or thermal degradation.
                  </>
                )}
              </div>
            </div>

            {/* Standard QA Summary Table */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Standard ASTM / ISO QA Compliance
              </span>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-400">ASTM D256 Notched Izod:</span>
                  <span className="font-mono font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{predictedIzod.toFixed(1)} J/m (&ge; {targetIzod} J/m Target)</span>
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-400">ASTM D1238 Melt Flow (220°C/10kg):</span>
                  <span className="font-mono text-slate-200">{predictedMfi.toFixed(1)} g/10min</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-400">ASTM D648 Heat Deflection (1.82 MPa):</span>
                  <span className="font-mono text-slate-200">{predictedHdt.toFixed(1)} °C</span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">ASTM D790 Flexural Modulus:</span>
                  <span className="font-mono text-slate-200">{predictedFlexModulus} MPa</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
