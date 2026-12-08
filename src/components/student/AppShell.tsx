'use client';

import type { ReactNode } from 'react';
import { BookMarked, CheckCircle2, Library, Settings } from 'lucide-react';
import type { AccentPalette } from '@/components/theme';

export type ShellTab = 'library' | 'catalog' | 'settings';

interface AppShellProps {
  activeTab: ShellTab;
  onSelectTab: (tab: ShellTab) => void;
  appName: string;
  pageTitle: string;
  pageSubtitle?: string;
  headerAction?: ReactNode;
  theme: AccentPalette;
  showCatalogTab: boolean;
  updatesAvailableCount: number;
  announcement?: { enabled: boolean; text: string; tone: 'info' | 'success' | 'warning' };
  children: ReactNode;
}

export function AppShell({
  activeTab,
  onSelectTab,
  appName,
  pageTitle,
  pageSubtitle,
  headerAction,
  theme,
  showCatalogTab,
  updatesAvailableCount,
  announcement,
  children,
}: AppShellProps) {
  const navItems: Array<{
    id: ShellTab;
    label: string;
    shortLabel: string;
    icon: typeof Library;
    badge?: number;
  }> = [
    {
      id: 'library',
      label: 'คลังของฉัน',
      shortLabel: 'คลังของฉัน',
      icon: Library,
      badge: updatesAvailableCount > 0 ? updatesAvailableCount : undefined,
    },
    ...(showCatalogTab
      ? [
          {
            id: 'catalog' as const,
            label: 'คลังหนังสือกลาง',
            shortLabel: 'หนังสือกลาง',
            icon: BookMarked,
          },
        ]
      : []),
    {
      id: 'settings',
      label: 'ตั้งค่า & แคช',
      shortLabel: 'ตั้งค่า',
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col md:flex-row">
      {/* Tablet & Desktop Fixed Left Sidebar / Rail (md:72px rail -> lg:240px sidebar) */}
      <aside
        aria-label="แถบนำทางหลัก"
        className="no-print hidden md:flex md:flex-col md:w-[76px] lg:w-60 shrink-0 sticky top-0 h-dvh bg-white dark:bg-[#161920] border-r border-[#E5E5E0] dark:border-[#262B36]"
      >
        <div className="h-14 px-3 lg:px-4 flex items-center justify-center lg:justify-start gap-2.5 border-b border-[#E5E5E0] dark:border-[#262B36]">
          <div className={`w-8 h-8 rounded-lg ${theme.solid} flex items-center justify-center shrink-0`}>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span className="hidden lg:inline font-bold text-base tracking-tight truncate">
            {appName}
          </span>
        </div>

        <nav className="flex-1 p-2.5 lg:p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                title={item.label}
                aria-current={active ? 'page' : undefined}
                className={`w-full min-h-[44px] px-2.5 lg:px-3 rounded-lg flex items-center justify-center lg:justify-between gap-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#F3F3F0] dark:bg-[#1D212B] text-[#18181B] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-[#F8F8F7] dark:hover:bg-[#1D212B]/60 hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden lg:inline truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="hidden lg:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded bg-indigo-600 text-white text-[11px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-[#E5E5E0] dark:border-[#262B36] text-[11px] text-slate-500">
          เก็บคำตอบในแคชเครื่อง 100%
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 md:pb-10">
        {announcement?.enabled && announcement.text && (
          <div
            className={`no-print px-4 py-2 text-center text-xs font-medium border-b ${
              announcement.tone === 'warning'
                ? 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-500/25'
                : announcement.tone === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-500/25'
                  : 'bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-200 dark:border-indigo-500/25'
            }`}
          >
            {announcement.text}
          </div>
        )}

        {/* Calm Single-Row Top Header */}
        <header className="no-print sticky top-0 z-20 pt-safe bg-white dark:bg-[#161920] border-b border-[#E5E5E0] dark:border-[#262B36]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {pageSubtitle}
                </p>
              )}
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5">{children}</main>
      </div>

      {/* Mobile Bottom Tab Bar (strictly 2-3 calm destinations, thumb-zone optimized) */}
      <nav
        aria-label="แถบนำทางหลักบนมือถือ"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#161920] border-t border-[#E5E5E0] dark:border-[#262B36] px-2 pt-1.5 pb-safe"
      >
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[50px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/10'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.shortLabel}</span>
                {item.badge !== undefined && (
                  <span className="absolute top-1 right-4 min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
