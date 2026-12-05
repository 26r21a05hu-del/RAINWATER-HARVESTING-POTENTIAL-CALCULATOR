import { useState } from 'react';
import { Award, Layers } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { RunoffCoefficientMap } from '../types/rainwater';
import { compareRoofSurfaces, formatNumber } from '../utils/calculations';

interface RoofSurfaceComparisonProps {
  roofAreaSqM: number;
  rainfallMm: number;
  coefficients: RunoffCoefficientMap;
  customSurfaceName?: string;
  customCoefficient?: number;
  isCustomActive?: boolean;
}

export function RoofSurfaceComparison({
  roofAreaSqM,
  rainfallMm,
  coefficients,
  customSurfaceName,
  customCoefficient,
  isCustomActive = false,
}: RoofSurfaceComparisonProps) {
  const [includeCustom, setIncludeCustom] = useState(isCustomActive);

  const items = compareRoofSurfaces(roofAreaSqM, rainfallMm, coefficients, {
    includeCustom: includeCustom || isCustomActive,
    customName: customSurfaceName,
    customCoefficient,
  });

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 text-sm text-slate-500 dark:border-[#1E2F26] dark:bg-[#111C17] dark:text-slate-400">
        Enter valid roof dimensions and rainfall above to compare harvesting yields across roof surfaces.
      </div>
    );
  }

  const highestItem = items.find((item) => item.isHighest) ?? items[0];

  return (
    <section
      id="surface-comparison-panel"
      aria-label="Roof surface comparison"
      className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE6DF] pb-4 sm:flex-row sm:items-center dark:border-[#1E2F26]">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#15803D] dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Roof Surface Comparison
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Identical roof area (<span className="font-mono">{formatNumber(roofAreaSqM, 2)} m²</span>) and rainfall (
            <span className="font-mono">{formatNumber(rainfallMm, 1)} mm</span>) using V = A × R × C
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={includeCustom || isCustomActive}
            onChange={(e) => setIncludeCustom(e.target.checked)}
            disabled={isCustomActive}
            className="h-4 w-4 rounded border-slate-300 text-[#15803D] focus:ring-[#15803D]"
          />
          <span>Include custom surface (C = {(customCoefficient ?? coefficients.custom).toFixed(2)})</span>
        </label>
      </div>

      {/* Comparison Cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => {
          const reductionPct = (100 - item.percentOfHighest).toFixed(1);
          return (
            <div
              key={item.surfaceType}
              className={`rounded-lg border p-4 transition-colors ${
                item.isHighest
                  ? 'border-[#15803D] bg-[#F2FBF5] dark:border-emerald-600 dark:bg-[#14291E]'
                  : 'border-[#DCE6DF] bg-[#FAFDFB] dark:border-[#22352B] dark:bg-[#15221B]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {item.label}
                </h4>
                {item.isHighest && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-emerald-400">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Highest
                  </span>
                )}
              </div>

              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                Runoff C = {item.coefficient.toFixed(2)}
              </p>

              <p className="mt-3 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatNumber(item.volumeLitres, 0)} <span className="text-xs font-normal text-slate-500">L</span>
              </p>
              <p className="font-mono text-xs tabular-nums text-[#0284C7] dark:text-sky-400">
                {formatNumber(item.volumeKilolitres, 2)} KL
              </p>

              <div className="mt-3 border-t border-slate-200/80 pt-2.5 text-xs dark:border-slate-700/60">
                {item.isHighest ? (
                  <span className="font-medium text-[#15803D] dark:text-emerald-400">
                    100% baseline (Highest yield)
                  </span>
                ) : (
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    -{formatNumber(item.differenceFromHighestLitres, 0)} L (-{reductionPct}% vs {highestItem.shortLabel})
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison Bar Chart */}
      <div className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={items} margin={{ top: 10, right: 16, left: 6, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
            <XAxis dataKey="shortLabel" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip
              formatter={(value) => [`${formatNumber(Number(value), 0)} Litres`, 'Estimated Collection']}
              contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
            />
            <Bar dataKey="volumeLitres" name="Volume (Litres)" radius={[6, 6, 0, 0]}>
              {items.map((entry) => (
                <Cell
                  key={entry.surfaceType}
                  fill={entry.isHighest ? '#15803D' : entry.surfaceType === 'concrete_rcc' ? '#0284C7' : '#0D9488'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
