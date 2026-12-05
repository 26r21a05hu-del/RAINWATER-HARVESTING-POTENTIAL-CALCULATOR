import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Calculator, CloudRain, Droplets, Layers, PiggyBank, Ruler } from 'lucide-react';
import {
  CalculationResult,
  HistoricalRainfallResponse,
  NavSection,
  RunoffCoefficientMap,
  SavedCalculationRecord,
  TankSizingResult,
} from '../types/rainwater';
import { compareRoofSurfaces, formatNumber, roundTo } from '../utils/calculations';

interface DashboardProps {
  activeCalculation: CalculationResult;
  hasCustomUserCalculation: boolean;
  savedHistory: SavedCalculationRecord[];
  coefficients: RunoffCoefficientMap;
  tankResult: TankSizingResult;
  fetchedRainfall: HistoricalRainfallResponse | null;
  onNavigate: (section: NavSection) => void;
}

// Illustrative Indian monsoon reference distribution used strictly as a labelled sample when no real city data is loaded yet
const SAMPLE_MONTHLY_RAINFALL = [
  { month: 'Jan', rainfallMm: 10 },
  { month: 'Feb', rainfallMm: 12 },
  { month: 'Mar', rainfallMm: 18 },
  { month: 'Apr', rainfallMm: 26 },
  { month: 'May', rainfallMm: 42 },
  { month: 'Jun', rainfallMm: 112 },
  { month: 'Jul', rainfallMm: 185 },
  { month: 'Aug', rainfallMm: 168 },
  { month: 'Sep', rainfallMm: 132 },
  { month: 'Oct', rainfallMm: 65 },
  { month: 'Nov', rainfallMm: 22 },
  { month: 'Dec', rainfallMm: 8 },
];

export function Dashboard({
  activeCalculation,
  hasCustomUserCalculation,
  savedHistory,
  coefficients,
  tankResult,
  fetchedRainfall,
  onNavigate,
}: DashboardProps) {
  const effectiveAreaSqM = activeCalculation.isValid ? activeCalculation.roofAreaSqM : 100;
  const effectiveRainfallMm = activeCalculation.isValid ? activeCalculation.rainfallMm : 800;
  const effectiveCoefficient = activeCalculation.isValid ? activeCalculation.runoffCoefficient : coefficients.metal_gi;
  const effectiveCollectionLitres = activeCalculation.isValid ? activeCalculation.volumeLitres : 72000;

  const isAnnualInput = !activeCalculation.isValid || activeCalculation.rainfallPeriod === 'annual';
  const annualPotentialLitres = isAnnualInput
    ? effectiveCollectionLitres
    : fetchedRainfall
      ? roundTo(effectiveAreaSqM * fetchedRainfall.annualTotalMm * effectiveCoefficient, 0)
      : null;

  const totalSavedRoofArea =
    savedHistory.length > 0
      ? roundTo(
          savedHistory.reduce((acc, item) => acc + item.roofAreaSqM, 0),
          1
        )
      : effectiveAreaSqM;

  const suggestedTankLitres = tankResult.isValid ? tankResult.suggestedCapacityLitres : 10000;
  const dailyDemand = tankResult.isValid ? tankResult.dailyWaterDemandLitres : 200;
  const estimatedDaysSupply = roundTo(effectiveCollectionLitres / Math.max(dailyDemand, 1), 0);

  // Visualization 2: Roof surface comparison
  const surfaceComparisonData = compareRoofSurfaces(
    effectiveAreaSqM,
    effectiveRainfallMm,
    coefficients
  ).map((item) => ({
    name: item.shortLabel,
    litres: Math.round(item.volumeLitres),
    coefficient: item.coefficient,
  }));

  // Visualization 3 & 4: Monthly rainfall and estimated water collection
  const monthlyRainfallSource = fetchedRainfall
    ? fetchedRainfall.monthlyBreakdown.map((m) => ({
        month: m.month,
        rainfallMm: m.rainfallMm,
      }))
    : SAMPLE_MONTHLY_RAINFALL;

  const monthlyCollectionData = monthlyRainfallSource.map((m) => ({
    month: m.month,
    rainfallMm: m.rainfallMm,
    collectionLitres: Math.round(effectiveAreaSqM * m.rainfallMm * effectiveCoefficient),
  }));

  // Visualization 1: Rainwater collection overview across saved calculations (or sample benchmarks)
  const collectionOverviewData =
    savedHistory.length > 0
      ? savedHistory
          .slice(0, 6)
          .reverse()
          .map((item) => ({
            name: item.projectName.length > 14 ? `${item.projectName.slice(0, 14)}…` : item.projectName,
            litres: Math.round(item.volumeLitres),
            area: item.roofAreaSqM,
          }))
      : [
          { name: 'Metal / GI (Sample)', litres: Math.round(100 * 800 * coefficients.metal_gi) },
          { name: 'Concrete RCC (Sample)', litres: Math.round(100 * 800 * coefficients.concrete_rcc) },
          { name: 'Clay Tile (Sample)', litres: Math.round(100 * 800 * coefficients.clay_tile) },
        ];

  // Visualization 5: Utilization breakdown (Storage vs Overflow / Planned Household Uses)
  const storedShare = Math.min(effectiveCollectionLitres, suggestedTankLitres);
  const excessOrRechargeShare = Math.max(0, effectiveCollectionLitres - storedShare);
  const utilizationData =
    excessOrRechargeShare > 0
      ? [
          { name: 'Direct Tank Storage', value: Math.round(storedShare), color: '#15803D' },
          { name: 'Groundwater Recharge / Overflow', value: Math.round(excessOrRechargeShare), color: '#0284C7' },
        ]
      : [
          { name: 'Domestic Non-Potable (60%)', value: Math.round(effectiveCollectionLitres * 0.6), color: '#15803D' },
          { name: 'Landscape & Cleaning (25%)', value: Math.round(effectiveCollectionLitres * 0.25), color: '#0284C7' },
          { name: 'Reserve Buffer (15%)', value: Math.round(effectiveCollectionLitres * 0.15), color: '#0D9488' },
        ];

  return (
    <div className="space-y-6">
      {/* Hero Overview Banner with Prominent Primary CTA */}
      <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 sm:p-8 dark:border-[#1E2F26] dark:bg-[#111C17]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>
                {savedHistory.length > 0
                  ? `Showing ${savedHistory.length} saved calculation${savedHistory.length > 1 ? 's' : ''}`
                  : hasCustomUserCalculation
                    ? 'Showing active calculator session'
                    : 'Sample Reference Scenario (100 m² · 800 mm · Metal/GI Sheet)'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {fetchedRainfall
                  ? `Rainfall data: ${fetchedRainfall.city} (${fetchedRainfall.year})`
                  : 'Illustrative monthly rainfall pattern'}
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white [text-wrap:balance]">
              Rooftop Rainwater Harvesting Potential Overview
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Estimate harvestable rooftop water volume using roof geometry, surface-specific runoff coefficients,
              historical rainfall records, storage tank sizing, and preliminary project cost planning.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#15803D] px-6 py-3.5 text-sm font-semibold tracking-wide text-white shadow-xs transition-colors hover:bg-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] whitespace-nowrap"
            >
              <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>CALCULATE YOUR RAINWATER POTENTIAL</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rainfall')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE6DF] bg-[#F6FAF7] px-4 py-2.5 text-xs font-medium text-[#14532D] transition-colors hover:bg-[#E7F2EB] focus-visible:outline-2 focus-visible:outline-[#15803D] dark:border-[#24382D] dark:bg-[#16241D] dark:text-emerald-300 dark:hover:bg-[#1C2F25]"
            >
              <CloudRain className="h-4 w-4" aria-hidden="true" />
              <span>Lookup Historical City Rainfall</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 5 Summary Metric Cards */}
      <section aria-label="Key rainwater metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-[#DCE6DF] bg-white p-5 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{savedHistory.length > 0 ? 'Saved Roof Area Total' : 'Total Roof Area'}</span>
            <Ruler className="h-4 w-4 text-[#15803D] dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatNumber(totalSavedRoofArea, 1)} <span className="text-sm font-normal text-slate-500">m²</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Active roof: {formatNumber(effectiveAreaSqM, 1)} m²
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-5 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Estimated Collection</span>
            <Droplets className="h-4 w-4 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatNumber(effectiveCollectionLitres, 0)}{' '}
            <span className="text-sm font-normal text-slate-500">L</span>
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#0284C7] dark:text-sky-400">
            {formatNumber(effectiveCollectionLitres / 1000, 2)} KL · C = {effectiveCoefficient.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-5 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Annual Potential</span>
            <CloudRain className="h-4 w-4 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {annualPotentialLitres !== null ? (
              <>
                {formatNumber(annualPotentialLitres / 1000, 1)}{' '}
                <span className="text-sm font-normal text-slate-500">KL/yr</span>
              </>
            ) : (
              <span className="text-base font-medium text-slate-500 dark:text-slate-400">Event Mode</span>
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {annualPotentialLitres !== null
              ? `${formatNumber(annualPotentialLitres, 0)} litres/year`
              : 'Switch period to Annual for yearly yield'}
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-5 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Recommended Storage</span>
            <Layers className="h-4 w-4 text-[#15803D] dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatNumber(suggestedTankLitres, 0)} <span className="text-sm font-normal text-slate-500">L</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {formatNumber(suggestedTankLitres / 1000, 1)} KL planned tank capacity
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-5 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Potential Water Savings</span>
            <PiggyBank className="h-4 w-4 text-[#15803D] dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatNumber(estimatedDaysSupply, 0)}{' '}
            <span className="text-sm font-normal text-slate-500">days</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            At {formatNumber(dailyDemand, 0)} L/day household demand
          </p>
        </div>
      </section>

      {/* Row 1 of Visualizations: Collection Overview + Surface Comparison */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Rainwater Collection Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {savedHistory.length > 0
                  ? 'Recent saved calculation volumes (Litres)'
                  : 'Sample benchmark for 100 m² roof at 800 mm rainfall (Litres)'}
              </p>
            </div>
            {savedHistory.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-[#15803D] hover:underline dark:text-emerald-400"
              >
                View all
              </button>
            )}
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={collectionOverviewData} margin={{ top: 10, right: 12, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value) => [`${formatNumber(Number(value), 0)} L`, 'Collection']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="litres" name="Harvestable Litres" fill="#15803D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Roof Surface Yield Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatNumber(effectiveAreaSqM, 1)} m² roof at {formatNumber(effectiveRainfallMm, 0)} mm rainfall
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="text-xs font-medium text-[#0284C7] hover:underline dark:text-sky-400"
            >
              Adjust inputs
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={surfaceComparisonData} margin={{ top: 10, right: 12, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value) => [`${formatNumber(Number(value), 0)} L`, 'Estimated Yield']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="litres" name="Volume (Litres)" radius={[6, 6, 0, 0]}>
                  {surfaceComparisonData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={index === 0 ? '#15803D' : index === 1 ? '#0284C7' : '#0D9488'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 2 of Visualizations: Monthly Rainfall + Monthly Collection + Utilization Breakdown */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Monthly Rainfall Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {fetchedRainfall
                ? `Real historical data · ${fetchedRainfall.city} (${fetchedRainfall.year})`
                : 'Illustrative sample distribution (mm/month)'}
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyCollectionData} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value) => [`${formatNumber(Number(value), 1)} mm`, 'Rainfall']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <Bar dataKey="rainfallMm" name="Rainfall (mm)" fill="#0284C7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Estimated Monthly Collection
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Projected capture for {formatNumber(effectiveAreaSqM, 0)} m² roof (C = {effectiveCoefficient.toFixed(2)})
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyCollectionData} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value) => [`${formatNumber(Number(value), 0)} L`, 'Harvestable']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <Bar dataKey="collectionLitres" name="Collection (L)" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Rainwater Utilization Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {excessOrRechargeShare > 0
                ? 'Storage capacity vs groundwater recharge allocation'
                : 'Illustrative non-potable utilization allocation'}
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={utilizationData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={44}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {utilizationData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${formatNumber(Number(value), 0)} L`, 'Volume']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
