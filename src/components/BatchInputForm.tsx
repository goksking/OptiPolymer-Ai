import React from 'react';
import { usePolymer } from '../context/PolymerContext';
import { FeedstockSource, TargetApplication } from '../types/polymer';
import { DEFAULT_BATCH_PRESETS } from '../utils/polymerPhysicsEngine';
import { FlaskConical, AlertTriangle, Sliders, Info, ShieldAlert } from 'lucide-react';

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

export const BatchInputForm: React.FC = () => {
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
    targetIzod,
    setTargetIzod,
    targetMfiMin,
    targetMfiMax,
    targetApplication,
    setTargetApplication,
    loadPresetBatch,
  } = usePolymer();

  const isMfiHigh = initialMfi > 20.0;
  const isMoistureHigh = moisture > 0.5;
  const isIzodLow = initialIzod < 120.0;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm">
      {/* Header with Presets */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium tracking-wide uppercase">
            <FlaskConical className="w-4 h-4" />
            <span>Problem Statement 04 Console</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 font-mono">Lot #{batchCode}</span>
          </div>
          <h2 className="text-lg lg:text-xl font-bold text-white mt-1">
            Raw rABS Batch Quality Metrics & Target Constraints
          </h2>
        </div>

        {/* Preset Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-lg overflow-x-auto">
          <span className="text-xs text-slate-500 font-medium px-2 shrink-0">Presets:</span>
          {DEFAULT_BATCH_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => loadPresetBatch(preset)}
              className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 rounded transition-colors whitespace-nowrap active:scale-95"
            >
              {preset.sourceType.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-5">
        {/* Source Feedstock */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
            <span>Feedstock Source</span>
            <span className="text-xs text-slate-500 font-mono">ASTM D5033</span>
          </label>
          <select
            value={rawSource}
            onChange={(e) => setRawSource(e.target.value as FeedstockSource)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
          >
            {FEEDSTOCK_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Target Application */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
            <span>Target End-Use Application</span>
            <span className="text-xs text-slate-500 font-mono">Specification</span>
          </label>
          <select
            value={targetApplication}
            onChange={(e) => setTargetApplication(e.target.value as TargetApplication)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
          >
            {APPLICATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Batch Volume */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
            <span>Production Batch Size</span>
            <span className="text-xs text-slate-500 font-mono">kg</span>
          </label>
          <input
            type="number"
            min="100"
            max="50000"
            step="500"
            value={batchVolumeKg}
            onChange={(e) => setBatchVolumeKg(Math.max(100, Number(e.target.value)))}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Initial Izod Impact Strength */}
        <div className="space-y-1.5 bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">
              Initial Izod Impact Strength
            </label>
            <span className="text-xs font-mono font-semibold text-rose-400">
              {initialIzod} <span className="text-slate-500 font-normal">J/m</span>
            </span>
          </div>
          <input
            type="range"
            min="30"
            max="180"
            step="1"
            value={initialIzod}
            onChange={(e) => setInitialIzod(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Degraded: 30 J/m</span>
            <span className="text-amber-400/80 font-mono">Target: {targetIzod} J/m</span>
            <span>180 J/m</span>
          </div>
          {isIzodLow && (
            <div className="flex items-center gap-1.5 text-[11px] text-rose-400/90 pt-1">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Severe PB rubber degradation. Needs MBS core-shell loading.</span>
            </div>
          )}
        </div>

        {/* Initial Melt Flow Index (MFI) */}
        <div className="space-y-1.5 bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">
              Initial Melt Flow Index (MFI)
            </label>
            <span className={`text-xs font-mono font-semibold ${isMfiHigh ? 'text-amber-400' : 'text-slate-200'}`}>
              {initialMfi} <span className="text-slate-500 font-normal">g/10min</span>
            </span>
          </div>
          <input
            type="range"
            min="8"
            max="40"
            step="0.5"
            value={initialMfi}
            onChange={(e) => setInitialMfi(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>8 g/10min</span>
            <span className="text-amber-400/80 font-mono">Chain Scission: &gt;20 g/10min</span>
            <span>40 g/10min</span>
          </div>
          {isMfiHigh && (
            <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 pt-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>MFI &gt; 20 indicates SAN chain scission. Chain extender (SMA) required.</span>
            </div>
          )}
        </div>

        {/* Moisture & Ash Content */}
        <div className="space-y-1.5 bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">
              Moisture & Ash Content
            </label>
            <span className="text-xs font-mono text-cyan-400">
              {moisture}% H₂O · {ashContent}% Ash
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Moisture (% wt)</span>
              <input
                type="number"
                min="0.05"
                max="2.5"
                step="0.01"
                value={moisture}
                onChange={(e) => setMoisture(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono tabular-nums text-slate-200"
              />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Ash/Inorganics (%)</span>
              <input
                type="number"
                min="0.1"
                max="10.0"
                step="0.1"
                value={ashContent}
                onChange={(e) => setAshContent(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono tabular-nums text-slate-200"
              />
            </div>
          </div>
          {isMoistureHigh && (
            <div className="flex items-center gap-1.5 text-[11px] text-cyan-300/90 pt-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>Moisture &gt; 0.5% activates high vacuum venting (&le; 50 mbar).</span>
            </div>
          )}
        </div>

        {/* Target Izod Constraint */}
        <div className="space-y-1.5 bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">
              Target Izod Impact Constraint
            </label>
            <span className="text-xs font-mono font-semibold text-emerald-400">
              &ge; {targetIzod} <span className="text-slate-500 font-normal">J/m</span>
            </span>
          </div>
          <input
            type="range"
            min="150"
            max="240"
            step="5"
            value={targetIzod}
            onChange={(e) => setTargetIzod(Number(e.target.value))}
            className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Standard: 175 J/m</span>
            <span>High Impact: 220 J/m</span>
          </div>
        </div>

        {/* Target MFI Range */}
        <div className="space-y-1.5 bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">
              Target MFI Allowed Range
            </label>
            <span className="text-xs font-mono font-semibold text-cyan-300">
              {targetMfiMin} - {targetMfiMax} <span className="text-slate-500 font-normal">g/10min</span>
            </span>
          </div>
          <div className="flex items-center gap-2 pt-1 text-xs font-mono text-slate-300">
            <span>Default allowable range: {targetMfiMin} to {targetMfiMax} g/10min</span>
          </div>
        </div>

        {/* Batch Summary Info */}
        <div className="space-y-1.5 bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80 flex flex-col justify-center">
          <div className="text-xs text-slate-400">Degradation Delta</div>
          <div className="text-lg font-mono font-bold text-white flex items-baseline gap-2">
            <span>{Math.max(0, targetIzod - initialIzod).toFixed(1)} J/m</span>
            <span className="text-xs text-rose-400 font-normal font-sans">
              Izod deficit to recover
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            Batch mass: <span className="text-slate-200 font-mono">{batchVolumeKg.toLocaleString()} kg</span>
          </div>
        </div>
      </div>
    </div>
  );
};
