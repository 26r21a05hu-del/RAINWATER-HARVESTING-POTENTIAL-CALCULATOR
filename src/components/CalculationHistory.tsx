import { useMemo, useState } from 'react';
import { Calculator, Download, FileDown, FolderOpen, History, Search, Trash2 } from 'lucide-react';
import { SavedCalculationRecord } from '../types/rainwater';
import { formatNumber } from '../utils/calculations';
import { exportHistoryToCsv } from '../utils/reportGenerator';
import { ConfirmDialog } from './ConfirmDialog';

interface CalculationHistoryProps {
  records: SavedCalculationRecord[];
  onLoadRecord: (record: SavedCalculationRecord) => void;
  onDownloadRecordPdf: (record: SavedCalculationRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onNavigateCalculator: () => void;
}

export function CalculationHistory({
  records,
  onLoadRecord,
  onDownloadRecordPdf,
  onDeleteRecord,
  onClearAll,
  onNavigateCalculator,
}: CalculationHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'annual' | 'event'>('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (periodFilter !== 'all' && item.rainfallPeriod !== periodFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.projectName.toLowerCase().includes(q) ||
        item.cityLabel.toLowerCase().includes(q) ||
        item.surfaceLabel.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, periodFilter]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE6DF] pb-4 lg:flex-row lg:items-center dark:border-[#1E2F26]">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Saved Calculation History
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Stored locally in your browser. Reopen any saved calculation, export CSV records, or generate a PDF
              report.
            </p>
          </div>

          {records.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => exportHistoryToCsv(filteredRecords)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#15803D] bg-[#F2FBF5] px-3.5 py-2 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#E1F5E8] dark:border-emerald-700 dark:bg-[#14291E] dark:text-emerald-300 dark:hover:bg-[#1B3527]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export CSV ({filteredRecords.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear History</span>
              </button>
            </div>
          )}
        </div>

        {/* Search & Filter Toolbar */}
        {records.length > 0 && (
          <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by project, city, or surface…"
                aria-label="Search calculation history"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#EFF5F1] p-1 dark:bg-[#16241D]">
              {(
                [
                  { id: 'all', label: 'All Periods' },
                  { id: 'annual', label: 'Annual' },
                  { id: 'event', label: 'Rainfall Event' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPeriodFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    periodFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0D1612] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {records.length === 0 ? (
          <div className="py-14 text-center">
            <History className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              No Saved Calculations Yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Run a calculation in the Rainwater Calculator and click “Save Result” to store records here for future
              comparison and PDF/CSV reporting.
            </p>
            <button
              type="button"
              onClick={onNavigateCalculator}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14532D]"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Create First Calculation</span>
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No saved records match “{searchQuery}”.
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE6DF] text-xs font-semibold text-slate-500 dark:border-[#1E2F26] dark:text-slate-400">
                  <th className="py-3 pr-3">Date & Project</th>
                  <th className="py-3 px-3">Dimensions & Area</th>
                  <th className="py-3 px-3">Rainfall</th>
                  <th className="py-3 px-3">Surface & C</th>
                  <th className="py-3 px-3 text-right">Estimated Collection</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E2F26]">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-[#F7FBF8] dark:hover:bg-[#15221B]">
                    <td className="py-3.5 pr-3 align-top">
                      <p className="font-medium text-slate-900 dark:text-white">{record.projectName}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {new Date(record.createdAt).toLocaleString()}
                        {record.cityLabel ? ` · ${record.cityLabel}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 align-top font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      <p>
                        {formatNumber(record.lengthInput, 1)} × {formatNumber(record.widthInput, 1)}{' '}
                        {record.dimensionUnit}
                      </p>
                      <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                        {formatNumber(record.roofAreaSqM, 2)} m²
                      </p>
                    </td>
                    <td className="py-3.5 px-3 align-top text-xs">
                      <p className="font-mono font-medium tabular-nums text-slate-800 dark:text-slate-200">
                        {formatNumber(record.rainfallMm, 1)} mm
                      </p>
                      <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                        {record.rainfallPeriod === 'annual' ? 'Annual Rainfall' : 'Single Event'}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 align-top text-xs">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{record.surfaceLabel}</p>
                      <p className="mt-0.5 font-mono text-slate-500 dark:text-slate-400">
                        C = {record.runoffCoefficient.toFixed(2)}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-right align-top">
                      <p className="font-mono font-bold tabular-nums text-[#14532D] dark:text-emerald-400">
                        {formatNumber(record.volumeLitres, 0)} L
                      </p>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-[#0284C7] dark:text-sky-400">
                        {formatNumber(record.volumeKilolitres, 2)} KL
                      </p>
                    </td>
                    <td className="py-3.5 pl-3 text-right align-top">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadRecord(record)}
                          title="Open in calculator"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#24382D] dark:text-slate-200 dark:hover:bg-[#1C2E25]"
                        >
                          <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadRecordPdf(record)}
                          title="Download PDF report"
                          className="inline-flex items-center gap-1 rounded-md border border-[#0284C7]/40 px-2.5 py-1.5 text-xs font-medium text-[#0369A1] hover:bg-[#F0F9FF] dark:border-sky-700 dark:text-sky-300 dark:hover:bg-[#102536]"
                        >
                          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(record.id)}
                          aria-label={`Delete ${record.projectName}`}
                          title="Delete record"
                          className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear All Calculation History?"
        description="This will permanently remove all saved rainwater calculations from your browser storage. Export a CSV first if you want to keep a copy."
        confirmLabel="Clear All"
        destructive
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearAll();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
