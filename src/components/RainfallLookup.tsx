import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CloudRain,
  Database,
  Loader2,
  MapPin,
  Search,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { HistoricalRainfallResponse, RainfallPeriod } from '../types/rainwater';
import { formatNumber } from '../utils/calculations';

interface RainfallLookupProps {
  latestData: HistoricalRainfallResponse | null;
  onDataFetched: (data: HistoricalRainfallResponse) => void;
  onApplyToCalculator: (rainfallMm: number, period: RainfallPeriod, cityLabel: string) => void;
  onGoToManualCalculator: () => void;
}

const FEATURED_CITIES = ['Hyderabad', 'Mumbai', 'Delhi', 'Chennai', 'Bengaluru', 'Kolkata'];
const AVAILABLE_YEARS = [2025, 2024, 2023, 2022];

export function RainfallLookup({
  latestData,
  onDataFetched,
  onApplyToCalculator,
  onGoToManualCalculator,
}: RainfallLookupProps) {
  const [cityQuery, setCityQuery] = useState(latestData?.city ?? 'Hyderabad');
  const [selectedYear, setSelectedYear] = useState<number>(latestData?.year ?? 2025);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRainfall = async (cityToFetch: string, yearToFetch: number) => {
    const trimmed = cityToFetch.trim();
    if (trimmed.length < 2) {
      setError('Please enter at least 2 characters for the city name.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        city: trimmed,
        year: String(yearToFetch),
      });
      const response = await fetch(`/api/rainfall/historical?${params.toString()}`);
      const payload = (await response.json()) as HistoricalRainfallResponse & { error?: string };

      if (!response.ok) {
        setError(payload.error || 'Failed to retrieve historical rainfall data.');
        return;
      }

      onDataFetched(payload);
    } catch {
      setError(
        'Could not connect to the rainfall lookup service. Verify internet connectivity or enter rainfall manually in the calculator.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRainfall(cityQuery, selectedYear);
  };

  return (
    <div className="space-y-6">
      {/* Search & Controls */}
      <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
        <div className="border-b border-[#DCE6DF] pb-4 dark:border-[#1E2F26]">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Automatic Historical Rainfall Lookup
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Query real historical annual and monthly precipitation totals for Indian and global cities via the
            Open-Meteo Historical Weather Archive API. Historical annual totals are distinct from daily weather
            forecasts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="city-search" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              City Name
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="city-search"
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="Enter city (e.g., Hyderabad, Mumbai, Chennai)"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
              />
            </div>
          </div>

          <div className="w-full sm:w-40">
            <label htmlFor="rainfall-year" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Historical Year
            </label>
            <select
              id="rainfall-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#15803D] focus:outline-none dark:border-[#263B30] dark:bg-[#0D1612] dark:text-white"
            >
              {AVAILABLE_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr} (Full Year)
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-[42px] items-center justify-center gap-2 rounded-lg bg-[#15803D] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14532D] disabled:opacity-60 whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Fetching…</span>
              </>
            ) : (
              <>
                <CloudRain className="h-4 w-4" aria-hidden="true" />
                <span>Fetch Rainfall</span>
              </>
            )}
          </button>
        </form>

        {/* Quick City Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick cities:</span>
          {FEATURED_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setCityQuery(city);
                fetchRainfall(city, selectedYear);
              }}
              disabled={loading}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                latestData?.city.toLowerCase() === city.toLowerCase()
                  ? 'border-[#15803D] bg-[#EDF5EF] text-[#14532D] dark:border-emerald-600 dark:bg-[#16291F] dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#24382D] dark:bg-[#16241D] dark:text-slate-300 dark:hover:bg-[#1D2F25]'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Error Display */}
        {error && (
          <div
            role="alert"
            className="mt-5 flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center dark:border-red-900/60 dark:bg-red-950/30"
          >
            <div className="flex items-start gap-2.5 text-sm text-red-800 dark:text-red-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={onGoToManualCalculator}
              className="shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
            >
              Enter Rainfall Manually
            </button>
          </div>
        )}
      </section>

      {/* Loading Skeleton */}
      {loading && (
        <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="space-y-4 animate-pulse">
            <div className="h-5 w-56 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="h-24 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-24 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-24 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="h-60 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </section>
      )}

      {/* Results View */}
      {!loading && latestData && (
        <section className="space-y-6 rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE6DF] pb-4 lg:flex-row lg:items-center dark:border-[#1E2F26]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <MapPin className="h-4 w-4 text-[#15803D] dark:text-emerald-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {latestData.city}
                  {latestData.admin1 ? `, ${latestData.admin1}` : ''}
                  {latestData.country ? `, ${latestData.country}` : ''}
                </h3>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono">
                  {latestData.latitude}° N, {latestData.longitude}° E
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Reporting Period: {latestData.reportingPeriod}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  {latestData.dataSource}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onApplyToCalculator(
                    latestData.annualTotalMm,
                    'annual',
                    `${latestData.city} (${latestData.year} Annual)`
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#14532D]"
              >
                <span>Use Annual Total ({formatNumber(latestData.annualTotalMm, 1)} mm)</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onApplyToCalculator(
                    latestData.peakDailyMm,
                    'event',
                    `${latestData.city} (Peak Event ${latestData.peakDailyDate})`
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#0284C7] bg-[#F0F9FF] px-4 py-2.5 text-xs font-semibold text-[#0369A1] transition-colors hover:bg-[#E0F2FE] dark:border-sky-700 dark:bg-[#102536] dark:text-sky-300 dark:hover:bg-[#16334A]"
              >
                <span>Use Peak Day ({formatNumber(latestData.peakDailyMm, 1)} mm)</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Key Historical Rainfall Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[#DCE6DF] bg-[#F6FAF7] p-4 dark:border-[#22352B] dark:bg-[#15221B]">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Historical Annual Rainfall ({latestData.year})
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#14532D] dark:text-emerald-400">
                {formatNumber(latestData.annualTotalMm, 1)} <span className="text-sm font-normal">mm</span>
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {formatNumber(latestData.annualTotalMm / 10, 1)} cm total over {latestData.validDaysCount} recorded days
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE6DF] bg-[#F4F9FD] p-4 dark:border-[#22352B] dark:bg-[#11202B]">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Peak Single-Day Rainfall Event
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0284C7] dark:text-sky-400">
                {formatNumber(latestData.peakDailyMm, 1)} <span className="text-sm font-normal">mm</span>
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                Recorded on {latestData.peakDailyDate}
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE6DF] bg-[#FAFDFB] p-4 dark:border-[#22352B] dark:bg-[#15221B]">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Rainy Days (≥ 2.5 mm/day)
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {latestData.totalRainyDays} <span className="text-sm font-normal text-slate-500">days</span>
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                IMD standard rainy-day threshold
              </p>
            </div>
          </div>

          {/* Monthly Chart */}
          <div>
            <h4 className="mb-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
              Monthly Historical Precipitation ({latestData.year})
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={latestData.monthlyBreakdown} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(value, _name, item) => [
                      `${formatNumber(Number(value), 1)} mm (${item.payload.rainyDays} rainy days)`,
                      'Precipitation',
                    ]}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                  <Bar dataKey="rainfallMm" name="Rainfall (mm)" fill="#0284C7" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}

      {!loading && !latestData && !error && (
        <section className="rounded-xl border border-dashed border-[#C7D8CD] bg-white p-8 text-center dark:border-[#24382D] dark:bg-[#111C17]">
          <CloudRain className="mx-auto h-10 w-10 text-[#0284C7]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            Search for a City to Load Historical Rainfall
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Select one of the Indian cities above or search any location to retrieve verified annual and monthly
            precipitation totals for your rooftop rainwater calculation.
          </p>
        </section>
      )}
    </div>
  );
}
