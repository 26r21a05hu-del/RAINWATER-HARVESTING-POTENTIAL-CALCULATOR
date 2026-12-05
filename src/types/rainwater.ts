export type NavSection =
  | 'dashboard'
  | 'calculator'
  | 'rainfall'
  | 'tank-sizing'
  | 'cost-estimator'
  | 'history'
  | 'about'
  | 'settings';

export type DimensionUnit = 'metres' | 'feet';
export type RainfallUnit = 'millimetres' | 'centimetres';
export type RainfallPeriod = 'annual' | 'event';
export type RoofSurfaceType = 'metal_gi' | 'concrete_rcc' | 'clay_tile' | 'custom';
export type ThemePreference = 'light' | 'dark';
export type UnitPreference = 'metric' | 'imperial';
export type CurrencyCode = 'INR' | 'USD';

export interface RunoffCoefficientMap {
  metal_gi: number;
  concrete_rcc: number;
  clay_tile: number;
  custom: number;
}

export const DEFAULT_RUNOFF_COEFFICIENTS: RunoffCoefficientMap = {
  metal_gi: 0.90,
  concrete_rcc: 0.80,
  clay_tile: 0.75,
  custom: 0.70,
};

export interface SurfaceMetadata {
  id: RoofSurfaceType;
  label: string;
  shortLabel: string;
  description: string;
}

export const ROOF_SURFACE_META: Record<RoofSurfaceType, SurfaceMetadata> = {
  metal_gi: {
    id: 'metal_gi',
    label: 'Metal / GI Sheet',
    shortLabel: 'Metal / GI',
    description: 'Smooth galvanized iron or corrugated metal roofing with minimal absorption loss.',
  },
  concrete_rcc: {
    id: 'concrete_rcc',
    label: 'Concrete (RCC)',
    shortLabel: 'Concrete (RCC)',
    description: 'Reinforced cement concrete slab with moderate surface retention and evaporation.',
  },
  clay_tile: {
    id: 'clay_tile',
    label: 'Clay Tile',
    shortLabel: 'Clay Tile',
    description: 'Sloped terracotta or clay tiles with porous surface and joint absorption.',
  },
  custom: {
    id: 'custom',
    label: 'Other / Custom Surface',
    shortLabel: 'Custom',
    description: 'User-defined roofing material with a configurable runoff coefficient.',
  },
};

export interface CalculatorInput {
  projectName: string;
  cityLabel: string;
  length: string;
  width: string;
  dimensionUnit: DimensionUnit;
  rainfall: string;
  rainfallUnit: RainfallUnit;
  rainfallPeriod: RainfallPeriod;
  surfaceType: RoofSurfaceType;
  customSurfaceName: string;
  customCoefficient: string;
}

export interface ValidationErrors {
  length?: string;
  width?: string;
  rainfall?: string;
  customCoefficient?: string;
}

export interface CalculationResult {
  isValid: boolean;
  errors: ValidationErrors;
  lengthInput: number;
  widthInput: number;
  dimensionUnit: DimensionUnit;
  lengthMetres: number;
  widthMetres: number;
  roofAreaSqM: number;
  rainfallInput: number;
  rainfallUnit: RainfallUnit;
  rainfallMm: number;
  rainfallPeriod: RainfallPeriod;
  surfaceType: RoofSurfaceType;
  surfaceLabel: string;
  runoffCoefficient: number;
  volumeLitres: number;
  volumeKilolitres: number;
  volumeCubicMetres: number;
}

export interface SurfaceComparisonItem {
  surfaceType: RoofSurfaceType;
  label: string;
  shortLabel: string;
  coefficient: number;
  volumeLitres: number;
  volumeKilolitres: number;
  percentOfHighest: number;
  differenceFromHighestLitres: number;
  isHighest: boolean;
}

export interface MonthlyRainfallPoint {
  month: string;
  rainfallMm: number;
  rainyDays: number;
}

export interface HistoricalRainfallResponse {
  city: string;
  admin1: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  elevationM: number | null;
  year: number;
  reportingPeriod: string;
  annualTotalMm: number;
  peakDailyMm: number;
  peakDailyDate: string;
  totalRainyDays: number;
  validDaysCount: number;
  totalDaysInPeriod: number;
  monthlyBreakdown: MonthlyRainfallPoint[];
  dataSource: string;
  alternatives: Array<{ name: string; admin1: string; country: string }>;
}

export interface TankSizingInput {
  estimatedCollectionLitres: number;
  consumptionPerPersonLitres: number;
  numberOfPeople: number;
  storageDays: number;
}

export interface TankSizingResult {
  isValid: boolean;
  error?: string;
  dailyWaterDemandLitres: number;
  suggestedCapacityLitres: number;
  suggestedCapacityKl: number;
  storedVolumeLitres: number;
  overflowOrUnstoredLitres: number;
  percentOfCollectionStored: number;
  effectiveDaysCovered: number;
}

export type TankMaterial = 'hdpe' | 'ferrocement' | 'rcc_underground' | 'brick_masonry' | 'modular_crates';

export interface CostEstimatorInput {
  tankCapacityLitres: number;
  tankMaterial: TankMaterial;
  tankRatePerLitre: number;
  gutterLengthMetres: number;
  gutterRatePerMetre: number;
  pipeLengthMetres: number;
  pipeRatePerMetre: number;
  filterCost: number;
  installationCost: number;
  otherExpenses: number;
}

export interface CostEstimatorResult {
  isValid: boolean;
  error?: string;
  tankCost: number;
  gutterCost: number;
  pipeCost: number;
  pipeAndGutterCost: number;
  filterCost: number;
  installationCost: number;
  otherExpenses: number;
  totalEstimatedCost: number;
  costPerLitreCapacity: number;
}

export interface SavedCalculationRecord {
  id: string;
  createdAt: string;
  projectName: string;
  cityLabel: string;
  lengthInput: number;
  widthInput: number;
  dimensionUnit: DimensionUnit;
  lengthMetres: number;
  widthMetres: number;
  roofAreaSqM: number;
  rainfallInput: number;
  rainfallUnit: RainfallUnit;
  rainfallMm: number;
  rainfallPeriod: RainfallPeriod;
  surfaceType: RoofSurfaceType;
  surfaceLabel: string;
  runoffCoefficient: number;
  volumeLitres: number;
  volumeKilolitres: number;
  volumeCubicMetres: number;
}

export interface AppSettings {
  theme: ThemePreference;
  unitPreference: UnitPreference;
  currency: CurrencyCode;
  runoffCoefficients: RunoffCoefficientMap;
}
