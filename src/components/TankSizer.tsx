import { AlertCircle, ArrowRight, Cylinder, Info } from 'lucide-react';
import { TankSizingInput, TankSizingResult } from '../types/rainwater';
import { calculateTankSizing, formatNumber } from '../utils/calculations';
import { InfoTooltip } from './InfoTooltip';

interface TankSizerProps {
  input: TankSizingInput;
  calculatorVolumeLitres: number;
  onChangeInput: (next: TankSizingInput) => void;
  onSendToCostEstimator: (capacityLitres: number) => void;
}

const STANDARD_TANK_SIZES = [2000, 5000, 10000, 20000, 50000];

export function TankSizer({
  input,
  calculatorVolumeLitres,
  onChangeInput,
  onSendToCostEstimator,
}: TankSizerProps) {
  const result: TankSizingResult = calculateTankSizing(input);

  const updateNumber = (field: keyof TankSizingInput, raw: string) => {
    const parsed = raw === '' ? 0 : Number(raw);
    onChangeInput({
      ...input,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    });
  };

  // Highlight standard tank size closest to (and >=) suggested capacity
  const recommendedStandardTier =
    STANDARD_TANK_SIZES.find((size) => size >= result.suggestedCapacityLitres) ??
    STANDARD_TANK_SIZES[STANDARD_TANK_SIZES.length - 1];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Inputs */}
        <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 xl:col-span-5 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="border-b border-[#DCE6DF] pb-4 dark:border-[#1E2F26]">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Water Tank Sizing Planner
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Determine storage capacity from household demand, reserve days, and your estimated rooftop yield.
            </p>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="tank-collection"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Estimated Rainwater Collection (Litres)
                </label>
                {calculatorVolumeLitres > 0 && calculatorVolumeLitres !== input.estimatedCollectionLitres && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeInput({ ...input, estimatedCollectionLitres: Math.round(calculatorVolumeLitres) })
                    }
                    className="text-xs font-medium text-[#0284C7] hover:underline dark:text-sky-400"
                  >
                    Sync from Calculator ({formatNumber(calculatorVolumeLitres, 0)} L)
                  </button>
                )}
              </div>
              <input
                id="tank-collection"
                type="number"
                min="1"
                step="any"
                value={input.estimatedCollectionLitres || ''}
                onChange={(e) => updateNumber('estimatedCollectionLitres', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="tank-consumption"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Expected Water Consumption per Person / Day (Litres)
                </label>
                <InfoTooltip
                  label="Consumption guidance"
                  text="Non-potable domestic use (flushing, cleaning, gardening) typically ranges from 35–55 L/person/day; full domestic supply is ~135 L/person/day."
                />
              </div>
              <input
                id="tank-consumption"
                type="number"
                min="1"
                step="any"
                value={input.consumptionPerPersonLitres || ''}
                onChange={(e) => updateNumber('consumptionPerPersonLitres', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tank-people"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Number of People
                </label>
                <input
                  id="tank-people"
                  type="number"
                  min="1"
                  step="1"
                  value={input.numberOfPeople || ''}
                  onChange={(e) => updateNumber('numberOfPeople', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="tank-days"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Desired Storage Duration (Days)
                </label>
                <input
                  id="tank-days"
                  type="number"
                  min="1"
                  step="1"
                  value={input.storageDays || ''}
                  onChange={(e) => updateNumber('storageDays', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
            </div>

            {!result.isValid && result.error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{result.error}</span>
              </div>
            )}
          </div>
        </section>

        {/* Right: Results & Tank Size Visuals */}
        <section className="space-y-6 rounded-xl border border-[#DCE6DF] bg-white p-6 xl:col-span-7 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="flex flex-col justify-between gap-3 border-b border-[#DCE6DF] pb-4 sm:flex-row sm:items-center dark:border-[#1E2F26]">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Storage Capacity Recommendation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Capacity = Daily Demand × Desired Storage Duration
              </p>
            </div>
            {result.isValid && (
              <button
                type="button"
                onClick={() => onSendToCostEstimator(result.suggestedCapacityLitres)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap"
              >
                <span>Estimate Cost for {formatNumber(result.suggestedCapacityLitres, 0)} L</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {result.isValid ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-[#DCE6DF] bg-[#F2FBF5] p-4 dark:border-[#22352B] dark:bg-[#14291E]">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Suggested Tank Capacity</p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#14532D] dark:text-emerald-400">
                    {formatNumber(result.suggestedCapacityLitres, 0)} L
                  </p>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {formatNumber(result.suggestedCapacityKl, 2)} KL
                  </p>
                </div>

                <div className="rounded-lg border border-[#DCE6DF] bg-[#FAFDFB] p-4 dark:border-[#22352B] dark:bg-[#15221B]">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Water Demand</p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatNumber(result.dailyWaterDemandLitres, 0)} L/day
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {input.numberOfPeople} people × {input.consumptionPerPersonLitres} L
                  </p>
                </div>

                <div className="rounded-lg border border-[#DCE6DF] bg-[#FAFDFB] p-4 dark:border-[#22352B] dark:bg-[#15221B]">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Effective Supply Covered</p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#0284C7] dark:text-sky-400">
                    {formatNumber(result.effectiveDaysCovered, 1)} days
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Target reserve: {input.storageDays} days
                  </p>
                </div>

                <div className="rounded-lg border border-[#DCE6DF] bg-[#FAFDFB] p-4 dark:border-[#22352B] dark:bg-[#15221B]">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Collection Storable</p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {result.percentOfCollectionStored}%
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {result.overflowOrUnstoredLitres > 0
                      ? `${formatNumber(result.overflowOrUnstoredLitres, 0)} L overflow/recharge`
                      : '100% captured in single cycle'}
                  </p>
                </div>
              </div>

              {/* Visual Representation of Standard Tank Sizes */}
              <div>
                <h4 className="mb-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Standard Tank Size Comparison
                </h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {STANDARD_TANK_SIZES.map((tier, idx) => {
                    const isMatch = tier === recommendedStandardTier;
                    const fillHeight = 28 + idx * 14;
                    const fillRatio = Math.min(100, Math.round((result.suggestedCapacityLitres / tier) * 100));
                    return (
                      <div
                        key={tier}
                        className={`flex flex-col items-center rounded-lg border p-3 text-center transition-colors ${
                          isMatch
                            ? 'border-[#15803D] bg-[#F2FBF5] dark:border-emerald-500 dark:bg-[#14291E]'
                            : 'border-[#DCE6DF] bg-[#FAFDFB] dark:border-[#22352B] dark:bg-[#15221B]'
                        }`}
                      >
                        <div className="flex h-24 items-end justify-center">
                          <div
                            className="relative w-12 overflow-hidden rounded-md border-2 border-[#0284C7] bg-[#E0F2FE] dark:border-sky-500 dark:bg-[#102536]"
                            style={{ height: `${fillHeight}px` }}
                          >
                            <div
                              className="absolute inset-x-0 bottom-0 bg-[#0284C7] transition-all duration-200 dark:bg-sky-500"
                              style={{ height: `${Math.min(100, fillRatio)}%` }}
                            />
                          </div>
                        </div>
                        <p className="mt-2.5 font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                          {formatNumber(tier, 0)} L
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {isMatch ? 'Closest tier' : `${tier / 1000} KL`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-[#22352B] dark:bg-[#0D1612] dark:text-slate-300">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                <p>
                  <strong>Planning Estimate Disclaimer:</strong> The recommended tank capacity above is a preliminary
                  planning estimate based on uniform daily demand. Final engineering design requires analyzing seasonal
                  rainfall distribution, longest consecutive dry-spell days, overflow recharge pits, first-flush
                  losses, and structural site conditions.
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 dark:text-slate-400">
              <Cylinder className="h-10 w-10 text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-sm">Enter valid positive values on the left to compute tank sizing.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
