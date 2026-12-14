import React from 'react';
import { usePolymer } from '../context/PolymerContext';
import {
  Thermometer,
  Gauge,
  Wind,
  ShieldCheck,
  AlertOctagon,
  ArrowDown,
  Activity,
  Cpu,
  RotateCw,
  Info,
} from 'lucide-react';

export const TwinScrewExtrusionHUD: React.FC = () => {
  const {
    baseAbsPct,
    smaPct,
    mbsPct,
    caco3Pct,
    fixedAoPct,
    batchVolumeKg,
    moisture,
    extrusionProfile,
  } = usePolymer();

  const zones = [
    {
      id: 1,
      name: 'Zone 1: Feed Throat',
      targetTemp: extrusionProfile.feedTemp,
      function: 'Solid Conveying',
      material: `Base rABS (${baseAbsPct}%) + SMA (${smaPct}%) + AO (${fixedAoPct}%)`,
      feeder: 'Main Gravimetric Feeder 1',
      feederColor: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40',
    },
    {
      id: 2,
      name: 'Zone 2: Transition',
      targetTemp: extrusionProfile.transitionTemp,
      function: 'Compression & Softening',
      material: 'Progressive plasticization & early SAN chain coupling',
      feeder: null,
    },
    {
      id: 3,
      name: 'Zone 3: Melt & Kneading',
      targetTemp: extrusionProfile.meltTemp,
      function: 'High-Shear Melting',
      material: 'Homogeneous rABS matrix melting & SMA ring opening',
      feeder: null,
    },
    {
      id: 4,
      name: 'Zone 4: Mixing & Side Feeder',
      targetTemp: extrusionProfile.mixingTemp,
      function: 'Gentle Dispersive Mixing & Degassing',
      material: `MBS Core-Shell (${mbsPct}%) + Nano-CaCO₃ (${caco3Pct}%)`,
      feeder: 'Downstream Gravimetric Side Feeder 2',
      feederColor: 'text-amber-400 border-amber-500/40 bg-amber-950/40',
      hasVacuum: true,
    },
    {
      id: 5,
      name: 'Zone 5: Metering & Die',
      targetTemp: extrusionProfile.dieTemp,
      function: 'Pumping & Strand Forming',
      material: 'Pressure build-up for 32-hole strand pelletizing die',
      feeder: null,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Extrusion Process HUD Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm space-y-6">
        {/* Header with Critical Safety Check */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium uppercase tracking-wide">
              <Cpu className="w-4 h-4" />
              <span>Co-Rotating Twin-Screw Extrusion Controls</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">40:1 L/D Compounding Geometry</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">
              5-Zone Barrel Temperature Profile & Side-Feeder Architecture
            </h3>
          </div>

          {/* Thermal Safety Guardrail Banner */}
          <div
            className={`px-4 py-2 rounded-lg border flex items-center gap-3 ${
              extrusionProfile.isMeltTempSafe
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
            }`}
          >
            {extrusionProfile.isMeltTempSafe ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <div>
              <div className="text-[10px] uppercase font-semibold tracking-wider opacity-80">
                Melt Thermal Ceiling (&lt; 220°C Guardrail)
              </div>
              <div className="text-sm font-mono font-bold">
                Peak Melt: {extrusionProfile.predictedMeltTemp}°C ·{' '}
                <span className="text-xs font-normal">
                  {extrusionProfile.isMeltTempSafe ? 'Thermal Degradation Prevented' : 'CRITICAL OVERHEATING'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Zone Twin-Screw Schematic Diagram */}
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span>Extruder Barrel Zones (Zone 1 Throat → Zone 5 Strand Die)</span>
            <span className="text-slate-500 font-mono text-[11px]">Co-Rotating Intermeshing Screws</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5 flex flex-col justify-between relative overflow-hidden group hover:border-slate-700 transition-all"
              >
                {/* Feeder / Vacuum Indicator */}
                {zone.feeder && (
                  <div className={`text-[10px] font-semibold border rounded px-2 py-1 mb-2.5 flex items-center gap-1.5 ${zone.feederColor}`}>
                    <ArrowDown className="w-3 h-3 shrink-0" />
                    <span className="truncate">{zone.feeder}</span>
                  </div>
                )}

                {zone.hasVacuum && (
                  <div className="text-[10px] font-semibold text-cyan-300 border border-cyan-500/30 bg-cyan-950/40 rounded px-2 py-1 mb-2.5 flex items-center gap-1.5">
                    <Wind className="w-3 h-3 shrink-0" />
                    <span>Vacuum Degas: {extrusionProfile.vacuumMbar} mbar</span>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span>Z{zone.id}</span>
                    <span>{zone.function}</span>
                  </div>

                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-2xl font-mono font-bold text-white">
                      {zone.targetTemp}
                    </span>
                    <span className="text-xs font-mono text-slate-400">°C</span>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-2 leading-tight">
                    {zone.material}
                  </p>
                </div>

                {/* Heat Bar Visualizer */}
                <div className="mt-4 pt-3 border-t border-slate-900">
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        zone.targetTemp > 215 ? 'bg-rose-500' : zone.targetTemp > 200 ? 'bg-amber-400' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${(zone.targetTemp / 230) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                    <span>150°C</span>
                    <span>Set: {zone.targetTemp}°C</span>
                    <span>220°C</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operating Process Parameters Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          {/* Screw Speed */}
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Screw Speed (RPM)</span>
            </span>
            <div className="text-xl font-mono font-bold text-white">
              {extrusionProfile.screwSpeedRpm} <span className="text-xs font-normal text-slate-400">RPM</span>
            </div>
            <span className="text-[10px] text-slate-500 block">Optimal shear/residence time</span>
          </div>

          {/* Degassing Vacuum Level */}
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-cyan-400" />
              <span>Degassing Vacuum</span>
            </span>
            <div className="text-xl font-mono font-bold text-cyan-300">
              {extrusionProfile.vacuumMbar} <span className="text-xs font-normal text-slate-400">mbar</span>
            </div>
            <span className="text-[10px] text-slate-500 block">
              {moisture > 0.5 ? 'High-Vacuum Mode' : 'Standard Venting'}
            </span>
          </div>

          {/* Specific Mechanical Energy */}
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              <span>Specific Energy (SME)</span>
            </span>
            <div className="text-xl font-mono font-bold text-white">
              {extrusionProfile.specificMechanicalEnergy} <span className="text-xs font-normal text-slate-400">kWh/kg</span>
            </div>
            <span className="text-[10px] text-slate-500 block">Target: 0.18 - 0.24 kWh/kg</span>
          </div>

          {/* Extrusion Line Throughput */}
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span>Line Throughput</span>
            </span>
            <div className="text-xl font-mono font-bold text-emerald-400">
              {extrusionProfile.throughputKgPerHour} <span className="text-xs font-normal text-slate-400">kg/h</span>
            </div>
            <span className="text-[10px] text-slate-500 block">
              Est. Run Time: {(batchVolumeKg / extrusionProfile.throughputKgPerHour).toFixed(1)} hrs
            </span>
          </div>
        </div>

        {/* Side Feeder Protocol & Shear Heat Engineering Rationale */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-4 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-amber-400 font-semibold">
            <Info className="w-4 h-4" />
            <span>Downstream Side-Feeder Protocol (Zone 4) & Shear Protection Rationale</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-300 leading-relaxed">
            <div>
              <strong className="text-slate-100 block mb-1">1. Why Downstream at Zone 4?</strong>
              Introducing fragile Core-Shell MBS rubber particles downstream into the already molten rABS + SMA matrix prevents core-shell deformation and shear attrition that would occur if fed into the high-shear solid conveying & melting zone (Zone 1–2).
            </div>

            <div>
              <strong className="text-slate-100 block mb-1">2. Nano-CaCO₃ De-agglomeration & Vacuum Venting</strong>
              Surface-treated nano-CaCO₃ is fed simultaneously via Side Feeder 2; the downstream kneading elements provide sufficient distributive shear to de-agglomerate nano-particles into sub-micron domains while the vacuum vent ({extrusionProfile.vacuumMbar} mbar) strips entrapped air and volatile moisture.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
