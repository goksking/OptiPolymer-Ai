import React from 'react';
import { usePolymer } from '../context/PolymerContext';
import { Activity, ShieldAlert, Cpu, Droplets, ArrowRight, Sparkles } from 'lucide-react';

interface DegradationAnalysisCardProps {
  onJumpToOptimizer: () => void;
}

export const DegradationAnalysisCard: React.FC<DegradationAnalysisCardProps> = ({
  onJumpToOptimizer,
}) => {
  const {
    initialIzod,
    initialMfi,
    moisture,
    targetIzod,
    degradationAnalysis,
  } = usePolymer();

  const izodDeficit = Math.max(0, targetIzod - initialIzod);
  const isMfiHigh = initialMfi > 20.0;
  const isMoistureHigh = moisture > 0.5;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium uppercase tracking-wide">
            <Activity className="w-4 h-4" />
            <span>Root-Cause Degradation Diagnostic</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 font-mono">ASTM D256 / ISO 180 Analysis</span>
          </div>
          <h3 className="text-lg font-bold text-white mt-1">
            Polymer Degradation Mechanisms & Kinematic Assessment
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[11px] text-slate-400">Target Deficit</div>
            <div className="text-base font-mono font-bold text-rose-400">
              -{izodDeficit.toFixed(1)} J/m ({degradationAnalysis.pbDegradationPercent}%)
            </div>
          </div>
          <button
            onClick={onJumpToOptimizer}
            className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors flex items-center gap-1 shrink-0 active:scale-95"
          >
            <span>Solve Recipe</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Degradation Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* PB Rubber Degradation Card */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Rubber Phase Loss</span>
            </div>
            <span className="text-xs font-mono font-bold text-rose-400">
              {degradationAnalysis.pbDegradationPercent}% Loss
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Polybutadiene (PB) rubber phase photo/thermal oxidation and cross-linking prevent rubber cavitation during impact loading, dropping Izod from baseline {targetIzod} J/m down to {initialIzod} J/m.
          </p>

          <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
            <span className="text-cyan-400 font-medium">Countermeasure:</span> Dosing Core-Shell MBS (3.0%–10.0% wt.) via Zone 4 side feeder.
          </div>
        </div>

        {/* SAN Matrix Chain Scission Card */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>SAN Matrix Scission</span>
            </div>
            <span className={`text-xs font-mono font-bold ${isMfiHigh ? 'text-amber-400' : 'text-emerald-400'}`}>
              MFI {initialMfi} g/10min
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {isMfiHigh ? (
              <>
                MFI &gt; 20 g/10min indicates severe SAN matrix molecular weight chain scission, reducing melt strength and interfacial adhesion with the rubber phase.
              </>
            ) : (
              <>
                MFI is within acceptable range ({initialMfi} g/10min). Mild matrix chain scission detected; manageable with lower SMA chain extender dosing.
              </>
            )}
          </p>

          <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
            <span className="text-cyan-400 font-medium">Countermeasure:</span> Reactive SMA/SAN-g-GMA chain extension (0.5%–2.0% wt.).
          </div>
        </div>

        {/* Moisture & Thermal Oxidation Card */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span>Volatiles & Oxidation</span>
            </div>
            <span className={`text-xs font-mono font-bold ${isMoistureHigh ? 'text-cyan-400' : 'text-slate-400'}`}>
              {moisture}% H₂O
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {isMoistureHigh ? (
              <>
                Moisture &gt; 0.5% triggers hydrolytic degradation and foaming if unvented. Requires high-vacuum degassing at &le; 50 mbar absolute.
              </>
            ) : (
              <>
                Moisture is low ({moisture}%). Standard degassing at 80-100 mbar is sufficient to pull residual volatiles.
              </>
            )}
          </p>

          <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
            <span className="text-cyan-400 font-medium">Countermeasure:</span> 0.3% Primary/Secondary Antioxidant (AO-1010/168) + High Vacuum.
          </div>
        </div>
      </div>

      {/* Chemical Engineering Rationale Box */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-4 text-xs space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold">
          <Sparkles className="w-4 h-4" />
          <span>OptiPolymer AI Compounding Physics & Synergistic Toughening Model</span>
        </div>
        <p className="text-slate-300 leading-relaxed">
          The Izod impact strength of recycled ABS is governed by Wu’s matrix ligament thickness model:
          <span className="font-mono text-cyan-300 bg-slate-900 px-1.5 py-0.5 rounded mx-1">
            τ = d · [(π / 6φ)^(1/3) - 1] &lt; τ_crit
          </span>
          where core-shell MBS introduces uniform sub-micron elastomeric particles (d ≈ 180nm) that cavitate under triaxial tensile stress at the notch tip. Adding surface-treated nano-CaCO₃ (1.0%–5.0%) provides rigid particle debonding that initiates massive SAN matrix shear yielding without sacrificing heat deflection temperature (HDT), while significantly reducing masterbatch blend cost.
        </p>
      </div>
    </div>
  );
};
