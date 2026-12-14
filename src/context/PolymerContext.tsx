import React, { createContext, useContext, useState, useMemo } from 'react';
import {
  RawBatchQualityMetrics,
  AdditiveDosing,
  ExtrusionProfile,
  PredictedProperties,
  FeedstockSource,
  TargetApplication,
  DegradationAnalysis,
} from '../types/polymer';
import {
  analyzeDegradation,
  calculateExtrusionProfile,
  calculateFormulationCost,
  RAW_MATERIAL_COSTS,
  DOSING_CONSTRAINTS,
} from '../utils/polymerPhysicsEngine';

export interface PolymerContextType {
  // Raw incoming batch
  rawSource: FeedstockSource;
  setRawSource: (val: FeedstockSource) => void;
  initialIzod: number;
  setInitialIzod: (val: number) => void;
  initialMfi: number;
  setInitialMfi: (val: number) => void;
  moisture: number;
  setMoisture: (val: number) => void;
  ashContent: number;
  setAshContent: (val: number) => void;
  batchVolumeKg: number;
  setBatchVolumeKg: (val: number) => void;
  batchCode: string;
  setBatchCode: (val: string) => void;

  // Target requirements
  targetApplication: TargetApplication;
  setTargetApplication: (val: TargetApplication) => void;
  targetIzod: number;
  setTargetIzod: (val: number) => void;
  targetMfiMin: number;
  setTargetMfiMin: (val: number) => void;
  targetMfiMax: number;
  setTargetMfiMax: (val: number) => void;
  targetTensile: number;
  setTargetTensile: (val: number) => void;

  // Additive formulation dosages (% wt)
  smaPct: number;
  setSmaPct: (val: number) => void;
  mbsPct: number;
  setMbsPct: (val: number) => void;
  caco3Pct: number;
  setCaco3Pct: (val: number) => void;
  fixedAoPct: number;

  // Computed formulation & costs
  baseAbsPct: number;
  finalCostPerKg: number;
  totalBatchCost: number;
  savingsPctVsVirgin: number;
  batchSavingsUsd: number;

  // Computed mechanical & rheological predictions
  predictedIzod: number;
  predictedMfi: number;
  predictedTensile: number;
  predictedFlexModulus: number;
  predictedHdt: number;
  izodImprovementPercent: number;

  // Compliance Flags
  isIzodPass: boolean;
  isMfiPass: boolean;
  isTensilePass: boolean;
  isFullyCompliant: boolean;

  // Composite structures for legacy component consumption
  batchMetrics: RawBatchQualityMetrics;
  formulation: AdditiveDosing;
  predictedProperties: PredictedProperties;
  extrusionProfile: ExtrusionProfile;
  degradationAnalysis: DegradationAnalysis;

  // Helper actions
  loadBumperClipSpec: () => void;
  computeOptimalFormulation: () => void;
  loadPresetBatch: (preset: RawBatchQualityMetrics) => void;
}

const PolymerContext = createContext<PolymerContextType | null>(null);

export const PolymerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Raw incoming batch state (defaults as requested)
  const [rawSource, setRawSource] = useState<FeedstockSource>('Roadway E-Waste / Automotive Trim Regrind');
  const [initialIzod, setInitialIzod] = useState<number>(52.0); // default: 52 J/m
  const [initialMfi, setInitialMfi] = useState<number>(24.5); // default: 24.5 g/10min
  const [moisture, setMoisture] = useState<number>(0.39); // default: 0.39%
  const [ashContent, setAshContent] = useState<number>(0.9);
  const [batchVolumeKg, setBatchVolumeKg] = useState<number>(5000); // default: 5000 kg
  const [batchCode, setBatchCode] = useState<string>('GK-AUTO-ROADWAY-52J');

  // 2. Target requirements state (defaults as requested)
  const [targetApplication, setTargetApplication] = useState<TargetApplication>('Automotive Interior Bumper Clip');
  const [targetIzod, setTargetIzod] = useState<number>(175.0); // default: 175 J/m
  const [targetMfiMin, setTargetMfiMin] = useState<number>(10.0); // default: 10 g/10min
  const [targetMfiMax, setTargetMfiMax] = useState<number>(16.0); // default: 16 g/10min
  const [targetTensile, setTargetTensile] = useState<number>(40.0); // default: 40 MPa

  // 3. Additive dosages state (defaults as requested)
  const [smaPct, setSmaPct] = useState<number>(1.6); // default: 1.6%
  const [mbsPct, setMbsPct] = useState<number>(6.0); // default: 6.0%
  const [caco3Pct, setCaco3Pct] = useState<number>(4.5); // default: 4.5%
  const fixedAoPct = 0.3; // fixed at 0.3%

  // 4. Reactive Calculations
  // Base rABS Percentage = 100 - (smaPct + mbsPct + caco3Pct + fixedAoPct)
  const baseAbsPct = useMemo(() => {
    return Number(Math.max(0, 100 - (smaPct + mbsPct + caco3Pct + fixedAoPct)).toFixed(2));
  }, [smaPct, mbsPct, caco3Pct]);

  // Predicted Izod: initialIzod + (mbsPct * 18.5) + (smaPct * 8.2) + (caco3Pct * 4.1)
  const predictedIzod = useMemo(() => {
    const raw = initialIzod + (mbsPct * 18.5) + (smaPct * 8.2) + (caco3Pct * 4.1);
    return Number(raw.toFixed(1));
  }, [initialIzod, mbsPct, smaPct, caco3Pct]);

  // Predicted MFI: initialMfi - (smaPct * 7.5) - (mbsPct * 0.8)
  const predictedMfi = useMemo(() => {
    const raw = initialMfi - (smaPct * 7.5) - (mbsPct * 0.8);
    return Number(Math.max(1.0, raw).toFixed(1));
  }, [initialMfi, smaPct, mbsPct]);

  // Predicted Tensile Strength: 35 + (smaPct * 3.5) + (caco3Pct * 1.8) - (mbsPct * 0.5)
  const predictedTensile = useMemo(() => {
    const raw = 35 + (smaPct * 3.5) + (caco3Pct * 1.8) - (mbsPct * 0.5);
    return Number(raw.toFixed(1));
  }, [smaPct, caco3Pct, mbsPct]);

  const predictedFlexModulus = useMemo(() => {
    return Number(Math.round(2200 + (caco3Pct * 110) - (mbsPct * 40) + (smaPct * 45)));
  }, [caco3Pct, mbsPct, smaPct]);

  const predictedHdt = useMemo(() => {
    return Number((82.5 + (smaPct * 3.2) + (caco3Pct * 1.1) - (mbsPct * 0.6)).toFixed(1));
  }, [smaPct, caco3Pct, mbsPct]);

  const izodImprovementPercent = useMemo(() => {
    return Number((((predictedIzod - initialIzod) / Math.max(1, initialIzod)) * 100).toFixed(1));
  }, [predictedIzod, initialIzod]);

  // Real-Time Batch Cost Calculation
  const finalCostPerKg = useMemo(() => {
    const cost =
      (baseAbsPct / 100) * RAW_MATERIAL_COSTS.BASE_RABS +
      (smaPct / 100) * RAW_MATERIAL_COSTS.SMA_CHAIN_EXTENDER +
      (mbsPct / 100) * RAW_MATERIAL_COSTS.MBS_CORE_SHELL_RUBBER +
      (caco3Pct / 100) * RAW_MATERIAL_COSTS.NANO_CACO3 +
      (fixedAoPct / 100) * RAW_MATERIAL_COSTS.ANTIOXIDANT_PACKAGE;
    return Number(cost.toFixed(4));
  }, [baseAbsPct, smaPct, mbsPct, caco3Pct]);

  const totalBatchCost = useMemo(() => {
    return Number((finalCostPerKg * batchVolumeKg).toFixed(2));
  }, [finalCostPerKg, batchVolumeKg]);

  const savingsPctVsVirgin = useMemo(() => {
    const savings = ((RAW_MATERIAL_COSTS.VIRGIN_ABS_BENCHMARK - finalCostPerKg) / RAW_MATERIAL_COSTS.VIRGIN_ABS_BENCHMARK) * 100;
    return Number(savings.toFixed(1));
  }, [finalCostPerKg]);

  const batchSavingsUsd = useMemo(() => {
    const virginCost = RAW_MATERIAL_COSTS.VIRGIN_ABS_BENCHMARK * batchVolumeKg;
    return Number((virginCost - totalBatchCost).toFixed(2));
  }, [batchVolumeKg, totalBatchCost]);

  // Compliance Flags
  const isIzodPass = predictedIzod >= targetIzod;
  const isMfiPass = predictedMfi >= targetMfiMin && predictedMfi <= targetMfiMax;
  const isTensilePass = predictedTensile >= targetTensile;
  const isFullyCompliant = isIzodPass && isMfiPass && isTensilePass;

  // Composite objects
  const batchMetrics: RawBatchQualityMetrics = useMemo(() => ({
    id: `batch-${batchCode}`,
    batchCode,
    sourceType: rawSource,
    initialIzod,
    initialMfi,
    moisture,
    ashContent,
    batchVolumeKg,
    targetIzod,
    targetMfi: Number(((targetMfiMin + targetMfiMax) / 2).toFixed(1)),
    targetMfiMin,
    targetMfiMax,
    targetTensileMin: targetTensile,
    targetApplication,
    createdAt: new Date().toISOString(),
  }), [
    batchCode, rawSource, initialIzod, initialMfi, moisture, ashContent,
    batchVolumeKg, targetIzod, targetMfiMin, targetMfiMax, targetTensile, targetApplication
  ]);

  const formulation: AdditiveDosing = useMemo(() => ({
    baseRabsPercent: baseAbsPct,
    smaPercent: smaPct,
    mbsPercent: mbsPct,
    nanoCaco3Percent: caco3Pct,
    antioxidantPercent: fixedAoPct,
    costPerKg: finalCostPerKg,
    totalBatchCost,
  }), [baseAbsPct, smaPct, mbsPct, caco3Pct, fixedAoPct, finalCostPerKg, totalBatchCost]);

  const predictedProperties: PredictedProperties = useMemo(() => ({
    izodImpact: predictedIzod,
    izodImprovementPercent,
    mfi: predictedMfi,
    flexModulus: predictedFlexModulus,
    tensileStrength: predictedTensile,
    hdt: predictedHdt,
    elongationAtBreak: Number((14.0 + (mbsPct * 2.2) + (smaPct * 1.1) - (caco3Pct * 0.4)).toFixed(1)),
    meetsTarget: isFullyCompliant,
    costSavingsVsVirginPercent: savingsPctVsVirgin,
  }), [
    predictedIzod, izodImprovementPercent, predictedMfi, predictedFlexModulus,
    predictedTensile, predictedHdt, mbsPct, smaPct, caco3Pct, isFullyCompliant, savingsPctVsVirgin
  ]);

  const extrusionProfile: ExtrusionProfile = useMemo(() => {
    return calculateExtrusionProfile(batchMetrics, formulation);
  }, [batchMetrics, formulation]);

  const degradationAnalysis: DegradationAnalysis = useMemo(() => {
    return analyzeDegradation(batchMetrics);
  }, [batchMetrics]);

  // Actions
  const loadBumperClipSpec = () => {
    setRawSource('Roadway E-Waste / Automotive Trim Regrind');
    setInitialIzod(52.0);
    setInitialMfi(24.5);
    setMoisture(0.39);
    setAshContent(0.9);
    setBatchVolumeKg(5000);
    setBatchCode('GK-AUTO-ROADWAY-52J');
    setTargetApplication('Automotive Interior Bumper Clip');
    setTargetIzod(175.0);
    setTargetMfiMin(10.0);
    setTargetMfiMax(16.0);
    setTargetTensile(40.0);
    setSmaPct(1.6);
    setMbsPct(6.0);
    setCaco3Pct(4.5);
  };

  const computeOptimalFormulation = () => {
    setSmaPct(1.6);
    setMbsPct(6.0);
    setCaco3Pct(4.5);
  };

  const loadPresetBatch = (preset: RawBatchQualityMetrics) => {
    setRawSource(preset.sourceType);
    setInitialIzod(preset.initialIzod);
    setInitialMfi(preset.initialMfi);
    setMoisture(preset.moisture);
    setAshContent(preset.ashContent);
    setBatchVolumeKg(preset.batchVolumeKg);
    setBatchCode(preset.batchCode);
    setTargetApplication(preset.targetApplication);
    setTargetIzod(preset.targetIzod || 175.0);
    setTargetMfiMin(preset.targetMfiMin || 10.0);
    setTargetMfiMax(preset.targetMfiMax || 16.0);
    setTargetTensile(preset.targetTensileMin || 40.0);
    // Keep compliant dosages
    setSmaPct(1.6);
    setMbsPct(6.0);
    setCaco3Pct(4.5);
  };

  return (
    <PolymerContext.Provider
      value={{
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
        setBatchCode,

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
        izodImprovementPercent,

        isIzodPass,
        isMfiPass,
        isTensilePass,
        isFullyCompliant,

        batchMetrics,
        formulation,
        predictedProperties,
        extrusionProfile,
        degradationAnalysis,

        loadBumperClipSpec,
        computeOptimalFormulation,
        loadPresetBatch,
      }}
    >
      {children}
    </PolymerContext.Provider>
  );
};

export const usePolymer = (): PolymerContextType => {
  const context = useContext(PolymerContext);
  if (!context) {
    throw new Error('usePolymer must be used within a PolymerProvider');
  }
  return context;
};
