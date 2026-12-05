import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Coins,
  Cylinder,
  Droplets,
  History,
  Info,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { NavSection } from '../types/rainwater';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  historyCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'calculator', label: 'Rainwater Calculator', icon: Calculator },
  { id: 'rainfall', label: 'Rainfall Information', icon: CloudRain },
  { id: 'tank-sizing', label: 'Tank Sizing', icon: Cylinder },
  { id: 'cost-estimator', label: 'Cost Estimator', icon: Coins },
  { id: 'history', label: 'Calculation History', icon: History },
  { id: 'about', label: 'About Project', icon: Info },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  historyCount,
}: SidebarProps) {
  const handleNavigate = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const navContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-white text-slate-800 dark:bg-[#0E1813] dark:text-slate-100">
      <div>
        <div
          className={`flex h-16 items-center border-b border-[#DCE6DF] px-4 dark:border-[#1E2F26] ${
            !isMobile && collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#15803D]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <Droplets className="h-5 w-5" aria-hidden="true" />
            </span>
            {(isMobile || !collapsed) && (
              <span className="font-display text-sm font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                RainHarvest
              </span>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-[#182720]"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#15803D] lg:inline-flex dark:text-slate-400 dark:hover:bg-[#182720] dark:hover:text-white"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        <nav aria-label="Primary navigation" className="space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                title={!isMobile && collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#15803D] ${
                  isActive
                    ? 'bg-[#14532D] text-white dark:bg-[#166534]'
                    : 'text-slate-600 hover:bg-[#EDF5EF] hover:text-[#14532D] dark:text-slate-300 dark:hover:bg-[#16251D] dark:hover:text-emerald-300'
                } ${!isMobile && collapsed ? 'justify-center px-2' : 'justify-between'}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-500 group-hover:text-[#14532D] dark:text-slate-400 dark:group-hover:text-emerald-300'
                    }`}
                    aria-hidden="true"
                  />
                  {(isMobile || !collapsed) && (
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  )}
                </span>
                {(isMobile || !collapsed) && item.id === 'history' && historyCount > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {(isMobile || !collapsed) && (
        <div className="border-t border-[#DCE6DF] px-4 py-4 dark:border-[#1E2F26]">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
            V = A × R × C
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            1 mm rainfall over 1 m² equals 1 litre of gross rooftop capture.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#DCE6DF] transition-[width] duration-200 lg:block dark:border-[#1E2F26] ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#DCE6DF] shadow-xl dark:border-[#1E2F26]">
            {navContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
