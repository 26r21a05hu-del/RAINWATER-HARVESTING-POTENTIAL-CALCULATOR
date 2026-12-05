import { useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  CloudRain,
  Cylinder,
  FileDown,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  CalculationResult,
  CalculatorInput,
  ROOF_SURFACE_META,
  RoofSurfaceType,
  RunoffCoefficientMap,
} from '../types/rainwater';
import { compareRoofSurfaces, formatNumber } from '../utils/calculations';
import { InfoTooltip } from './InfoTooltip';
import { RoofSurfaceComparison } from './RoofSurfaceComparison';

interface RainwaterCalculatorProps {
  input: CalculatorInput;
  result: CalculationResult;
  coefficients: RunoffCoefficientMap;
  onChangeInput: (next: CalculatorInput) => void;
  onReset: () => void;
  onSaveResult: () => void;
  onDownloadReport: () => void;
  onNavigateRainfall: () => void;
  onSendToTankSizer: (litres: number) => void;
}

export function RainwaterCalculator({
  input,
  result,
  coefficients,
  onChangeInput,
  onReset,
  onSaveResult,
  onDownloadReport,
  onNavigateRainfall,
  onSendToTankSizer,
}: RainwaterCalculatorProps) {
  const [showComparison, setShowComparison] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [serverVerifying, setServerVerifying] = useState(false);

  const updateField = <K extends keyof CalculatorInput>(field: K, value: CalculatorInput[K]) => {
    setStatusMessage(null);
    onChangeInput({ ...input, [field]: value });
  };

  const handleCalculateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result.isValid) {
      setStatusMessage(null);
      return;
    }

    setServerVerifying(true);
    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          length: Number(input.length),
          width: Number(input.width),
          dimensionUnit: input.dimensionUnit,
          rainfall: Number(input.rainfall),
          rainfallUnit: input.rainfallUnit,
          runoffCoefficient: result.runoffCoefficient,
        }),
      });
      if (response.ok) {
        setStatusMessage(
          `Calculated ${formatNumber(result.volumeLitres, 0)} litres (${formatNumber(result.volumeKilolitres, 2)} KL).`
        );
      } else {
        setStatusMessage(
          `Calculated ${formatNumber(result.volumeLitres, 0)} litres (${formatNumber(result.volumeKilolitres, 2)} KL).`
        );
      }
    } catch {
      setStatusMessage(
        `Calculated ${formatNumber(result.volumeLitres, 0)} litres (${formatNumber(result.volumeKilolitres, 2)} KL).`
      );
    } finally {
      setServerVerifying(false);
    }
  };

  const handleSave = () => {
    if (!result.isValid) return;
    onSaveResult();
    setStatusMessage('Saved calculation to Calculation History.');
  };

  const handleCompareClick = () => {
    setShowComparison(true);
    setTimeout(() => {
      document.getElementById('surface-comparison-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // Fill level percentage inside the water-drop graphic (visually scales smoothly up to 150,000 L)
  const dropFillPercent = result.isValid
    ? Math.max(18, Math.min(92, Math.round((Math.log10(Math.max(result.volumeLitres, 10)) / 5.5) * 92)))
    : 12;

  const customCoeffNum = Number(input.customCoefficient);
  const surfaceComparisons = result.isValid
    ? compareRoofSurfaces(result.roofAreaSqM, result.rainfallMm, coefficients, {
        includeCustom: input.surfaceType === 'custom',
        customName: input.customSurfaceName,
        customCoefficient: Number.isFinite(customCoeffNum) ? customCoeffNum : coefficients.custom,
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column: Input Form */}
        <form
          onSubmit={handleCalculateSubmit}
          noValidate
          className="rounded-xl border border-[#DCE6DF] bg-white p-6 xl:col-span-7 dark:border-[#1E2F26] dark:bg-[#111C17]"
        >
          <div className="border-b border-[#DCE6DF] pb-4 dark:border-[#1E2F26]">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Rooftop Rainwater Harvesting Calculator
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Enter roof dimensions, rainfall depth, and roof surface material to estimate harvestable water using{' '}
              <span className="font-mono font-semibold text-[#14532D] dark:text-emerald-400">V = A × R × C</span>.
            </p>
          </div>

          <div className="mt-5 space-y-6">
            {/* Project Identification */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-project-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Project / Building Label
                </label>
                <input
                  id="calc-project-name"
                  type="text"
                  value={input.projectName}
                  onChange={(e) => updateField('projectName', e.target.value)}
                  placeholder="e.g., Residential Terrace or Campus Block"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="calc-city-label"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Location / City (Optional)
                </label>
                <input
                  id="calc-city-label"
                  type="text"
                  value={input.cityLabel}
                  onChange={(e) => updateField('cityLabel', e.target.value)}
                  placeholder="e.g., Hyderabad"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
            </div>

            {/* Section A: Roof Dimensions */}
            <div className="space-y-3 border-t border-[#DCE6DF] pt-5 dark:border-[#1E2F26]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  A. Roof Dimensions
                </h3>
                <div className="flex items-center gap-2">
                  <label htmlFor="dimension-unit" className="text-xs text-slate-500 dark:text-slate-400">
                    Unit:
                  </label>
                  <select
                    id="dimension-unit"
                    value={input.dimensionUnit}
                    onChange={(e) => updateField('dimensionUnit', e.target.value as CalculatorInput['dimensionUnit'])}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-slate-200"
                  >
                    <option value="metres">Metres (m)</option>
                    <option value="feet">Feet (ft)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="roof-length" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Roof Length ({input.dimensionUnit})
                  </label>
                  <input
                    id="roof-length"
                    type="number"
                    step="any"
                    min="0"
                    value={input.length}
                    onChange={(e) => updateField('length', e.target.value)}
                    aria-invalid={Boolean(result.errors.length)}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 ${
                      result.errors.length
                        ? 'border-red-500 bg-red-50/40 text-red-900 focus:ring-red-500/20 dark:bg-red-950/20 dark:text-red-200'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-[#15803D] focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white'
                    }`}
                  />
                  {result.errors.length && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {result.errors.length}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="roof-width" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Roof Width ({input.dimensionUnit})
                  </label>
                  <input
                    id="roof-width"
                    type="number"
                    step="any"
                    min="0"
                    value={input.width}
                    onChange={(e) => updateField('width', e.target.value)}
                    aria-invalid={Boolean(result.errors.width)}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 ${
                      result.errors.width
                        ? 'border-red-500 bg-red-50/40 text-red-900 focus:ring-red-500/20 dark:bg-red-950/20 dark:text-red-200'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-[#15803D] focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white'
                    }`}
                  />
                  {result.errors.width && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {result.errors.width}
                    </p>
                  )}
                </div>
              </div>

              {result.isValid && (
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Metric equivalent: {formatNumber(result.lengthMetres, 2)} m × {formatNumber(result.widthMetres, 2)} m ={' '}
                  <span className="font-semibold text-[#14532D] dark:text-emerald-400">
                    {formatNumber(result.roofAreaSqM, 2)} m²
                  </span>
                </p>
              )}
            </div>

            {/* Section B: Rainfall Information */}
            <div className="space-y-3 border-t border-[#DCE6DF] pt-5 dark:border-[#1E2F26]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  B. Rainfall Information
                </h3>
                <button
                  type="button"
                  onClick={onNavigateRainfall}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] hover:underline dark:text-sky-400"
                >
                  <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lookup historical city rainfall</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="rainfall-amount" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Rainfall Amount
                  </label>
                  <input
                    id="rainfall-amount"
                    type="number"
                    step="any"
                    min="0"
                    value={input.rainfall}
                    onChange={(e) => updateField('rainfall', e.target.value)}
                    aria-invalid={Boolean(result.errors.rainfall)}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 ${
                      result.errors.rainfall
                        ? 'border-red-500 bg-red-50/40 text-red-900 focus:ring-red-500/20 dark:bg-red-950/20 dark:text-red-200'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-[#15803D] focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white'
                    }`}
                  />
                  {result.errors.rainfall && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {result.errors.rainfall}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="rainfall-unit" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Rainfall Unit
                  </label>
                  <select
                    id="rainfall-unit"
                    value={input.rainfallUnit}
                    onChange={(e) => updateField('rainfallUnit', e.target.value as CalculatorInput['rainfallUnit'])}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                  >
                    <option value="millimetres">Millimetres (mm)</option>
                    <option value="centimetres">Centimetres (cm)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="rainfall-period" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Rainfall Period
                  </label>
                  <select
                    id="rainfall-period"
                    value={input.rainfallPeriod}
                    onChange={(e) => updateField('rainfallPeriod', e.target.value as CalculatorInput['rainfallPeriod'])}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                  >
                    <option value="annual">Annual Rainfall</option>
                    <option value="event">Individual Rainfall Event</option>
                  </select>
                </div>
              </div>

              {result.isValid && input.rainfallUnit === 'centimetres' && (
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Converted depth: {formatNumber(result.rainfallInput, 2)} cm ={' '}
                  <span className="font-semibold text-[#0284C7] dark:text-sky-400">
                    {formatNumber(result.rainfallMm, 1)} mm
                  </span>
                </p>
              )}
            </div>

            {/* Section C: Roof Surface */}
            <div className="space-y-3 border-t border-[#DCE6DF] pt-5 dark:border-[#1E2F26]">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  C. Roof Surface & Runoff Coefficient
                </h3>
                <InfoTooltip
                  label="About runoff coefficients"
                  text="The runoff coefficient (C) represents the fraction of rainfall that reaches the gutter after evaporation, splashing, and surface absorption. Default values are illustrative and should be validated with local engineering codes."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className={input.surfaceType === 'custom' ? 'sm:col-span-2' : 'sm:col-span-2'}>
                  <label htmlFor="roof-surface" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Roof Surface Type
                  </label>
                  <select
                    id="roof-surface"
                    value={input.surfaceType}
                    onChange={(e) => updateField('surfaceType', e.target.value as RoofSurfaceType)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                  >
                    <option value="metal_gi">
                      Metal / GI Sheet (Illustrative C = {coefficients.metal_gi.toFixed(2)})
                    </option>
                    <option value="concrete_rcc">
                      Concrete (RCC) (Illustrative C = {coefficients.concrete_rcc.toFixed(2)})
                    </option>
                    <option value="clay_tile">
                      Clay Tile (Illustrative C = {coefficients.clay_tile.toFixed(2)})
                    </option>
                    <option value="custom">Other / Custom Surface</option>
                  </select>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {ROOF_SURFACE_META[input.surfaceType].description} Default values are illustrative and should be
                    validated against local engineering guidelines.
                  </p>
                </div>

                {input.surfaceType === 'custom' && (
                  <>
                    <div>
                      <label
                        htmlFor="custom-surface-name"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Custom Surface Label
                      </label>
                      <input
                        id="custom-surface-name"
                        type="text"
                        value={input.customSurfaceName}
                        onChange={(e) => updateField('customSurfaceName', e.target.value)}
                        placeholder="e.g., Asbestos / Green Roof / Slate"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="custom-coefficient"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Custom Runoff Coefficient (0.01 – 1.00)
                      </label>
                      <input
                        id="custom-coefficient"
                        type="number"
                        step="0.01"
                        min="0.01"
                        max="1"
                        value={input.customCoefficient}
                        onChange={(e) => updateField('customCoefficient', e.target.value)}
                        aria-invalid={Boolean(result.errors.customCoefficient)}
                        className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 ${
                          result.errors.customCoefficient
                            ? 'border-red-500 bg-red-50/40 text-red-900 focus:ring-red-500/20 dark:bg-red-950/20 dark:text-red-200'
                            : 'border-slate-300 bg-white text-slate-900 focus:border-[#15803D] focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white'
                        }`}
                      />
                      {result.errors.customCoefficient && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {result.errors.customCoefficient}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 border-t border-[#DCE6DF] pt-5 dark:border-[#1E2F26]">
              <button
                type="submit"
                disabled={serverVerifying}
                className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] disabled:opacity-60"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>{serverVerifying ? 'Calculating…' : 'Calculate'}</span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={!result.isValid}
                className="inline-flex items-center gap-2 rounded-lg border border-[#15803D] bg-[#F2FBF5] px-4 py-2.5 text-sm font-medium text-[#14532D] transition-colors hover:bg-[#E1F5E8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-700 dark:bg-[#14291E] dark:text-emerald-300 dark:hover:bg-[#1B3527]"
              >
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>Save Result</span>
              </button>

              <button
                type="button"
                onClick={onDownloadReport}
                disabled={!result.isValid}
                className="inline-flex items-center gap-2 rounded-lg border border-[#0284C7] bg-[#F0F9FF] px-4 py-2.5 text-sm font-medium text-[#0369A1] transition-colors hover:bg-[#E0F2FE] disabled:cursor-not-allowed disabled:opacity-50 dark:border-sky-700 dark:bg-[#102536] dark:text-sky-300 dark:hover:bg-[#153147]"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Download Report</span>
              </button>

              <button
                type="button"
                onClick={handleCompareClick}
                disabled={!result.isValid}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#263B30] dark:bg-[#16241D] dark:text-slate-200 dark:hover:bg-[#1C2E25]"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Compare Roof Surfaces</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusMessage(null);
                  onReset();
                }}
                className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#16241D] dark:hover:text-white"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            {statusMessage && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-[#14532D] dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        </form>

        {/* Right Column: Prominent Water-Drop Visual & Live Output */}
        <div className="flex flex-col justify-between rounded-xl border border-[#DCE6DF] bg-white p-6 xl:col-span-5 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[#DCE6DF] pb-4 dark:border-[#1E2F26]">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Estimated Rainwater Collection
                </h3>
                <p className="text-xs font-medium text-[#0284C7] dark:text-sky-400">
                  {input.rainfallPeriod === 'annual'
                    ? 'Annual Rainfall Collection Estimate'
                    : 'Individual Rainfall Event Estimate'}
                </p>
              </div>
            </div>

            {/* Water-Drop SVG Visual + Volume Readout */}
            <div className="my-6 flex flex-col items-center justify-center rounded-xl bg-[#F4FBF7] px-4 py-7 dark:bg-[#0D1612]">
              <div className="relative flex h-44 w-36 items-center justify-center">
                <svg
                  viewBox="0 0 120 150"
                  className="h-full w-full drop-shadow-xs"
                  role="img"
                  aria-label="Water drop volume indicator"
                >
                  <defs>
                    <clipPath id="rain-drop-clip">
                      <path d="M60 8 C60 8 14 66 14 98 C14 124 34.6 142 60 142 C85.4 142 106 124 106 98 C106 66 60 8 60 8 Z" />
                    </clipPath>
                    <linearGradient id="water-fill-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0EA5E9" />
                      <stop offset="100%" stopColor="#0369A1" />
                    </linearGradient>
                  </defs>

                  <path
                    d="M60 8 C60 8 14 66 14 98 C14 124 34.6 142 60 142 C85.4 142 106 124 106 98 C106 66 60 8 60 8 Z"
                    fill="#E0F2FE"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    className="dark:fill-[#102638] dark:stroke-sky-500"
                  />

                  <g clipPath="url(#rain-drop-clip)">
                    <rect
                      x="0"
                      y={142 - (134 * dropFillPercent) / 100}
                      width="120"
                      height={(134 * dropFillPercent) / 100 + 8}
                      fill="url(#water-fill-grad)"
                      style={{ transition: 'y 250ms ease, height 250ms ease' }}
                    />
                  </g>
                </svg>
              </div>

              {result.isValid ? (
                <div className="mt-4 text-center">
                  <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-slate-900 sm:text-4xl dark:text-white">
                    {formatNumber(result.volumeLitres, 0)}{' '}
                    <span className="text-lg font-semibold text-[#0284C7] dark:text-sky-400">LITRES</span>
                  </p>
                  <div className="mt-2 flex items-center justify-center gap-3 font-mono text-sm font-medium tabular-nums text-slate-600 dark:text-slate-300">
                    <span>{formatNumber(result.volumeKilolitres, 2)} KL</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatNumber(result.volumeCubicMetres, 2)} m³</span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 text-center">
                  <p className="text-sm font-medium text-red-600 dark:text-red-400">
                    Fix the highlighted input errors to calculate harvestable water.
                  </p>
                </div>
              )}
            </div>

            {/* Detailed Output Breakdown */}
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[#1E2F26]">
                <dt className="text-slate-500 dark:text-slate-400">Roof Area (A)</dt>
                <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {result.isValid ? `${formatNumber(result.roofAreaSqM, 2)} m²` : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[#1E2F26]">
                <dt className="text-slate-500 dark:text-slate-400">Selected Roof Surface</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{result.surfaceLabel}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[#1E2F26]">
                <dt className="text-slate-500 dark:text-slate-400">Applied Runoff Coefficient (C)</dt>
                <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {result.isValid ? result.runoffCoefficient.toFixed(2) : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[#1E2F26]">
                <dt className="text-slate-500 dark:text-slate-400">Rainfall Depth (R)</dt>
                <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {result.isValid ? `${formatNumber(result.rainfallMm, 1)} mm` : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-1">
                <dt className="text-slate-500 dark:text-slate-400">Formula Evaluation</dt>
                <dd className="font-mono text-xs text-slate-700 dark:text-slate-300">
                  {result.isValid
                    ? `${formatNumber(result.roofAreaSqM, 2)} × ${formatNumber(result.rainfallMm, 1)} × ${result.runoffCoefficient.toFixed(2)}`
                    : 'V = A × R × C'}
                </dd>
              </div>
            </dl>
          </div>

          {result.isValid && (
            <div className="mt-6 border-t border-[#DCE6DF] pt-4 dark:border-[#1E2F26]">
              <button
                type="button"
                onClick={() => onSendToTankSizer(result.volumeLitres)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6DF] bg-[#F6FAF7] px-4 py-2.5 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#E7F2EB] dark:border-[#24382D] dark:bg-[#16241D] dark:text-emerald-300 dark:hover:bg-[#1D3127]"
              >
                <Cylinder className="h-4 w-4" aria-hidden="true" />
                <span>Size Storage Tank for {formatNumber(result.volumeLitres, 0)} Litres</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Roof Surface Comparison Section */}
      {showComparison && result.isValid && surfaceComparisons.length > 0 && (
        <RoofSurfaceComparison
          roofAreaSqM={result.roofAreaSqM}
          rainfallMm={result.rainfallMm}
          coefficients={coefficients}
          customSurfaceName={input.customSurfaceName}
          customCoefficient={Number.isFinite(customCoeffNum) ? customCoeffNum : coefficients.custom}
          isCustomActive={input.surfaceType === 'custom'}
        />
      )}
    </div>
  );
}
