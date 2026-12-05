import {
  CalculationResult,
  CalculatorInput,
  CostEstimatorInput,
  CostEstimatorResult,
  CurrencyCode,
  DEFAULT_RUNOFF_COEFFICIENTS,
  DimensionUnit,
  RainfallUnit,
  ROOF_SURFACE_META,
  RoofSurfaceType,
  RunoffCoefficientMap,
  SurfaceComparisonItem,
  TankMaterial,
  TankSizingInput,
  TankSizingResult,
  ValidationErrors,
} from '../types/rainwater';

const FEET_TO_METRES = 0.3048;
const CM_TO_MM = 10;

export const TANK_MATERIAL_RATES: Record<
  TankMaterial,
  { label: string; defaultRateInrPerLitre: number; defaultRateUsdPerLitre: number; note: string }
> = {
  hdpe: {
    label: 'HDPE / Plastic Overhead or Ground Tank',
    defaultRateInrPerLitre: 6.5,
    defaultRateUsdPerLitre: 0.14,
    note: 'Prefabricated food-grade polyethylene tank; fast installation.',
  },
  ferrocement: {
    label: 'Ferrocement Cylindrical Tank',
    defaultRateInrPerLitre: 8.5,
    defaultRateUsdPerLitre: 0.18,
    note: 'Thin-wall cement mortar over wire mesh; suitable for 5,000–25,000 L.',
  },
  rcc_underground: {
    label: 'RCC Underground Sump',
    defaultRateInrPerLitre: 14.0,
    defaultRateUsdPerLitre: 0.28,
    note: 'Reinforced concrete excavated sump; saves surface yard space.',
  },
  brick_masonry: {
    label: 'Brick Masonry Storage Tank',
    defaultRateInrPerLitre: 10.5,
    defaultRateUsdPerLitre: 0.22,
    note: 'Plastered brickwork tank with waterproofing compound.',
  },
  modular_crates: {
    label: 'Modular Underground Geocellular Crates',
    defaultRateInrPerLitre: 16.0,
    defaultRateUsdPerLitre: 0.34,
    note: 'High-void polypropylene modules for sub-surface retention.',
  },
};

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function feetToMetres(feet: number): number {
  return feet * FEET_TO_METRES;
}

export function centimetresToMillimetres(cm: number): number {
  return cm * CM_TO_MM;
}

export function convertLengthToMetres(value: number, unit: DimensionUnit): number {
  return unit === 'feet' ? feetToMetres(value) : value;
}

export function convertRainfallToMm(value: number, unit: RainfallUnit): number {
  return unit === 'centimetres' ? centimetresToMillimetres(value) : value;
}

export function calculateRoofArea(lengthMetres: number, widthMetres: number): number {
  return lengthMetres * widthMetres;
}

export function getRunoffCoefficient(
  surfaceType: RoofSurfaceType,
  coefficients: RunoffCoefficientMap = DEFAULT_RUNOFF_COEFFICIENTS,
  customCoefficient?: number
): number {
  if (surfaceType === 'custom' && typeof customCoefficient === 'number' && Number.isFinite(customCoefficient)) {
    return customCoefficient;
  }
  return coefficients[surfaceType];
}

export function estimateRainwaterVolume(
  areaSqM: number,
  rainfallMm: number,
  runoffCoefficient: number
): number {
  // Mathematical model: V = A * R * C (1 mm over 1 m^2 = 1 litre)
  return areaSqM * rainfallMm * runoffCoefficient;
}

export function calculateRainwaterPotential(
  input: CalculatorInput,
  coefficients: RunoffCoefficientMap = DEFAULT_RUNOFF_COEFFICIENTS
): CalculationResult {
  const errors: ValidationErrors = {};

  const parsedLength = Number(input.length);
  const parsedWidth = Number(input.width);
  const parsedRainfall = Number(input.rainfall);
  const parsedCustomCoeff = Number(input.customCoefficient);

  if (input.length.trim() === '' || !Number.isFinite(parsedLength)) {
    errors.length = 'Enter a valid roof length.';
  } else if (parsedLength <= 0) {
    errors.length = 'Roof length must be greater than zero.';
  } else if (parsedLength > 10000) {
    errors.length = 'Roof length exceeds realistic maximum (10,000).';
  }

  if (input.width.trim() === '' || !Number.isFinite(parsedWidth)) {
    errors.width = 'Enter a valid roof width.';
  } else if (parsedWidth <= 0) {
    errors.width = 'Roof width must be greater than zero.';
  } else if (parsedWidth > 10000) {
    errors.width = 'Roof width exceeds realistic maximum (10,000).';
  }

  if (input.rainfall.trim() === '' || !Number.isFinite(parsedRainfall)) {
    errors.rainfall = 'Enter a valid rainfall depth.';
  } else if (parsedRainfall <= 0) {
    errors.rainfall = 'Rainfall amount must be greater than zero.';
  } else if (parsedRainfall > 25000) {
    errors.rainfall = 'Rainfall depth exceeds realistic maximum (25,000 mm).';
  }

  if (input.surfaceType === 'custom') {
    if (input.customCoefficient.trim() === '' || !Number.isFinite(parsedCustomCoeff)) {
      errors.customCoefficient = 'Enter a valid custom runoff coefficient.';
    } else if (parsedCustomCoeff <= 0 || parsedCustomCoeff > 1) {
      errors.customCoefficient = 'Runoff coefficient must be between 0.01 and 1.00.';
    }
  }

  const isValid = Object.keys(errors).length === 0;
  const surfaceLabel =
    input.surfaceType === 'custom' && input.customSurfaceName.trim().length > 0
      ? input.customSurfaceName.trim()
      : ROOF_SURFACE_META[input.surfaceType].label;

  const activeCoefficient = getRunoffCoefficient(
    input.surfaceType,
    coefficients,
    input.surfaceType === 'custom' ? parsedCustomCoeff : undefined
  );

  if (!isValid) {
    return {
      isValid: false,
      errors,
      lengthInput: Number.isFinite(parsedLength) ? parsedLength : 0,
      widthInput: Number.isFinite(parsedWidth) ? parsedWidth : 0,
      dimensionUnit: input.dimensionUnit,
      lengthMetres: 0,
      widthMetres: 0,
      roofAreaSqM: 0,
      rainfallInput: Number.isFinite(parsedRainfall) ? parsedRainfall : 0,
      rainfallUnit: input.rainfallUnit,
      rainfallMm: 0,
      rainfallPeriod: input.rainfallPeriod,
      surfaceType: input.surfaceType,
      surfaceLabel,
      runoffCoefficient: Number.isFinite(activeCoefficient) ? activeCoefficient : 0,
      volumeLitres: 0,
      volumeKilolitres: 0,
      volumeCubicMetres: 0,
    };
  }

  const lengthMetres = convertLengthToMetres(parsedLength, input.dimensionUnit);
  const widthMetres = convertLengthToMetres(parsedWidth, input.dimensionUnit);
  const roofAreaSqM = calculateRoofArea(lengthMetres, widthMetres);
  const rainfallMm = convertRainfallToMm(parsedRainfall, input.rainfallUnit);
  const volumeLitres = estimateRainwaterVolume(roofAreaSqM, rainfallMm, activeCoefficient);
  const volumeKilolitres = volumeLitres / 1000;

  return {
    isValid: true,
    errors: {},
    lengthInput: parsedLength,
    widthInput: parsedWidth,
    dimensionUnit: input.dimensionUnit,
    lengthMetres: roundTo(lengthMetres, 4),
    widthMetres: roundTo(widthMetres, 4),
    roofAreaSqM: roundTo(roofAreaSqM, 2),
    rainfallInput: parsedRainfall,
    rainfallUnit: input.rainfallUnit,
    rainfallMm: roundTo(rainfallMm, 2),
    rainfallPeriod: input.rainfallPeriod,
    surfaceType: input.surfaceType,
    surfaceLabel,
    runoffCoefficient: roundTo(activeCoefficient, 3),
    volumeLitres: roundTo(volumeLitres, 2),
    volumeKilolitres: roundTo(volumeKilolitres, 3),
    volumeCubicMetres: roundTo(volumeKilolitres, 3),
  };
}

export function compareRoofSurfaces(
  areaSqM: number,
  rainfallMm: number,
  coefficients: RunoffCoefficientMap,
  options?: {
    includeCustom?: boolean;
    customName?: string;
    customCoefficient?: number;
  }
): SurfaceComparisonItem[] {
  if (areaSqM <= 0 || rainfallMm <= 0) {
    return [];
  }

  const surfaces: Array<{
    surfaceType: RoofSurfaceType;
    label: string;
    shortLabel: string;
    coefficient: number;
  }> = [
    {
      surfaceType: 'metal_gi',
      label: ROOF_SURFACE_META.metal_gi.label,
      shortLabel: ROOF_SURFACE_META.metal_gi.shortLabel,
      coefficient: coefficients.metal_gi,
    },
    {
      surfaceType: 'concrete_rcc',
      label: ROOF_SURFACE_META.concrete_rcc.label,
      shortLabel: ROOF_SURFACE_META.concrete_rcc.shortLabel,
      coefficient: coefficients.concrete_rcc,
    },
    {
      surfaceType: 'clay_tile',
      label: ROOF_SURFACE_META.clay_tile.label,
      shortLabel: ROOF_SURFACE_META.clay_tile.shortLabel,
      coefficient: coefficients.clay_tile,
    },
  ];

  if (options?.includeCustom) {
    const customCoeff =
      typeof options.customCoefficient === 'number' &&
      Number.isFinite(options.customCoefficient) &&
      options.customCoefficient > 0 &&
      options.customCoefficient <= 1
        ? options.customCoefficient
        : coefficients.custom;
    surfaces.push({
      surfaceType: 'custom',
      label: options.customName?.trim() ? options.customName.trim() : 'Custom Surface',
      shortLabel: options.customName?.trim() ? options.customName.trim() : 'Custom',
      coefficient: customCoeff,
    });
  }

  const rawVolumes = surfaces.map((surface) => {
    const volumeLitres = estimateRainwaterVolume(areaSqM, rainfallMm, surface.coefficient);
    return {
      ...surface,
      volumeLitres: roundTo(volumeLitres, 2),
      volumeKilolitres: roundTo(volumeLitres / 1000, 3),
    };
  });

  const highestVolume = Math.max(...rawVolumes.map((item) => item.volumeLitres));

  return rawVolumes.map((item) => {
    const percentOfHighest = highestVolume > 0 ? roundTo((item.volumeLitres / highestVolume) * 100, 1) : 0;
    const differenceFromHighestLitres = roundTo(highestVolume - item.volumeLitres, 2);
    return {
      ...item,
      percentOfHighest,
      differenceFromHighestLitres,
      isHighest: item.volumeLitres === highestVolume,
    };
  });
}

export function calculateTankSizing(input: TankSizingInput): TankSizingResult {
  const { estimatedCollectionLitres, consumptionPerPersonLitres, numberOfPeople, storageDays } = input;

  if (
    !Number.isFinite(estimatedCollectionLitres) ||
    estimatedCollectionLitres <= 0 ||
    !Number.isFinite(consumptionPerPersonLitres) ||
    consumptionPerPersonLitres <= 0 ||
    !Number.isFinite(numberOfPeople) ||
    numberOfPeople <= 0 ||
    !Number.isFinite(storageDays) ||
    storageDays <= 0
  ) {
    return {
      isValid: false,
      error: 'All tank sizing inputs must be positive numbers.',
      dailyWaterDemandLitres: 0,
      suggestedCapacityLitres: 0,
      suggestedCapacityKl: 0,
      storedVolumeLitres: 0,
      overflowOrUnstoredLitres: 0,
      percentOfCollectionStored: 0,
      effectiveDaysCovered: 0,
    };
  }

  const dailyWaterDemandLitres = consumptionPerPersonLitres * numberOfPeople;
  const demandBasedCapacity = dailyWaterDemandLitres * storageDays;
  // Cap suggested capacity at estimated collection if user's target demand exceeds total annual/event supply, or report demand-based capacity transparently
  const suggestedCapacityLitres = roundTo(demandBasedCapacity, 0);
  const storedVolumeLitres = Math.min(estimatedCollectionLitres, suggestedCapacityLitres);
  const overflowOrUnstoredLitres = Math.max(0, estimatedCollectionLitres - suggestedCapacityLitres);
  const percentOfCollectionStored = Math.min(
    100,
    roundTo((suggestedCapacityLitres / estimatedCollectionLitres) * 100, 1)
  );
  const effectiveDaysCovered = roundTo(storedVolumeLitres / dailyWaterDemandLitres, 1);

  return {
    isValid: true,
    dailyWaterDemandLitres: roundTo(dailyWaterDemandLitres, 1),
    suggestedCapacityLitres,
    suggestedCapacityKl: roundTo(suggestedCapacityLitres / 1000, 2),
    storedVolumeLitres: roundTo(storedVolumeLitres, 1),
    overflowOrUnstoredLitres: roundTo(overflowOrUnstoredLitres, 1),
    percentOfCollectionStored,
    effectiveDaysCovered,
  };
}

export function calculateProjectCost(input: CostEstimatorInput): CostEstimatorResult {
  const values = [
    input.tankCapacityLitres,
    input.tankRatePerLitre,
    input.gutterLengthMetres,
    input.gutterRatePerMetre,
    input.pipeLengthMetres,
    input.pipeRatePerMetre,
    input.filterCost,
    input.installationCost,
    input.otherExpenses,
  ];

  if (values.some((v) => !Number.isFinite(v) || v < 0) || input.tankCapacityLitres <= 0) {
    return {
      isValid: false,
      error: 'Tank capacity must be positive and cost inputs cannot be negative.',
      tankCost: 0,
      gutterCost: 0,
      pipeCost: 0,
      pipeAndGutterCost: 0,
      filterCost: 0,
      installationCost: 0,
      otherExpenses: 0,
      totalEstimatedCost: 0,
      costPerLitreCapacity: 0,
    };
  }

  const tankCost = roundTo(input.tankCapacityLitres * input.tankRatePerLitre, 2);
  const gutterCost = roundTo(input.gutterLengthMetres * input.gutterRatePerMetre, 2);
  const pipeCost = roundTo(input.pipeLengthMetres * input.pipeRatePerMetre, 2);
  const pipeAndGutterCost = roundTo(gutterCost + pipeCost, 2);
  const filterCost = roundTo(input.filterCost, 2);
  const installationCost = roundTo(input.installationCost, 2);
  const otherExpenses = roundTo(input.otherExpenses, 2);
  const totalEstimatedCost = roundTo(
    tankCost + pipeAndGutterCost + filterCost + installationCost + otherExpenses,
    2
  );

  return {
    isValid: true,
    tankCost,
    gutterCost,
    pipeCost,
    pipeAndGutterCost,
    filterCost,
    installationCost,
    otherExpenses,
    totalEstimatedCost,
    costPerLitreCapacity: roundTo(totalEstimatedCost / input.tankCapacityLitres, 2),
  };
}

export function formatNumber(value: number, maxDecimals = 2): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatLitres(litres: number): string {
  return `${formatNumber(litres, 0)} L`;
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
