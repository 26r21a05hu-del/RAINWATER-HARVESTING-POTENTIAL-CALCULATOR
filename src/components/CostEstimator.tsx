import { AlertCircle, Info } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CostEstimatorInput, CurrencyCode, TankMaterial } from '../types/rainwater';
import { calculateProjectCost, formatCurrency, formatNumber, TANK_MATERIAL_RATES } from '../utils/calculations';

interface CostEstimatorProps {
  input: CostEstimatorInput;
  currency: CurrencyCode;
  suggestedTankLitres: number;
  onChangeInput: (next: CostEstimatorInput) => void;
}

export function CostEstimator({
  input,
  currency,
  suggestedTankLitres,
  onChangeInput,
}: CostEstimatorProps) {
  const result = calculateProjectCost(input);

  const handleMaterialChange = (material: TankMaterial) => {
    const rate =
      currency === 'INR'
        ? TANK_MATERIAL_RATES[material].defaultRateInrPerLitre
        : TANK_MATERIAL_RATES[material].defaultRateUsdPerLitre;
    onChangeInput({
      ...input,
      tankMaterial: material,
      tankRatePerLitre: rate,
    });
  };

  const updateNumber = (field: keyof CostEstimatorInput, raw: string) => {
    const parsed = raw === '' ? 0 : Number(raw);
    onChangeInput({
      ...input,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    });
  };

  const breakdownData = result.isValid
    ? [
        { name: 'Storage Tank', cost: result.tankCost, color: '#15803D' },
        { name: 'Gutters & Pipes', cost: result.pipeAndGutterCost, color: '#0284C7' },
        { name: 'Filtration Unit', cost: result.filterCost, color: '#0D9488' },
        { name: 'Installation', cost: result.installationCost, color: '#D97706' },
        { name: 'Other Expenses', cost: result.otherExpenses, color: '#64748B' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Configurable Cost Inputs */}
        <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 xl:col-span-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="border-b border-[#DCE6DF] pb-4 dark:border-[#1E2F26]">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Preliminary Project Cost Estimator
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Configure local material, piping, filtration, and installation rates ({currency}) for an approximate
              budget estimate.
            </p>
          </div>

          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="cost-tank-capacity"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Tank Capacity (Litres)
                  </label>
                  {suggestedTankLitres > 0 && suggestedTankLitres !== input.tankCapacityLitres && (
                    <button
                      type="button"
                      onClick={() => onChangeInput({ ...input, tankCapacityLitres: suggestedTankLitres })}
                      className="text-xs font-medium text-[#0284C7] hover:underline dark:text-sky-400"
                    >
                      Sync ({formatNumber(suggestedTankLitres, 0)} L)
                    </button>
                  )}
                </div>
                <input
                  id="cost-tank-capacity"
                  type="number"
                  min="1"
                  step="any"
                  value={input.tankCapacityLitres || ''}
                  onChange={(e) => updateNumber('tankCapacityLitres', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="cost-tank-rate"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Tank Rate ({currency} / Litre)
                </label>
                <input
                  id="cost-tank-rate"
                  type="number"
                  min="0"
                  step="any"
                  value={input.tankRatePerLitre}
                  onChange={(e) => updateNumber('tankRatePerLitre', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cost-tank-material"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Tank Material
              </label>
              <select
                id="cost-tank-material"
                value={input.tankMaterial}
                onChange={(e) => handleMaterialChange(e.target.value as TankMaterial)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
              >
                {(Object.keys(TANK_MATERIAL_RATES) as TankMaterial[]).map((key) => (
                  <option key={key} value={key}>
                    {TANK_MATERIAL_RATES[key].label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {TANK_MATERIAL_RATES[input.tankMaterial].note} Adjust the per-litre rate above to match local quotes.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cost-gutter-len"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Gutter Length (metres)
                </label>
                <input
                  id="cost-gutter-len"
                  type="number"
                  min="0"
                  step="any"
                  value={input.gutterLengthMetres}
                  onChange={(e) => updateNumber('gutterLengthMetres', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="cost-gutter-rate"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Gutter Rate ({currency} / metre)
                </label>
                <input
                  id="cost-gutter-rate"
                  type="number"
                  min="0"
                  step="any"
                  value={input.gutterRatePerMetre}
                  onChange={(e) => updateNumber('gutterRatePerMetre', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cost-pipe-len"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Conveyance Pipe Length (metres)
                </label>
                <input
                  id="cost-pipe-len"
                  type="number"
                  min="0"
                  step="any"
                  value={input.pipeLengthMetres}
                  onChange={(e) => updateNumber('pipeLengthMetres', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="cost-pipe-rate"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Pipe Rate ({currency} / metre)
                </label>
                <input
                  id="cost-pipe-rate"
                  type="number"
                  min="0"
                  step="any"
                  value={input.pipeRatePerMetre}
                  onChange={(e) => updateNumber('pipeRatePerMetre', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="cost-filter"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Filtration System ({currency})
                </label>
                <input
                  id="cost-filter"
                  type="number"
                  min="0"
                  step="any"
                  value={input.filterCost}
                  onChange={(e) => updateNumber('filterCost', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="cost-install"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Installation & Labour ({currency})
                </label>
                <input
                  id="cost-install"
                  type="number"
                  min="0"
                  step="any"
                  value={input.installationCost}
                  onChange={(e) => updateNumber('installationCost', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="cost-other"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Other Optional ({currency})
                </label>
                <input
                  id="cost-other"
                  type="number"
                  min="0"
                  step="any"
                  value={input.otherExpenses}
                  onChange={(e) => updateNumber('otherExpenses', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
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

        {/* Right: Itemized Cost Breakdown */}
        <section className="space-y-6 rounded-xl border border-[#DCE6DF] bg-white p-6 xl:col-span-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="border-b border-[#DCE6DF] pb-4 dark:border-[#1E2F26]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Approximate Preliminary Estimate
            </p>
            <h3 className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#14532D] dark:text-emerald-400">
              {result.isValid ? formatCurrency(result.totalEstimatedCost, currency) : '—'}
            </h3>
            {result.isValid && (
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                Approx. {formatCurrency(result.costPerLitreCapacity, currency)} per litre of storage capacity
              </p>
            )}
          </div>

          {result.isValid && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DCE6DF] text-xs font-semibold text-slate-500 dark:border-[#1E2F26] dark:text-slate-400">
                      <th className="py-2.5 pr-3">Cost Component</th>
                      <th className="py-2.5 px-3">Basis</th>
                      <th className="py-2.5 pl-3 text-right">Approximate Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E2F26]">
                    <tr>
                      <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-200">Storage Tank</td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {formatNumber(input.tankCapacityLitres, 0)} L × {input.tankRatePerLitre}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(result.tankCost, currency)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-200">
                        Gutters & Conveyance Pipes
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {input.gutterLengthMetres} m gutter + {input.pipeLengthMetres} m pipe
                      </td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(result.pipeAndGutterCost, currency)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-200">Filtration Unit</td>
                      <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400">First-flush + filter</td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(result.filterCost, currency)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-200">
                        Installation & Labour
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400">Civil & plumbing work</td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(result.installationCost, currency)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-200">Other Expenses</td>
                      <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400">Fittings / contingency</td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(result.otherExpenses, currency)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={breakdownData} margin={{ top: 8, right: 12, left: 4, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      formatter={(value) => [formatCurrency(Number(value), currency), 'Approximate Cost']}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                    <Bar dataKey="cost" radius={[5, 5, 0, 0]}>
                      {breakdownData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-[#22352B] dark:bg-[#0D1612] dark:text-slate-300">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                <p>
                  <strong>Approximate Budgeting Disclaimer:</strong> All amounts above are approximate planning
                  estimates computed from your configured rates. Obtain itemized local contractor quotations after site
                  inspection before procurement.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
