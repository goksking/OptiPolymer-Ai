import React from 'react';
import { usePolymer } from '../context/PolymerContext';
import { FeedstockSource, TargetApplication } from '../types/polymer';
import {
  Sliders,
  Sparkles,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Cpu,
  DollarSign,
  FileSpreadsheet,
  RotateCcw,
  Zap,
} from 'lucide-react';

interface CustomInputSolverSectionProps {
  onOpenBatchTicket: () => void;
}

const FEEDSTOCK_OPTIONS: FeedstockSource[] = [
  'Roadway E-Waste / Automotive Trim Regrind',
  'WEEE / E-Waste rABS',
  'Automotive Shredder Residue (ASR)',
  'Post-Consumer Small Appliances',
  'Industrial Mixed Regrind',
];

const APPLICATION_OPTIONS: TargetApplication[] = [
  'Automotive Interior Bumper Clip',
  'Automotive Interior Trim',
  'Electronics & IT Enclosure',
  'Power Tool Housing',
  'High-Gloss Appliance Bezel',
  'Structural Rigid Component',
];

export const CustomInputSolverSection: React.FC<CustomInputSolverSectionProps> = ({
  onOpenBatchTicket,
}) => {
  const {
    rawSource,
    setRawSource,
    initialIzod,
    setInitialIzod,
    initialMfi,
    setInitialMfi,
    moisture,
    setMoisture,
    ashContent,
    setAshContent,
    batchVolumeKg,
    setBatchVolumeKg,
    batchCode,

    targetApplication,
    setTargetApplication,
    targetIzod,
    setTargetIzod,
    targetMfiMin,
    setTargetMfiMin,
    targetMfiMax,
    setTargetMfiMax,
    targetTensile,
    setTargetTensile,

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

    isIzodPass,
    isMfiPass,
    isTensilePass,
    isFullyCompliant,

    extrusionProfile,
    loadBumperClipSpec,
    computeOptimalFormulation,
  } = usePolymer();

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium uppercase tracking-wide">
              <Zap className="w-4 h-4" />
              <span>Real-Time Reactive Decision Console</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">Problem Statement 04 Engine</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Custom Batch Input & Automated Formulation Solver
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Modify any input below; all property models, compliance verifications, extrusion thermal curves, and costs recalculate instantaneously.
            </p>
          </div>

          <button
            onClick={loadBumperClipSpec}
            className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-all flex items-center gap-2 self-start md:self-auto whitespace-nowrap active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load Bumper Clip Target Spec (52 J/m)</span>
          </button>
        </div>
      </div>

      {/* 2-Column Split: Left = User Input, Right = Desired Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ========================================================= */}
        {/* LEFT COLUMN: USER INPUT SECTION (5 COLS)                   */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white">01. User Input Console</h3>
            </div>
            <button
              onClick={computeOptimalFormulation}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Dosages</span>
            </button>
          </div>

          {/* Section A: Incoming Raw Material Metrics */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Incoming Raw Material Metrics</span>
              <span className="text-[10px] text-rose-400 font-mono font-normal">Degraded Feedstock</span>
            </div>

            {/* Source Feedstock */}
            <div className="space-y-1">
              <label className="text-xs text-slate-300 block">Feedstock Source</label>
              <select
                value={rawSource}
                onChange={(e) => setRawSource(e.target.value as FeedstockSource)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                {FEEDSTOCK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Initial Izod Impact */}
            <div className="space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Initial Izod Impact Strength:</span>
                <span className="font-mono font-bold text-rose-400">{initialIzod} J/m</span>
              </div>
              <input
                type="range"
                min="30"
                max="140"
                step="1"
                value={initialIzod}
                onChange={(e) => setInitialIzod(Number(e.target.value))}
                className="w-full accent-rose-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>30 J/m</span>
                <span className="text-slate-400">Current: {initialIzod} J/m</span>
                <span>140 J/m</span>
              </div>
            </div>

            {/* Melt Flow Index (MFI) */}
            <div className="space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Melt Flow Index (MFI):</span>
                <span className="font-mono font-bold text-amber-400">{initialMfi} g/10min</span>
              </div>
              <input
                type="range"
                min="10"
                max="35"
                step="0.5"
                value={initialMfi}
                onChange={(e) => setInitialMfi(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>10 g/10min</span>
                <span className="text-amber-400">Chain Scission &gt; 20</span>
                <span>35 g/10min</span>
              </div>
            </div>

            {/* Moisture Content & Batch Size */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Moisture Content</span>
                <input
                  type="number"
                  min="0.05"
                  max="2.0"
                  step="0.01"
                  value={moisture}
                  onChange={(e) => setMoisture(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-200"
                />
                <span className="text-[10px] text-slate-500 block">% wt</span>
              </div>

              <div className="space-y-1 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Batch Volume</span>
                <input
                  type="number"
                  min="500"
                  max="50000"
                  step="500"
                  value={batchVolumeKg}
                  onChange={(e) => setBatchVolumeKg(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-200"
                />
                <span className="text-[10px] text-slate-500 block">kg total blend</span>
              </div>
            </div>
          </div>

          {/* Section B: Target Application Requirements */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Target Application Requirements</span>
              <span className="text-[10px] text-emerald-400 font-mono font-normal">Spec Constraints</span>
            </div>

            {/* Target Application */}
            <div className="space-y-1">
              <label className="text-xs text-slate-300 block">Target Application</label>
              <select
                value={targetApplication}
                onChange={(e) => setTargetApplication(e.target.value as TargetApplication)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                {APPLICATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Izod Impact Required */}
            <div className="space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Target Izod Required:</span>
                <span className="font-mono font-bold text-emerald-400">&ge; {targetIzod} J/m</span>
              </div>
              <input
                type="range"
                min="150"
                max="230"
                step="5"
                value={targetIzod}
                onChange={(e) => setTargetIzod(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>150 J/m</span>
                <span className="text-emerald-400">Default Spec: 175 J/m</span>
                <span>230 J/m</span>
              </div>
            </div>

            {/* Target MFI Allowed Range (Default: 10 - 16 g/10min) */}
            <div className="space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Target MFI Allowed Range:</span>
                <span className="font-mono font-bold text-cyan-300">
                  {targetMfiMin} - {targetMfiMax} g/10min
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-slate-500 block">Min MFI</span>
                  <input
                    type="number"
                    min="5"
                    max="20"
                    step="0.5"
                    value={targetMfiMin}
                    onChange={(e) => setTargetMfiMin(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-200"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Max MFI</span>
                  <input
                    type="number"
                    min="10"
                    max="30"
                    step="0.5"
                    value={targetMfiMax}
                    onChange={(e) => setTargetMfiMax(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* Target Tensile Strength Required */}
            <div className="space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Target Tensile Strength:</span>
                <span className="font-mono font-bold text-cyan-300">&ge; {targetTensile} MPa</span>
              </div>
              <input
                type="range"
                min="35"
                max="50"
                step="0.5"
                value={targetTensile}
                onChange={(e) => setTargetTensile(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>35 MPa</span>
                <span className="text-cyan-300">Target Spec: &ge; 40 MPa</span>
                <span>50 MPa</span>
              </div>
            </div>
          </div>

          <button
            onClick={computeOptimalFormulation}
            className="w-full py-2.5 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Compute Optimal Formulation & Extrusion Solution</span>
          </button>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: LIVE DESIRED OUTPUT SOLUTION (7 COLS)        */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-5">
          {/* Top Compliance Alert Banner */}
          <div
            className={`border rounded-xl p-5 shadow-sm space-y-2 transition-all ${
              isFullyCompliant
                ? 'bg-emerald-950/40 border-emerald-500/60 shadow-emerald-950/20'
                : 'bg-amber-950/40 border-amber-500/60 shadow-amber-950/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {isFullyCompliant ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-400 shrink-0" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {isFullyCompliant
                      ? 'Automotive Target Spec Fully Compliant'
                      : 'Formulation Adjustment Required'}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    {isFullyCompliant
                      ? `All mechanical, rheological, and cost constraints satisfied for ${targetApplication}.`
                      : 'One or more property predictions are outside allowable customer specification.'}
                  </p>
                </div>
              </div>

              <span
                className={`text-xs font-mono font-bold px-3 py-1 rounded ${
                  isFullyCompliant
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {isFullyCompliant ? 'FULLY COMPLIANT' : 'REVIEW DOSAGE'}
              </span>
            </div>
          </div>

          {/* 1. Additive Formulation Recipe Table with Sliders */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>1. Calculated Additive Formulation Ratios</span>
              </h4>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                Compound Cost: ${finalCostPerKg.toFixed(3)}/kg
              </span>
            </div>

            {/* Sliders for rapid live tuning */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">SMA Extender:</span>
                  <span className="font-mono font-bold text-cyan-300">{smaPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={smaPct}
                  onChange={(e) => setSmaPct(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">MBS Rubber:</span>
                  <span className="font-mono font-bold text-amber-300">{mbsPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="3.0"
                  max="10.0"
                  step="0.1"
                  value={mbsPct}
                  onChange={(e) => setMbsPct(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Nano-CaCO₃:</span>
                  <span className="font-mono font-bold text-cyan-300">{caco3Pct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="5.0"
                  step="0.1"
                  value={caco3Pct}
                  onChange={(e) => setCaco3Pct(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Breakdown Table */}
            <div className="border border-slate-800 rounded-lg overflow-hidden text-xs font-mono">
              <table className="w-full text-left">
                <thead className="bg-slate-950 text-slate-400 text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="p-2.5 font-sans">Additive / Component</th>
                    <th className="p-2.5">Ratio (% wt)</th>
                    <th className="p-2.5">Batch Mass</th>
                    <th className="p-2.5 font-sans">Feed Port</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  <tr>
                    <td className="p-2.5 font-sans font-semibold text-white">Base rABS Flake ($1.10/kg)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{baseAbsPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-300">
                      {((baseAbsPct / 100) * batchVolumeKg).toFixed(1)} kg
                    </td>
                    <td className="p-2.5 font-sans text-slate-400">Main Throat</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans font-semibold text-white">SMA Chain Extender ($4.50/kg)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{smaPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-300">
                      {((smaPct / 100) * batchVolumeKg).toFixed(1)} kg
                    </td>
                    <td className="p-2.5 font-sans text-slate-400">Main Throat</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans font-semibold text-white">MBS Core-Shell Rubber ($5.20/kg)</td>
                    <td className="p-2.5 text-amber-300 font-bold">{mbsPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-300">
                      {((mbsPct / 100) * batchVolumeKg).toFixed(1)} kg
                    </td>
                    <td className="p-2.5 font-sans text-amber-300 font-bold">Side Feeder (Z4)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans font-semibold text-white">Surface-Treated Nano-CaCO₃ ($0.80/kg)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{caco3Pct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-300">
                      {((caco3Pct / 100) * batchVolumeKg).toFixed(1)} kg
                    </td>
                    <td className="p-2.5 font-sans text-amber-300 font-bold">Side Feeder (Z4)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans font-semibold text-white">Primary/Secondary Antioxidant (AO-1010/168)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{fixedAoPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-300">
                      {((fixedAoPct / 100) * batchVolumeKg).toFixed(1)} kg
                    </td>
                    <td className="p-2.5 font-sans text-slate-400">Main Throat</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Cost Comparison Summary */}
            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Total Batch Cost ({batchVolumeKg.toLocaleString()} kg):</span>
                <span className="text-base font-mono font-bold text-white">
                  ${totalBatchCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Savings vs Virgin ABS ($2.85/kg):</span>
                <span className="text-base font-mono font-bold text-emerald-400">
                  +{savingsPctVsVirgin.toFixed(1)}% (+${batchSavingsUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })} saved)
                </span>
              </div>
            </div>
          </div>

          {/* 2. Predicted Mechanical & Rheological Output Validation */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2 pb-2 border-b border-slate-800">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>2. Mechanical & Rheological Target Compliance</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Izod Impact */}
              <div
                className={`p-3.5 rounded-lg border transition-colors ${
                  isIzodPass
                    ? 'bg-slate-950 border-emerald-500/50'
                    : 'bg-slate-950 border-rose-500/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Izod Impact (ASTM D256):</span>
                  {isIzodPass ? (
                    <span className="text-emerald-400 font-bold text-[11px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">PASS</span>
                  ) : (
                    <span className="text-rose-400 font-bold text-[11px] bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/30">FAIL</span>
                  )}
                </div>
                <div className="text-xl font-mono font-bold text-white mt-1">
                  {predictedIzod.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-slate-400">J/m</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-1">
                  Target: &ge; {targetIzod} J/m (Recovered from {initialIzod} J/m)
                </span>
              </div>

              {/* Melt Flow Index */}
              <div
                className={`p-3.5 rounded-lg border transition-colors ${
                  isMfiPass
                    ? 'bg-slate-950 border-emerald-500/50'
                    : 'bg-slate-950 border-rose-500/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">MFI (220°C/10kg):</span>
                  {isMfiPass ? (
                    <span className="text-emerald-400 font-bold text-[11px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">PASS</span>
                  ) : (
                    <span className="text-rose-400 font-bold text-[11px] bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/30">OUT</span>
                  )}
                </div>
                <div className="text-xl font-mono font-bold text-white mt-1">
                  {predictedMfi.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-slate-400">g/10min</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-1">
                  Target: {targetMfiMin} - {targetMfiMax} g/10min
                </span>
              </div>

              {/* Tensile Strength */}
              <div
                className={`p-3.5 rounded-lg border transition-colors ${
                  isTensilePass
                    ? 'bg-slate-950 border-emerald-500/50'
                    : 'bg-slate-950 border-rose-500/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Tensile Strength:</span>
                  {isTensilePass ? (
                    <span className="text-emerald-400 font-bold text-[11px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">PASS</span>
                  ) : (
                    <span className="text-rose-400 font-bold text-[11px] bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/30">FAIL</span>
                  )}
                </div>
                <div className="text-xl font-mono font-bold text-white mt-1">
                  {predictedTensile.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-slate-400">MPa</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-1">
                  Target: &ge; {targetTensile} MPa (ASTM D638)
                </span>
              </div>
            </div>

            {/* Additional Secondary Properties */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800 flex justify-between">
                <span className="text-slate-400 font-sans">Flexural Modulus (ASTM D790):</span>
                <span className="font-bold text-slate-200">{predictedFlexModulus} MPa</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800 flex justify-between">
                <span className="text-slate-400 font-sans">HDT @ 1.82 MPa (ASTM D648):</span>
                <span className="font-bold text-slate-200">{predictedHdt.toFixed(1)} °C</span>
              </div>
            </div>
          </div>

          {/* 3. Extrusion Process Conditions */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2 pb-2 border-b border-slate-800">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>3. Twin-Screw Compounding Parameters & Side-Feeder Map</span>
            </h4>

            {/* 5-Zone Temperature Profile */}
            <div className="grid grid-cols-5 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Z1 Feed</span>
                <span className="font-bold text-white">{extrusionProfile.feedTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Z2 Trans</span>
                <span className="font-bold text-white">{extrusionProfile.transitionTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Z3 Melt</span>
                <span className="font-bold text-white">{extrusionProfile.meltTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Z4 Mixing</span>
                <span className="font-bold text-white">{extrusionProfile.mixingTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Z5 Die</span>
                <span className="font-bold text-white">{extrusionProfile.dieTemp}°C</span>
              </div>
            </div>

            {/* Key Operating Setpoints */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Screw Speed:</span>
                <span className="text-white font-bold">{extrusionProfile.screwSpeedRpm} RPM</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Vacuum Degas:</span>
                <span className="text-cyan-300 font-bold">{extrusionProfile.vacuumMbar} mbar</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Side Feeder Port:</span>
                <span className="text-amber-300 font-bold">Zone 4 (L/D 24)</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 font-sans block">Peak Melt Temp:</span>
                <span className="text-emerald-400 font-bold">
                  {extrusionProfile.predictedMeltTemp}°C (&lt; 220°C Safe)
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={onOpenBatchTicket}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Generate Official Batch Ticket (TDS)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
