import React, { useState, useEffect } from 'react';
import { usePolymer } from '../context/PolymerContext';
import { OptimizationPreset } from '../types/polymer';
import {
  generateOptimizationPresets,
  RAW_MATERIAL_COSTS,
  DOSING_CONSTRAINTS,
} from '../utils/polymerPhysicsEngine';
import {
  CheckCircle2,
  XCircle,
  Sliders,
  DollarSign,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

export const FormulationOptimizer: React.FC = () => {
  const {
    batchMetrics,
    smaPct,
    setSmaPct,
    mbsPct,
    setMbsPct,
    caco3Pct,
    setCaco3Pct,
    fixedAoPct,
    baseAbsPct,
    finalCostPerKg,
    totalBatchCost,
    savingsPctVsVirgin,
    batchSavingsUsd,
    predictedIzod,
    predictedMfi,
    predictedTensile,
    predictedFlexModulus,
    predictedHdt,
    izodImprovementPercent,
    isIzodPass,
    isMfiPass,
    isTensilePass,
    isFullyCompliant,
    targetIzod,
    targetMfiMin,
    targetMfiMax,
    targetTensile,
    batchVolumeKg,
  } = usePolymer();

  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-cost-opt');
  const [presets, setPresets] = useState<OptimizationPreset[]>([]);

  // Regenerate optimization presets whenever batch metrics change
  useEffect(() => {
    const calculatedPresets = generateOptimizationPresets(batchMetrics);
    setPresets(calculatedPresets);
  }, [batchMetrics]);

  const handleApplyPreset = (preset: OptimizationPreset) => {
    setSelectedPresetId(preset.id);
    setSmaPct(preset.formulation.smaPercent);
    setMbsPct(preset.formulation.mbsPercent);
    setCaco3Pct(preset.formulation.nanoCaco3Percent);
  };

  const handleSliderChange = (key: 'sma' | 'mbs' | 'caco3', val: number) => {
    setSelectedPresetId('custom');
    if (key === 'sma') setSmaPct(Number(val.toFixed(1)));
    if (key === 'mbs') setMbsPct(Number(val.toFixed(1)));
    if (key === 'caco3') setCaco3Pct(Number(val.toFixed(1)));
  };

  return (
    <div className="space-y-6">
      {/* Top Presets Selector (Multi-Objective Optimization Loop) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium uppercase tracking-wide">
              <Sparkles className="w-4 h-4" />
              <span>Multi-Objective Cost Optimization Loop</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">Target Izod &ge; {targetIzod} J/m</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">
              Automated Pareto-Optimal Additive Formulations
            </h3>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Virgin ABS Benchmark:</span>
            <span className="font-mono text-slate-200 font-semibold">${RAW_MATERIAL_COSTS.VIRGIN_ABS_BENCHMARK.toFixed(2)}/kg</span>
          </div>
        </div>

        {/* 3 Optimization Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {presets.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <div
                key={preset.id}
                onClick={() => handleApplyPreset(preset)}
                className={`cursor-pointer rounded-xl p-4 transition-all border ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-cyan-400 block tracking-wide uppercase">
                      {preset.badge}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{preset.name}</h4>
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {preset.description}
                </p>

                {/* Metrics Breakdown */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Formulation Cost</span>
                    <span className="text-sm font-mono font-bold text-emerald-400">
                      ${preset.formulation.costPerKg.toFixed(3)}
                      <span className="text-[10px] text-slate-500 font-normal">/kg</span>
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-500 block">Predicted Izod</span>
                    <span className="text-sm font-mono font-bold text-white">
                      {preset.predicted.izodImpact.toFixed(1)}
                      <span className="text-[10px] text-slate-400 font-normal"> J/m</span>
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-900">
                  <span>Savings vs Virgin ABS:</span>
                  <span className="font-mono font-semibold text-emerald-400">
                    +{preset.costSavingsPercent.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Interactive Dosing Console & Real-Time Predicted Mechanical Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Additive Dosing Sliders (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white">
                Interactive Additive Dosing Controls
              </h3>
            </div>
            {selectedPresetId === 'custom' && (
              <button
                onClick={() => presets[0] && handleApplyPreset(presets[0])}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Preset</span>
              </button>
            )}
          </div>

          {/* Dosing Sliders */}
          <div className="space-y-4">
            {/* 1. Chain Extender (SMA) */}
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200">
                    Chain Extender (SMA / SAN-g-GMA)
                  </label>
                  <span className="text-[11px] text-slate-400 block">
                    Rebuilds SAN molecular weight & couples matrix to rubber ($4.50/kg)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-mono font-bold text-cyan-300">
                    {smaPct.toFixed(1)}%
                  </span>
                  <span className="text-[11px] text-slate-500 block font-mono">
                    {((smaPct / 100) * batchVolumeKg).toFixed(1)} kg
                  </span>
                </div>
              </div>

              <input
                type="range"
                min={DOSING_CONSTRAINTS.SMA_MIN}
                max={DOSING_CONSTRAINTS.SMA_MAX}
                step="0.1"
                value={smaPct}
                onChange={(e) => handleSliderChange('sma', Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Min: {DOSING_CONSTRAINTS.SMA_MIN}% wt</span>
                <span>Max: {DOSING_CONSTRAINTS.SMA_MAX}% wt</span>
              </div>
            </div>

            {/* 2. Core-Shell Rubber (MBS) */}
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200">
                    Core-Shell Rubber Toughener (MBS)
                  </label>
                  <span className="text-[11px] text-slate-400 block">
                    Restores elastomeric cavitation nuclei & Izod toughness ($5.20/kg)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-mono font-bold text-cyan-300">
                    {mbsPct.toFixed(1)}%
                  </span>
                  <span className="text-[11px] text-slate-500 block font-mono">
                    {((mbsPct / 100) * batchVolumeKg).toFixed(1)} kg
                  </span>
                </div>
              </div>

              <input
                type="range"
                min={DOSING_CONSTRAINTS.MBS_MIN}
                max={DOSING_CONSTRAINTS.MBS_MAX}
                step="0.1"
                value={mbsPct}
                onChange={(e) => handleSliderChange('mbs', Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Min: {DOSING_CONSTRAINTS.MBS_MIN}% wt</span>
                <span>Max: {DOSING_CONSTRAINTS.MBS_MAX}% wt</span>
              </div>
            </div>

            {/* 3. Nano-Reinforcement (Surface-Treated Nano-CaCO3) */}
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200">
                    Nano-Reinforcement (Surface-Treated Nano-CaCO₃)
                  </label>
                  <span className="text-[11px] text-slate-400 block">
                    Promotes shear yielding, stiffens matrix & slashes blend cost ($0.80/kg)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-mono font-bold text-cyan-300">
                    {caco3Pct.toFixed(1)}%
                  </span>
                  <span className="text-[11px] text-slate-500 block font-mono">
                    {((caco3Pct / 100) * batchVolumeKg).toFixed(1)} kg
                  </span>
                </div>
              </div>

              <input
                type="range"
                min={DOSING_CONSTRAINTS.NANO_CACO3_MIN}
                max={DOSING_CONSTRAINTS.NANO_CACO3_MAX}
                step="0.1"
                value={caco3Pct}
                onChange={(e) => handleSliderChange('caco3', Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Min: {DOSING_CONSTRAINTS.NANO_CACO3_MIN}% wt</span>
                <span>Max: {DOSING_CONSTRAINTS.NANO_CACO3_MAX}% wt</span>
              </div>
            </div>

            {/* Fixed Additives & Base Resin Breakdown */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-950/50 border border-slate-800/80 p-3 rounded-lg text-xs">
                <span className="text-slate-400 block">Primary / Secondary Antioxidant:</span>
                <span className="font-mono font-semibold text-slate-200">{fixedAoPct.toFixed(2)}% wt (Fixed)</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">AO-1010 + AO-168</span>
              </div>

              <div className="bg-slate-950/50 border border-slate-800/80 p-3 rounded-lg text-xs">
                <span className="text-slate-400 block">Base Recycled ABS Flake:</span>
                <span className="font-mono font-bold text-cyan-400">{baseAbsPct.toFixed(2)}% wt</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {((baseAbsPct / 100) * batchVolumeKg).toFixed(1)} kg
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Predicted Properties & Cost Economics Telemetry (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Target Impact Verification Status Card */}
          <div
            className={`border rounded-xl p-5 shadow-sm space-y-3 ${
              isFullyCompliant
                ? 'bg-emerald-950/30 border-emerald-500/50'
                : 'bg-amber-950/30 border-amber-500/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isFullyCompliant ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-400" />
                )}
                <span className="text-xs uppercase font-semibold tracking-wider text-slate-200">
                  {isFullyCompliant ? 'Automotive Spec Fully Compliant' : 'Target Spec Adjustment Required'}
                </span>
              </div>

              <span
                className={`text-xs font-mono font-bold px-2.5 py-1 rounded ${
                  isFullyCompliant
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                {isFullyCompliant ? 'PASSED' : 'OUT'}
              </span>
            </div>

            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wide">
                Predicted Izod Impact Strength (ASTM D256)
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-mono font-bold text-white">
                  {predictedIzod.toFixed(1)}
                </span>
                <span className="text-sm font-mono text-slate-400">J/m</span>
                <span className="text-xs text-emerald-400 font-mono ml-auto">
                  +{izodImprovementPercent.toFixed(1)}% recovery
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Target: <span className="font-mono text-slate-200">&ge; {targetIzod} J/m</span>
                {' · '}
                Margin: <span className={`font-mono font-semibold ${isIzodPass ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {(predictedIzod - targetIzod).toFixed(1)} J/m
                </span>
              </div>
            </div>
          </div>

          {/* Mechanical & Rheological Telemetry Grid */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Predicted Mechanical & Thermal Telemetry
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-slate-500">Melt Flow Index (MFI)</span>
                  <span className={`text-[10px] font-mono font-bold ${isMfiPass ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isMfiPass ? 'PASS' : 'OUT'}
                  </span>
                </div>
                <span className="text-base font-mono font-bold text-slate-200">
                  {predictedMfi.toFixed(1)}
                  <span className="text-xs font-normal text-slate-500 ml-1">g/10min</span>
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Target: {targetMfiMin} - {targetMfiMax}</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-slate-500">Tensile Strength</span>
                  <span className={`text-[10px] font-mono font-bold ${isTensilePass ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isTensilePass ? 'PASS' : 'OUT'}
                  </span>
                </div>
                <span className="text-base font-mono font-bold text-slate-200">
                  {predictedTensile.toFixed(1)}
                  <span className="text-xs font-normal text-slate-500 ml-1">MPa</span>
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Target: &ge; {targetTensile} MPa</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[11px] text-slate-500 block">Flexural Modulus</span>
                <span className="text-base font-mono font-bold text-slate-200">
                  {predictedFlexModulus}
                  <span className="text-xs font-normal text-slate-500 ml-1">MPa</span>
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">ASTM D790</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[11px] text-slate-500 block">HDT @ 1.82 MPa</span>
                <span className="text-base font-mono font-bold text-slate-200">
                  {predictedHdt.toFixed(1)}
                  <span className="text-xs font-normal text-slate-500 ml-1">°C</span>
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">ASTM D648</span>
              </div>
            </div>
          </div>

          {/* Cost Economics & Savings Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>Formulation Economics</span>
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400">
                +{savingsPctVsVirgin.toFixed(1)}% vs Virgin
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Unit Compound Cost:</span>
                <span className="font-mono font-bold text-white text-base">
                  ${finalCostPerKg.toFixed(3)} / kg
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Total Batch Cost ({batchVolumeKg.toLocaleString()} kg):</span>
                <span className="font-mono font-semibold text-slate-200">
                  ${totalBatchCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between text-emerald-400 pt-2 border-t border-slate-800/80">
                <span>Net Savings vs Virgin Resin:</span>
                <span className="font-mono font-bold text-sm">
                  +${batchSavingsUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
