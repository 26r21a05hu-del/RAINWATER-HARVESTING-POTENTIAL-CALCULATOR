import { useEffect, useMemo, useState } from 'react';
import { AboutProject } from './components/AboutProject';
import { CalculationHistory } from './components/CalculationHistory';
import { CostEstimator } from './components/CostEstimator';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { RainfallLookup } from './components/RainfallLookup';
import { RainwaterCalculator } from './components/RainwaterCalculator';
import { Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { TankSizer } from './components/TankSizer';
import {
  AppSettings,
  CalculatorInput,
  CostEstimatorInput,
  DEFAULT_RUNOFF_COEFFICIENTS,
  HistoricalRainfallResponse,
  NavSection,
  RainfallPeriod,
  SavedCalculationRecord,
  TankSizingInput,
} from './types/rainwater';
import {
  calculateProjectCost,
  calculateRainwaterPotential,
  calculateTankSizing,
  compareRoofSurfaces,
  TANK_MATERIAL_RATES,
} from './utils/calculations';
import { generatePdfReport } from './utils/reportGenerator';

const STORAGE_KEYS = {
  HISTORY: 'rhc_history_v1',
  SETTINGS: 'rhc_settings_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  unitPreference: 'metric',
  currency: 'INR',
  runoffCoefficients: { ...DEFAULT_RUNOFF_COEFFICIENTS },
};

function createDefaultCalculatorInput(settings: AppSettings): CalculatorInput {
  const isImperial = settings.unitPreference === 'imperial';
  return {
    projectName: 'Sample Rooftop Assessment',
    cityLabel: '',
    length: isImperial ? '32.81' : '10',
    width: isImperial ? '32.81' : '10',
    dimensionUnit: isImperial ? 'feet' : 'metres',
    rainfall: isImperial ? '80' : '800',
    rainfallUnit: isImperial ? 'centimetres' : 'millimetres',
    rainfallPeriod: 'annual',
    surfaceType: 'metal_gi',
    customSurfaceName: 'Custom Surface',
    customCoefficient: String(settings.runoffCoefficients.custom),
  };
}

function loadSettingsFromStorage(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      unitPreference: parsed.unitPreference === 'imperial' ? 'imperial' : 'metric',
      currency: parsed.currency === 'USD' ? 'USD' : 'INR',
      runoffCoefficients: {
        ...DEFAULT_RUNOFF_COEFFICIENTS,
        ...(parsed.runoffCoefficients ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadHistoryFromStorage(): SavedCalculationRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedCalculationRecord[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettingsFromStorage());
  const [history, setHistory] = useState<SavedCalculationRecord[]>(() => loadHistoryFromStorage());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [calculatorInput, setCalculatorInput] = useState<CalculatorInput>(() =>
    createDefaultCalculatorInput(loadSettingsFromStorage())
  );
  const [hasCustomUserCalculation, setHasCustomUserCalculation] = useState(false);
  const [fetchedRainfall, setFetchedRainfall] = useState<HistoricalRainfallResponse | null>(null);

  const [tankInput, setTankInput] = useState<TankSizingInput>({
    estimatedCollectionLitres: 72000,
    consumptionPerPersonLitres: 50,
    numberOfPeople: 4,
    storageDays: 30,
  });

  const [costInput, setCostInput] = useState<CostEstimatorInput>({
    tankCapacityLitres: 6000,
    tankMaterial: 'hdpe',
    tankRatePerLitre: TANK_MATERIAL_RATES.hdpe.defaultRateInrPerLitre,
    gutterLengthMetres: 20,
    gutterRatePerMetre: 250,
    pipeLengthMetres: 15,
    pipeRatePerMetre: 180,
    filterCost: 4500,
    installationCost: 8500,
    otherExpenses: 2500,
  });

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [settings]);

  // Persist history
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history]);

  const activeCalculation = useMemo(
    () => calculateRainwaterPotential(calculatorInput, settings.runoffCoefficients),
    [calculatorInput, settings.runoffCoefficients]
  );

  const tankResult = useMemo(() => calculateTankSizing(tankInput), [tankInput]);
  const costResult = useMemo(() => calculateProjectCost(costInput), [costInput]);

  const handleCalculatorChange = (next: CalculatorInput) => {
    setHasCustomUserCalculation(true);
    setCalculatorInput(next);
  };

  const handleResetCalculator = () => {
    setHasCustomUserCalculation(false);
    setCalculatorInput(createDefaultCalculatorInput(settings));
  };

  const handleSaveCalculation = () => {
    if (!activeCalculation.isValid) return;
    const record: SavedCalculationRecord = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()),
      createdAt: new Date().toISOString(),
      projectName: calculatorInput.projectName.trim() || 'Rooftop Assessment',
      cityLabel: calculatorInput.cityLabel.trim(),
      lengthInput: activeCalculation.lengthInput,
      widthInput: activeCalculation.widthInput,
      dimensionUnit: activeCalculation.dimensionUnit,
      lengthMetres: activeCalculation.lengthMetres,
      widthMetres: activeCalculation.widthMetres,
      roofAreaSqM: activeCalculation.roofAreaSqM,
      rainfallInput: activeCalculation.rainfallInput,
      rainfallUnit: activeCalculation.rainfallUnit,
      rainfallMm: activeCalculation.rainfallMm,
      rainfallPeriod: activeCalculation.rainfallPeriod,
      surfaceType: activeCalculation.surfaceType,
      surfaceLabel: activeCalculation.surfaceLabel,
      runoffCoefficient: activeCalculation.runoffCoefficient,
      volumeLitres: activeCalculation.volumeLitres,
      volumeKilolitres: activeCalculation.volumeKilolitres,
      volumeCubicMetres: activeCalculation.volumeCubicMetres,
    };
    setHistory((prev) => [record, ...prev]);
  };

  const handleDownloadActivePdf = () => {
    if (!activeCalculation.isValid) return;
    const customCoeffNum = Number(calculatorInput.customCoefficient);
    const comparison = compareRoofSurfaces(
      activeCalculation.roofAreaSqM,
      activeCalculation.rainfallMm,
      settings.runoffCoefficients,
      {
        includeCustom: calculatorInput.surfaceType === 'custom',
        customName: calculatorInput.customSurfaceName,
        customCoefficient: Number.isFinite(customCoeffNum)
          ? customCoeffNum
          : settings.runoffCoefficients.custom,
      }
    );

    generatePdfReport({
      projectName: calculatorInput.projectName.trim() || 'Rooftop Rainwater Assessment',
      cityLabel: calculatorInput.cityLabel.trim() || undefined,
      calculationDate: new Date().toLocaleString(),
      calculation: activeCalculation,
      surfaceComparison: comparison,
      tankInput,
      tankResult,
      costInput,
      costResult,
      currency: settings.currency,
    });
  };

  const handleDownloadSavedPdf = (record: SavedCalculationRecord) => {
    const calc = {
      isValid: true,
      errors: {},
      lengthInput: record.lengthInput,
      widthInput: record.widthInput,
      dimensionUnit: record.dimensionUnit,
      lengthMetres: record.lengthMetres,
      widthMetres: record.widthMetres,
      roofAreaSqM: record.roofAreaSqM,
      rainfallInput: record.rainfallInput,
      rainfallUnit: record.rainfallUnit,
      rainfallMm: record.rainfallMm,
      rainfallPeriod: record.rainfallPeriod,
      surfaceType: record.surfaceType,
      surfaceLabel: record.surfaceLabel,
      runoffCoefficient: record.runoffCoefficient,
      volumeLitres: record.volumeLitres,
      volumeKilolitres: record.volumeKilolitres,
      volumeCubicMetres: record.volumeCubicMetres,
    };
    const comparison = compareRoofSurfaces(record.roofAreaSqM, record.rainfallMm, settings.runoffCoefficients, {
      includeCustom: record.surfaceType === 'custom',
      customName: record.surfaceLabel,
      customCoefficient: record.runoffCoefficient,
    });

    generatePdfReport({
      projectName: record.projectName,
      cityLabel: record.cityLabel || undefined,
      calculationDate: new Date(record.createdAt).toLocaleString(),
      calculation: calc,
      surfaceComparison: comparison,
    });
  };

  const handleLoadSavedRecord = (record: SavedCalculationRecord) => {
    setHasCustomUserCalculation(true);
    setCalculatorInput({
      projectName: record.projectName,
      cityLabel: record.cityLabel,
      length: String(record.lengthInput),
      width: String(record.widthInput),
      dimensionUnit: record.dimensionUnit,
      rainfall: String(record.rainfallInput),
      rainfallUnit: record.rainfallUnit,
      rainfallPeriod: record.rainfallPeriod,
      surfaceType: record.surfaceType,
      customSurfaceName: record.surfaceType === 'custom' ? record.surfaceLabel : 'Custom Surface',
      customCoefficient:
        record.surfaceType === 'custom'
          ? String(record.runoffCoefficient)
          : String(settings.runoffCoefficients.custom),
    });
    setTankInput((prev) => ({
      ...prev,
      estimatedCollectionLitres: Math.round(record.volumeLitres),
    }));
    setActiveSection('calculator');
  };

  const handleApplyFetchedRainfall = (rainfallMm: number, period: RainfallPeriod, cityLabel: string) => {
    setHasCustomUserCalculation(true);
    setCalculatorInput((prev) => ({
      ...prev,
      cityLabel,
      rainfall: String(rainfallMm),
      rainfallUnit: 'millimetres',
      rainfallPeriod: period,
    }));
    setActiveSection('calculator');
  };

  const handleUpdateSettings = (next: AppSettings) => {
    const currencyChanged = next.currency !== settings.currency;
    setSettings(next);
    if (currencyChanged) {
      const rate =
        next.currency === 'INR'
          ? TANK_MATERIAL_RATES[costInput.tankMaterial].defaultRateInrPerLitre
          : TANK_MATERIAL_RATES[costInput.tankMaterial].defaultRateUsdPerLitre;
      setCostInput((prev) => ({
        ...prev,
        tankRatePerLitre: rate,
      }));
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F6FAF7] text-slate-900 dark:bg-[#09110D] dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        historyCount={history.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          theme={settings.theme}
          onToggleTheme={() =>
            handleUpdateSettings({
              ...settings,
              theme: settings.theme === 'dark' ? 'light' : 'dark',
            })
          }
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateCalculator={() => setActiveSection('calculator')}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeSection === 'dashboard' && (
            <Dashboard
              activeCalculation={activeCalculation}
              hasCustomUserCalculation={hasCustomUserCalculation}
              savedHistory={history}
              coefficients={settings.runoffCoefficients}
              tankResult={tankResult}
              fetchedRainfall={fetchedRainfall}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'calculator' && (
            <RainwaterCalculator
              input={calculatorInput}
              result={activeCalculation}
              coefficients={settings.runoffCoefficients}
              onChangeInput={handleCalculatorChange}
              onReset={handleResetCalculator}
              onSaveResult={handleSaveCalculation}
              onDownloadReport={handleDownloadActivePdf}
              onNavigateRainfall={() => setActiveSection('rainfall')}
              onSendToTankSizer={(litres) => {
                setTankInput((prev) => ({ ...prev, estimatedCollectionLitres: Math.round(litres) }));
                setActiveSection('tank-sizing');
              }}
            />
          )}

          {activeSection === 'rainfall' && (
            <RainfallLookup
              latestData={fetchedRainfall}
              onDataFetched={setFetchedRainfall}
              onApplyToCalculator={handleApplyFetchedRainfall}
              onGoToManualCalculator={() => setActiveSection('calculator')}
            />
          )}

          {activeSection === 'tank-sizing' && (
            <TankSizer
              input={tankInput}
              calculatorVolumeLitres={activeCalculation.isValid ? activeCalculation.volumeLitres : 0}
              onChangeInput={setTankInput}
              onSendToCostEstimator={(capacityLitres) => {
                setCostInput((prev) => ({ ...prev, tankCapacityLitres: capacityLitres }));
                setActiveSection('cost-estimator');
              }}
            />
          )}

          {activeSection === 'cost-estimator' && (
            <CostEstimator
              input={costInput}
              currency={settings.currency}
              suggestedTankLitres={tankResult.isValid ? tankResult.suggestedCapacityLitres : 0}
              onChangeInput={setCostInput}
            />
          )}

          {activeSection === 'history' && (
            <CalculationHistory
              records={history}
              onLoadRecord={handleLoadSavedRecord}
              onDownloadRecordPdf={handleDownloadSavedPdf}
              onDeleteRecord={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
              onClearAll={() => setHistory([])}
              onNavigateCalculator={() => setActiveSection('calculator')}
            />
          )}

          {activeSection === 'about' && <AboutProject />}

          {activeSection === 'settings' && (
            <Settings
              settings={settings}
              historyCount={history.length}
              records={history}
              onUpdateSettings={handleUpdateSettings}
              onClearHistory={() => setHistory([])}
            />
          )}
        </main>

        <footer className="border-t border-[#DCE6DF] bg-white/70 px-4 py-4 text-xs text-slate-500 sm:px-6 dark:border-[#1E2F26] dark:bg-[#0E1813]/70 dark:text-slate-400">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <span>Rainwater Harvesting Potential Calculator · V = A × R × C</span>
            <span>MLR Institute of Technology, Hyderabad · Department of CSE (CSE-F)</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
