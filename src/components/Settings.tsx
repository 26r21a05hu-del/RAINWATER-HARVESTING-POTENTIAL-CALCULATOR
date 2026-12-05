import { useState } from 'react';
import { CheckCircle2, Download, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import {
  AppSettings,
  CurrencyCode,
  DEFAULT_RUNOFF_COEFFICIENTS,
  SavedCalculationRecord,
  ThemePreference,
  UnitPreference,
} from '../types/rainwater';
import { exportAppBackupJson, exportHistoryToCsv } from '../utils/reportGenerator';
import { ConfirmDialog } from './ConfirmDialog';

interface SettingsProps {
  settings: AppSettings;
  historyCount: number;
  records: SavedCalculationRecord[];
  onUpdateSettings: (next: AppSettings) => void;
  onClearHistory: () => void;
}

export function Settings({
  settings,
  historyCount,
  records,
  onUpdateSettings,
  onClearHistory,
}: SettingsProps) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const updateTheme = (theme: ThemePreference) => {
    onUpdateSettings({ ...settings, theme });
  };

  const updateUnitPref = (unitPreference: UnitPreference) => {
    onUpdateSettings({ ...settings, unitPreference });
    setFeedback(`Default unit preference updated to ${unitPreference}.`);
  };

  const updateCurrency = (currency: CurrencyCode) => {
    onUpdateSettings({ ...settings, currency });
    setFeedback(`Default currency updated to ${currency}.`);
  };

  const updateCoefficient = (key: keyof AppSettings['runoffCoefficients'], raw: string) => {
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    const clamped = Math.max(0.01, Math.min(1, val));
    onUpdateSettings({
      ...settings,
      runoffCoefficients: {
        ...settings.runoffCoefficients,
        [key]: clamped,
      },
    });
  };

  const handleRestoreDefaults = () => {
    onUpdateSettings({
      ...settings,
      runoffCoefficients: { ...DEFAULT_RUNOFF_COEFFICIENTS },
    });
    setFeedback('Restored illustrative default runoff coefficients.');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
        <div className="border-b border-[#DCE6DF] pb-4 dark:border-[#1E2F26]">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Application Settings & Preferences
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Configure theme appearance, preferred measurement units, currency, runoff coefficients, and local data
            management.
          </p>
        </div>

        {feedback && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-[#14532D] dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Appearance & Units */}
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">Theme Mode</h3>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateTheme('light')}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                    settings.theme === 'light'
                      ? 'border-[#15803D] bg-[#EDF5EF] text-[#14532D]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#24382D] dark:bg-[#16241D] dark:text-slate-300'
                  }`}
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span>Light Theme</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateTheme('dark')}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                    settings.theme === 'dark'
                      ? 'border-emerald-500 bg-[#14291E] text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#24382D] dark:bg-[#16241D] dark:text-slate-300'
                  }`}
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  <span>Dark Theme</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Preferred Calculator Units
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateUnitPref('metric')}
                  className={`rounded-lg border px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                    settings.unitPreference === 'metric'
                      ? 'border-[#15803D] bg-[#EDF5EF] text-[#14532D] dark:border-emerald-500 dark:bg-[#14291E] dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#24382D] dark:bg-[#16241D] dark:text-slate-300'
                  }`}
                >
                  <p className="font-semibold">Metric</p>
                  <p className="mt-0.5 opacity-80">Metres (m) & Millimetres (mm)</p>
                </button>
                <button
                  type="button"
                  onClick={() => updateUnitPref('imperial')}
                  className={`rounded-lg border px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                    settings.unitPreference === 'imperial'
                      ? 'border-[#15803D] bg-[#EDF5EF] text-[#14532D] dark:border-emerald-500 dark:bg-[#14291E] dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#24382D] dark:bg-[#16241D] dark:text-slate-300'
                  }`}
                >
                  <p className="font-semibold">Feet & Centimetres</p>
                  <p className="mt-0.5 opacity-80">Feet (ft) & Centimetres (cm)</p>
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Cost Estimator Currency
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {(['INR', 'USD'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => updateCurrency(code)}
                    className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                      settings.currency === code
                        ? 'border-[#15803D] bg-[#EDF5EF] text-[#14532D] dark:border-emerald-500 dark:bg-[#14291E] dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#24382D] dark:bg-[#16241D] dark:text-slate-300'
                    }`}
                  >
                    {code === 'INR' ? 'Indian Rupee (INR ₹)' : 'US Dollar (USD $)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Configurable Runoff Coefficients */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Default Runoff Coefficients (0.01 – 1.00)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Illustrative planning defaults applied across the calculator and comparisons.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#24382D] dark:text-slate-300 dark:hover:bg-[#16241D]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restore Defaults</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  { key: 'metal_gi', label: 'Metal / GI Sheet' },
                  { key: 'concrete_rcc', label: 'Concrete (RCC)' },
                  { key: 'clay_tile', label: 'Clay Tile' },
                  { key: 'custom', label: 'Default Custom Surface' },
                ] as const
              ).map((item) => (
                <div key={item.key}>
                  <label
                    htmlFor={`coeff-${item.key}`}
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {item.label}
                  </label>
                  <input
                    id={`coeff-${item.key}`}
                    type="number"
                    min="0.01"
                    max="1"
                    step="0.01"
                    value={settings.runoffCoefficients[item.key]}
                    onChange={(e) => updateCoefficient(item.key, e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
                  />
                </div>
              ))}
            </div>

            {/* Data Export & Clear */}
            <div className="border-t border-[#DCE6DF] pt-4 dark:border-[#1E2F26]">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Data Export & Storage ({historyCount} saved record{historyCount === 1 ? '' : 's'})
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={records.length === 0}
                  onClick={() => exportHistoryToCsv(records)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#15803D] bg-[#F2FBF5] px-3.5 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#E1F5E8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-700 dark:bg-[#14291E] dark:text-emerald-300"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportAppBackupJson({ settings, records })}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#263B30] dark:bg-[#16241D] dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export JSON Backup</span>
                </button>
                <button
                  type="button"
                  disabled={records.length === 0}
                  onClick={() => setConfirmClearOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear All History</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear All Saved History?"
        description="This action permanently deletes all saved calculation records from your browser's local storage."
        confirmLabel="Clear History"
        destructive
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearHistory();
          setFeedback('Calculation history cleared.');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
