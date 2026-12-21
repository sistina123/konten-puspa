import {
  CalendarDays,
  Columns3,
  LayoutDashboard,
  Lightbulb,
  Sparkles,
  X,
  Layers,
} from 'lucide-react';
import type { NavSection } from '../types/content';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  counts: {
    total: number;
    ideas: number;
    scheduled: number;
    inProgress: number;
  };
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
  countKey?: keyof SidebarProps['counts'];
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'ideas', label: 'Bank Ide Konten', icon: Lightbulb, countKey: 'total' },
  { id: 'ai-generator', label: 'AI Idea Generator', icon: Sparkles },
  { id: 'calendar', label: 'Content Calendar', icon: CalendarDays, countKey: 'scheduled' },
  { id: 'tracker', label: 'Status Tracker', icon: Columns3, countKey: 'inProgress' },
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  counts,
}: SidebarProps) {
  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px] lg:hidden animate-fade-in"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navigasi utama"
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
              <Layers className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <span className="font-display text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Content Planner
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-xs font-medium text-slate-400">
            Menu Utama
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const badgeCount = item.countKey ? counts[item.countKey] : undefined;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 ${
                          isActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                        strokeWidth={isActive ? 2.2 : 1.9}
                      />
                      <span className="truncate whitespace-nowrap">{item.label}</span>
                    </span>
                    {typeof badgeCount === 'number' && badgeCount > 0 && (
                      <span
                        className={`ml-2 font-mono text-xs tabular-nums ${
                          isActive ? 'text-blue-700 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Quiet workspace summary footer */}
        <div className="border-t border-slate-200 px-5 py-4">
          <p className="text-xs font-medium text-slate-700">Penyimpanan Lokal</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Data tersimpan otomatis di browser Anda.
          </p>
        </div>
      </aside>
    </>
  );
}
