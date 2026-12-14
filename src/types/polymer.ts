export type FeedstockSource =
  | 'Roadway E-Waste / Automotive Trim Regrind'
  | 'WEEE / E-Waste rABS'
  | 'Automotive Shredder Residue (ASR)'
  | 'Post-Consumer Small Appliances'
  | 'Industrial Mixed Regrind';

export type TargetApplication =
  | 'Automotive Interior Bumper Clip'
  | 'Automotive Interior Trim'
  | 'Electronics & IT Enclosure'
  | 'Power Tool Housing'
  | 'High-Gloss Appliance Bezel'
  | 'Structural Rigid Component';

export interface RawBatchQualityMetrics {
  id: string;
  batchCode: string;
  sourceType: FeedstockSource;
  initialIzod: number; // J/m (baseline standard is >= 180 J/m)
  initialMfi: number; // g/10min @ 220°C/10kg
  moisture: number; // % wt (moisture > 0.5% triggers high vacuum venting)
  ashContent: number; // % wt (inorganic residue)
  batchVolumeKg: number; // kg
  targetIzod: number; // J/m (default >= 180 J/m)
  targetMfi: number; // g/10min (default 14 - 18)
  targetMfiMin?: number; // g/10min (e.g. 12)
  targetMfiMax?: number; // g/10min (e.g. 16)
  targetTensileMin?: number; // MPa (e.g. 40)
  targetApplication: TargetApplication;
  createdAt: string;
}

export interface AdditiveDosing {
  baseRabsPercent: number; // % wt
  smaPercent: number; // % wt (0.5% - 2.0%) Chain extender (SMA / SAN-g-GMA)
  mbsPercent: number; // % wt (3.0% - 10.0%) Core-shell rubber toughener
  nanoCaco3Percent: number; // % wt (1.0% - 5.0%) Surface-treated Nano-CaCO3
  antioxidantPercent: number; // % wt (fixed at 0.3%) Primary/Secondary AO package
  costPerKg: number; // $/kg
  totalBatchCost: number; // $
}

export interface DegradationAnalysis {
  pbDegradationPercent: number; // % loss in active elastomeric rubber phase
  sanChainScissionSeverity: 'Mild' | 'Moderate' | 'Severe'; // based on MFI > 20
  volatileMoistureRisk: 'Low' | 'Moderate' | 'Critical'; // based on moisture > 0.5%
  inorganicContaminationRisk: 'Negligible' | 'Moderate' | 'High';
  molecularWeightLossFactor: number;
  primaryMechanism: string;
  recommendedExtrusionAction: string;
}

export interface ExtrusionProfile {
  feedTemp: number; // Zone 1 Feed (°C)
  transitionTemp: number; // Zone 2 Transition (°C)
  meltTemp: number; // Zone 3 Melt (°C)
  mixingTemp: number; // Zone 4 Mixing & Side Feeder (°C)
  dieTemp: number; // Zone 5 Die Head (°C)
  screwSpeedRpm: number; // RPM (250 - 450)
  vacuumMbar: number; // mbar absolute (40 - 200)
  sideFeederZone: number; // Zone 4
  sideFeederRpm: number; // RPM
  predictedMeltTemp: number; // Peak melt temp (°C, must be < 220°C)
  specificMechanicalEnergy: number; // kWh/kg
  motorTorquePercent: number; // %
  throughputKgPerHour: number; // kg/h
  isMeltTempSafe: boolean; // true if < 220°C
}

export interface PredictedProperties {
  izodImpact: number; // J/m
  izodImprovementPercent: number; // %
  mfi: number; // g/10min
  flexModulus: number; // MPa
  tensileStrength: number; // MPa
  hdt: number; // °C @ 1.82 MPa
  elongationAtBreak: number; // %
  meetsTarget: boolean;
  costSavingsVsVirginPercent: number; // vs $2.85/kg virgin ABS
}

export interface OptimizationPreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  formulation: AdditiveDosing;
  predicted: PredictedProperties;
  extrusion: ExtrusionProfile;
  costSavingsPercent: number;
}
