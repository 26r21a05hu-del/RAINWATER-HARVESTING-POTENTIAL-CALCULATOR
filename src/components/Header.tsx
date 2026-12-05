import { Calculator, Menu, Moon, Sun } from 'lucide-react';
import { NavSection, ThemePreference } from '../types/rainwater';

interface HeaderProps {
  activeSection: NavSection;
  theme: ThemePreference;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onNavigateCalculator: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  calculator: 'Rainwater Calculator',
  rainfall: 'Rainfall Information',
  'tank-sizing': 'Tank Sizing',
  'cost-estimator': 'Cost Estimator',
  history: 'Calculation History',
  about: 'About Project',
  settings: 'Settings',
};

export function Header({
  activeSection,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onNavigateCalculator,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DCE6DF] bg-white/95 px-4 backdrop-blur-xs sm:px-6 dark:border-[#1E2F26] dark:bg-[#0E1813]/95">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE6DF] text-slate-700 transition-colors hover:bg-[#EDF5EF] focus-visible:outline-2 focus-visible:outline-[#15803D] lg:hidden dark:border-[#24382D] dark:text-slate-200 dark:hover:bg-[#16251D]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-medium text-slate-500 sm:inline whitespace-nowrap dark:text-slate-400">
            Rainwater Harvesting Calculator
          </span>
          <span className="hidden text-slate-300 sm:inline dark:text-slate-600" aria-hidden="true">
            /
          </span>
          <h1 className="truncate font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-white">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE6DF] bg-white text-slate-600 transition-colors hover:bg-[#EDF5EF] hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#15803D] dark:border-[#24382D] dark:bg-[#111C17] dark:text-slate-300 dark:hover:bg-[#182720] dark:hover:text-white"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {activeSection !== 'calculator' && (
          <button
            type="button"
            onClick={onNavigateCalculator}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#15803D] px-4 text-sm font-medium text-white transition-colors hover:bg-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] whitespace-nowrap shrink-0"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Open Calculator</span>
          </button>
        )}
      </div>
    </header>
  );
}
