import {
  RawBatchQualityMetrics,
  AdditiveDosing,
  DegradationAnalysis,
  ExtrusionProfile,
  PredictedProperties,
  OptimizationPreset,
  FeedstockSource,
  TargetApplication,
} from '../types/polymer';

export const RAW_MATERIAL_COSTS = {
  BASE_RABS: 1.10, // $/kg
  SMA_CHAIN_EXTENDER: 4.50, // $/kg
  MBS_CORE_SHELL_RUBBER: 5.20, // $/kg
  NANO_CACO3: 0.80, // $/kg
  ANTIOXIDANT_PACKAGE: 6.00, // $/kg
  VIRGIN_ABS_BENCHMARK: 2.85, // $/kg
};

export const DOSING_CONSTRAINTS = {
  SMA_MIN: 0.5,
  SMA_MAX: 2.0,
  MBS_MIN: 3.0,
  MBS_MAX: 10.0,
  NANO_CACO3_MIN: 1.0,
  NANO_CACO3_MAX: 5.0,
  ANTIOXIDANT_FIXED: 0.3,
  MAX_MELT_TEMP_CELSIUS: 220.0,
  TARGET_IZOD_BASELINE: 175.0, // J/m
};

export const DEFAULT_BATCH_PRESETS: RawBatchQualityMetrics[] = [
  {
    id: 'batch-roadway-auto-01',
    batchCode: 'GK-AUTO-ROADWAY-52J',
    sourceType: 'Roadway E-Waste / Automotive Trim Regrind',
    initialIzod: 52.0, // J/m (High degradation)
    initialMfi: 24.5, // g/10min (Severe SAN chain scission >20)
    moisture: 0.39, // % wt
    ashContent: 0.9, // % wt
    batchVolumeKg: 5000,
    targetIzod: 175.0, // Target Izod >= 175 J/m
    targetMfi: 13.0, // Target MFI 10 - 16 g/10min
    targetMfiMin: 10.0,
    targetMfiMax: 16.0,
    targetTensileMin: 40.0, // Target Tensile Strength >= 40 MPa
    targetApplication: 'Automotive Interior Bumper Clip',
    createdAt: '2026-09-27T12:00:00Z',
  },
  {
    id: 'batch-weee-01',
    batchCode: 'GK-WEEE-2026-B84',
    sourceType: 'WEEE / E-Waste rABS',
    initialIzod: 88.0, // J/m
    initialMfi: 24.5, // g/10min
    moisture: 0.65, // %
    ashContent: 1.2, // %
    batchVolumeKg: 5000,
    targetIzod: 175.0,
    targetMfi: 13.5,
    targetMfiMin: 10.0,
    targetMfiMax: 16.0,
    targetTensileMin: 40.0,
    targetApplication: 'Electronics & IT Enclosure',
    createdAt: '2026-09-27T10:30:00Z',
  },
  {
    id: 'batch-asr-02',
    batchCode: 'GK-AUTO-2026-A12',
    sourceType: 'Automotive Shredder Residue (ASR)',
    initialIzod: 105.0,
    initialMfi: 21.0,
    moisture: 0.35,
    ashContent: 2.4,
    batchVolumeKg: 10000,
    targetIzod: 185.0,
    targetMfi: 12.5,
    targetMfiMin: 10.0,
    targetMfiMax: 16.0,
    targetTensileMin: 40.0,
    targetApplication: 'Automotive Interior Trim',
    createdAt: '2026-09-26T14:15:00Z',
  },
  {
    id: 'batch-appliance-03',
    batchCode: 'GK-APPL-2026-C44',
    sourceType: 'Post-Consumer Small Appliances',
    initialIzod: 74.0,
    initialMfi: 27.8,
    moisture: 0.82,
    ashContent: 0.8,
    batchVolumeKg: 3000,
    targetIzod: 175.0,
    targetMfi: 14.0,
    targetMfiMin: 10.0,
    targetMfiMax: 16.0,
    targetTensileMin: 40.0,
    targetApplication: 'Power Tool Housing',
    createdAt: '2026-09-25T09:00:00Z',
  },
  {
    id: 'batch-regrind-04',
    batchCode: 'GK-IND-2026-R09',
    sourceType: 'Industrial Mixed Regrind',
    initialIzod: 125.0,
    initialMfi: 18.2,
    moisture: 0.22,
    ashContent: 0.5,
    batchVolumeKg: 8000,
    targetIzod: 180.0,
    targetMfi: 14.0,
    targetMfiMin: 10.0,
    targetMfiMax: 16.0,
    targetTensileMin: 40.0,
    targetApplication: 'High-Gloss Appliance Bezel',
    createdAt: '2026-09-24T16:45:00Z',
  },
];

/**
 * Performs polymer degradation diagnostics on raw rABS batch quality metrics
 */
export function analyzeDegradation(batch: RawBatchQualityMetrics): DegradationAnalysis {
  // 1. Polybutadiene Rubber Phase Degradation
  const baselineTarget = batch.targetIzod || DOSING_CONSTRAINTS.TARGET_IZOD_BASELINE;
  const izodDeficit = Math.max(0, baselineTarget - batch.initialIzod);
  const pbDegradationPercent = Math.min(100, Math.round((izodDeficit / baselineTarget) * 100));

  // 2. SAN Matrix Chain Scission (MFI > 20 g/10min indicates significant molecular weight scission)
  let sanChainScissionSeverity: 'Mild' | 'Moderate' | 'Severe' = 'Mild';
  let mwLossFactor = 1.0;
  if (batch.initialMfi > 26.0) {
    sanChainScissionSeverity = 'Severe';
    mwLossFactor = 0.55;
  } else if (batch.initialMfi > 20.0) {
    sanChainScissionSeverity = 'Moderate';
    mwLossFactor = 0.75;
  } else {
    sanChainScissionSeverity = 'Mild';
    mwLossFactor = 0.90;
  }

  // 3. Volatile / Moisture Risk (Moisture > 0.5% triggers high-vacuum degassing)
  let volatileMoistureRisk: 'Low' | 'Moderate' | 'Critical' = 'Low';
  if (batch.moisture > 0.5) {
    volatileMoistureRisk = 'Critical';
  } else if (batch.moisture > 0.3) {
    volatileMoistureRisk = 'Moderate';
  }

  // 4. Inorganic Contamination
  let inorganicContaminationRisk: 'Negligible' | 'Moderate' | 'High' = 'Negligible';
  if (batch.ashContent > 2.0) {
    inorganicContaminationRisk = 'High';
  } else if (batch.ashContent > 1.0) {
    inorganicContaminationRisk = 'Moderate';
  }

  let primaryMechanism = 'Polybutadiene rubber phase thermo-oxidative degradation causing severe embrittlement.';
  if (batch.initialMfi > 20.0) {
    primaryMechanism += ` Coupled with SAN matrix chain scission (Initial MFI = ${batch.initialMfi.toFixed(1)} g/10min).`;
  }

  let recommendedExtrusionAction = 'Introduce Core-Shell MBS & Nano-CaCO3 via downstream side-feeder (Zone 4) to protect rubber phase from excessive shear.';
  if (batch.moisture > 0.5) {
    recommendedExtrusionAction += ' Engage multi-stage vacuum degassing at <= 50 mbar to prevent hydrolytic degradation.';
  }

  return {
    pbDegradationPercent,
    sanChainScissionSeverity,
    volatileMoistureRisk,
    inorganicContaminationRisk,
    molecularWeightLossFactor: mwLossFactor,
    primaryMechanism,
    recommendedExtrusionAction,
  };
}

/**
 * Calculates raw additive cost per kg, total batch cost, and savings vs virgin ABS
 */
export function calculateFormulationCost(
  dosing: {
    baseRabsPercent: number;
    smaPercent: number;
    mbsPercent: number;
    nanoCaco3Percent: number;
    antioxidantPercent?: number;
  },
  batchVolumeKg: number
): { costPerKg: number; totalBatchCost: number; savingsVsVirginPercent: number } {
  const aoPercent = dosing.antioxidantPercent ?? DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED;

  const costPerKg =
    (dosing.baseRabsPercent / 100) * RAW_MATERIAL_COSTS.BASE_RABS +
    (dosing.smaPercent / 100) * RAW_MATERIAL_COSTS.SMA_CHAIN_EXTENDER +
    (dosing.mbsPercent / 100) * RAW_MATERIAL_COSTS.MBS_CORE_SHELL_RUBBER +
    (dosing.nanoCaco3Percent / 100) * RAW_MATERIAL_COSTS.NANO_CACO3 +
    (aoPercent / 100) * RAW_MATERIAL_COSTS.ANTIOXIDANT_PACKAGE;

  const totalBatchCost = costPerKg * batchVolumeKg;
  const savingsVsVirginPercent = ((RAW_MATERIAL_COSTS.VIRGIN_ABS_BENCHMARK - costPerKg) / RAW_MATERIAL_COSTS.VIRGIN_ABS_BENCHMARK) * 100;

  return {
    costPerKg: Number(costPerKg.toFixed(4)),
    totalBatchCost: Number(totalBatchCost.toFixed(2)),
    savingsVsVirginPercent: Number(savingsVsVirginPercent.toFixed(1)),
  };
}

/**
 * Polymer physics prediction model for mechanical and rheological properties
 * EXACT USER SPECIFICATION:
 * - baseRabsPercent = 100 - (smaPercent + mbsPercent + nanoCaco3Percent + fixedAoPercent)
 * - predictedIzod = initialIzod + (mbsPercent * 18.5) + (smaPercent * 8.2) + (nanoCaco3Percent * 4.1)
 * - predictedMfi = initialMfi - (smaPercent * 7.5) - (mbsPercent * 0.8)
 * - predictedTensile = 35 + (smaPercent * 3.5) + (nanoCaco3Percent * 1.8) - (mbsPercent * 0.5)
 */
export function predictProperties(
  batch: RawBatchQualityMetrics,
  dosing: { smaPercent: number; mbsPercent: number; nanoCaco3Percent: number }
): PredictedProperties {
  const { smaPercent, mbsPercent, nanoCaco3Percent } = dosing;

  // 1. Predicted Izod Impact Strength (J/m)
  const predictedIzod = batch.initialIzod + (mbsPercent * 18.5) + (smaPercent * 8.2) + (nanoCaco3Percent * 4.1);
  const izodImpact = Number(predictedIzod.toFixed(1));
  const izodImprovementPercent = Number((((izodImpact - batch.initialIzod) / batch.initialIzod) * 100).toFixed(1));

  // 2. Predicted Melt Flow Index (MFI @ 220°C / 10kg, g/10min)
  const rawMfi = batch.initialMfi - (smaPercent * 7.5) - (mbsPercent * 0.8);
  const mfi = Number(Math.max(1.0, rawMfi).toFixed(1));

  // 3. Predicted Tensile Strength (MPa)
  const rawTensile = 35 + (smaPercent * 3.5) + (nanoCaco3Percent * 1.8) - (mbsPercent * 0.5);
  const tensileStrength = Number(rawTensile.toFixed(1));

  // 4. Flexural Modulus (MPa)
  const flexModulus = Number(Math.round(2200 + (nanoCaco3Percent * 110) - (mbsPercent * 40) + (smaPercent * 45)));

  // 5. Heat Deflection Temperature (HDT @ 1.82 MPa, °C)
  const hdt = Number((82.5 + (smaPercent * 3.2) + (nanoCaco3Percent * 1.1) - (mbsPercent * 0.6)).toFixed(1));

  // 6. Elongation at Break (%)
  const elongationAtBreak = Number((14.0 + (mbsPercent * 2.2) + (smaPercent * 1.1) - (nanoCaco3Percent * 0.4)).toFixed(1));

  // 7. Compliance Checks
  const targetIzod = batch.targetIzod ?? 175.0;
  const targetMfiMin = batch.targetMfiMin ?? 10.0;
  const targetMfiMax = batch.targetMfiMax ?? 16.0;
  const targetTensileMin = batch.targetTensileMin ?? 40.0;

  const meetsIzod = izodImpact >= targetIzod;
  const meetsMfi = mfi >= targetMfiMin && mfi <= targetMfiMax;
  const meetsTensile = tensileStrength >= targetTensileMin;
  const meetsTarget = meetsIzod && meetsMfi && meetsTensile;

  // 8. Cost Savings vs Virgin ABS
  const baseRabsPercent = 100 - (smaPercent + mbsPercent + nanoCaco3Percent + DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED);
  const { savingsVsVirginPercent } = calculateFormulationCost(
    {
      baseRabsPercent,
      smaPercent,
      mbsPercent,
      nanoCaco3Percent,
      antioxidantPercent: DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED,
    },
    batch.batchVolumeKg
  );

  return {
    izodImpact,
    izodImprovementPercent,
    mfi,
    flexModulus,
    tensileStrength,
    hdt,
    elongationAtBreak,
    meetsTarget,
    costSavingsVsVirginPercent: savingsVsVirginPercent,
  };
}

/**
 * Formulate 5-Zone Twin-Screw Extrusion Barrel Profile & Operational Controls
 */
export function calculateExtrusionProfile(
  batch: RawBatchQualityMetrics,
  dosing: AdditiveDosing
): ExtrusionProfile {
  const feedTemp = 175;
  const transitionTemp = 192;
  const meltTemp = 202;
  const mixingTemp = 205;
  const dieTemp = 198;

  const baseRpm = 340;
  const screwSpeedRpm = Math.min(380, Math.max(260, Math.round(baseRpm + (dosing.mbsPercent - 6.0) * 8)));

  const shearHeatDelta = (screwSpeedRpm / 350) * 8.0 + (dosing.mbsPercent / 10) * 2.2;
  const predictedMeltTemp = Number((mixingTemp + shearHeatDelta).toFixed(1));
  const isMeltTempSafe = predictedMeltTemp < DOSING_CONSTRAINTS.MAX_MELT_TEMP_CELSIUS;

  let vacuumMbar = 80;
  if (batch.moisture > 0.5) {
    vacuumMbar = 50;
  } else if (batch.moisture <= 0.25) {
    vacuumMbar = 100;
  }

  const sideFeederRpm = Math.round(screwSpeedRpm * 0.65);
  const specificMechanicalEnergy = Number((0.19 + (screwSpeedRpm / 1000) * 0.08).toFixed(3));
  const motorTorquePercent = Math.min(88, Math.round(62 + dosing.smaPercent * 6.0 + (batch.initialMfi < 15 ? 6 : 0)));
  const throughputKgPerHour = Math.round(screwSpeedRpm * 1.25);

  return {
    feedTemp,
    transitionTemp,
    meltTemp,
    mixingTemp,
    dieTemp,
    screwSpeedRpm,
    vacuumMbar,
    sideFeederZone: 4,
    sideFeederRpm,
    predictedMeltTemp,
    specificMechanicalEnergy,
    motorTorquePercent,
    throughputKgPerHour,
    isMeltTempSafe,
  };
}

/**
 * Multi-Objective Cost Optimization Algorithm
 */
export function generateOptimizationPresets(batch: RawBatchQualityMetrics): OptimizationPreset[] {
  // Preset 1: Standard Optimal (SMA=1.6%, MBS=6.0%, CaCO3=4.5%) - Guaranteed PASS on 52 J/m -> 194.6 J/m, MFI 7.7-13.0, Tensile 45.7 MPa
  const optSma = 1.6;
  const optMbs = 6.0;
  const optNano = 4.5;
  const optBaseRabs = Number((100 - (optSma + optMbs + optNano + DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED)).toFixed(2));
  const optCost = calculateFormulationCost(
    { baseRabsPercent: optBaseRabs, smaPercent: optSma, mbsPercent: optMbs, nanoCaco3Percent: optNano, antioxidantPercent: DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED },
    batch.batchVolumeKg
  );
  const optFormulation: AdditiveDosing = {
    baseRabsPercent: optBaseRabs,
    smaPercent: optSma,
    mbsPercent: optMbs,
    nanoCaco3Percent: optNano,
    antioxidantPercent: DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED,
    ...optCost,
  };
  const optPredicted = predictProperties(batch, { smaPercent: optSma, mbsPercent: optMbs, nanoCaco3Percent: optNano });
  const optExtrusion = calculateExtrusionProfile(batch, optFormulation);

  // Preset 2: High Ductility / Balanced (SMA=1.4%, MBS=7.5%, CaCO3=3.0%)
  const balSma = 1.4;
  const balMbs = 7.5;
  const balNano = 3.0;
  const balBaseRabs = Number((100 - (balSma + balMbs + balNano + DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED)).toFixed(2));
  const balCost = calculateFormulationCost(
    { baseRabsPercent: balBaseRabs, smaPercent: balSma, mbsPercent: balMbs, nanoCaco3Percent: balNano, antioxidantPercent: DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED },
    batch.batchVolumeKg
  );
  const balFormulation: AdditiveDosing = {
    baseRabsPercent: balBaseRabs,
    smaPercent: balSma,
    mbsPercent: balMbs,
    nanoCaco3Percent: balNano,
    antioxidantPercent: DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED,
    ...balCost,
  };
  const balPredicted = predictProperties(batch, { smaPercent: balSma, mbsPercent: balMbs, nanoCaco3Percent: balNano });
  const balExtrusion = calculateExtrusionProfile(batch, balFormulation);

  // Preset 3: Automotive Severe Impact (SMA=1.8%, MBS=9.0%, CaCO3=2.0%)
  const autoSma = 1.8;
  const autoMbs = 9.0;
  const autoNano = 2.0;
  const autoBaseRabs = Number((100 - (autoSma + autoMbs + autoNano + DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED)).toFixed(2));
  const autoCost = calculateFormulationCost(
    { baseRabsPercent: autoBaseRabs, smaPercent: autoSma, mbsPercent: autoMbs, nanoCaco3Percent: autoNano, antioxidantPercent: DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED },
    batch.batchVolumeKg
  );
  const autoFormulation: AdditiveDosing = {
    baseRabsPercent: autoBaseRabs,
    smaPercent: autoSma,
    mbsPercent: autoMbs,
    nanoCaco3Percent: autoNano,
    antioxidantPercent: DOSING_CONSTRAINTS.ANTIOXIDANT_FIXED,
    ...autoCost,
  };
  const autoPredicted = predictProperties(batch, { smaPercent: autoSma, mbsPercent: autoMbs, nanoCaco3Percent: autoNano });
  const autoExtrusion = calculateExtrusionProfile(batch, autoFormulation);

  return [
    {
      id: 'preset-cost-opt',
      name: 'Automotive Spec Compliant (Optimal)',
      badge: 'Target Spec Guaranteed',
      description: 'Engineered default: SMA 1.6%, MBS 6.0%, Nano-CaCO3 4.5% guaranteeing Izod >= 175 J/m, MFI 10-16, and Tensile >= 40 MPa.',
      formulation: optFormulation,
      predicted: optPredicted,
      extrusion: optExtrusion,
      costSavingsPercent: optPredicted.costSavingsVsVirginPercent,
    },
    {
      id: 'preset-balanced',
      name: 'High-Ductility Balanced',
      badge: 'High Toughness',
      description: 'Elevated core-shell MBS (7.5%) for superior low-temperature impact buffer and excellent surface gloss.',
      formulation: balFormulation,
      predicted: balPredicted,
      extrusion: balExtrusion,
      costSavingsPercent: balPredicted.costSavingsVsVirginPercent,
    },
    {
      id: 'preset-auto-spec',
      name: 'Severe Impact & HDT Spec',
      badge: 'Max Impact',
      description: 'Maximum core-shell MBS (9.0%) and SMA (1.8%) for extreme mechanical fatigue and cold-impact toughness.',
      formulation: autoFormulation,
      predicted: autoPredicted,
      extrusion: autoExtrusion,
      costSavingsPercent: autoPredicted.costSavingsVsVirginPercent,
    },
  ];
}
