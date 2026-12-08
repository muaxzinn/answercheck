'use client';

import type { ReactNode } from 'react';
import { BarChart3, BookMarked, CheckCircle2, Library, Plus, Settings } from 'lucide-react';
import type { AccentPalette } from '@/components/theme';

export type ShellTab = 'library' | 'catalog' | 'analytics' | 'settings';

interface AppShellProps {
  activeTab: ShellTab;
  onSelectTab: (tab: ShellTab) => void;
  onCenterAdd: () => void;
  appName: string;
  pageTitle: string;
  pageSubtitle?: string;
  headerAction?: ReactNode;
  theme: AccentPalette;
  showCatalogTab: boolean;
  updatesAvailableCount: number;
  mistakesCount: number;
  announcement?: { enabled: boolean; text: string; tone: 'info' | 'success' | 'warning' };
  children: ReactNode;
}

export function AppShell({
  activeTab,
  onSelectTab,
  onCenterAdd,
  appName,
  pageTitle,
  pageSubtitle,
  headerAction,
  theme,
  showCatalogTab,
  updatesAvailableCount,
  mistakesCount,
  announcement,
  children,
}: AppShellProps) {
  const sidebarItems: Array<{
    id: ShellTab;
    label: string;
    icon: typeof Library;
    badge?: number;
  }> = [
    {
      id: 'library',
      label: 'คลังของฉัน',
      icon: Library,
      badge: updatesAvailableCount > 0 ? updatesAvailableCount : undefined,
    },
    ...(showCatalogTab
      ? [
          {
            id: 'catalog' as const,
            label: 'คลังหนังสือกลาง',
            icon: BookMarked,
          },
        ]
      : []),
    {
      id: 'analytics',
      label: 'สถิติ & ซ่อมข้อผิด',
      icon: BarChart3,
      badge: mistakesCount > 0 ? mistakesCount : undefined,
    },
    {
      id: 'settings',
      label: 'ตั้งค่า & แคช',
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col md:flex-row">
      {/* Tablet & Desktop Fixed Left Sidebar / Navigation Rail */}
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

        {/* Primary Create / Quick Action CTA on Sidebar */}
        <div className="p-2.5 lg:p-3 pb-1">
          <button
            type="button"
            onClick={onCenterAdd}
            title="สร้างกระดาษคำตอบ / สแกนด่วน"
            className={`w-full min-h-[44px] px-2.5 lg:px-3.5 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${theme.btn}`}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">สร้าง / สแกนด่วน</span>
          </button>
        </div>

        <nav className="flex-1 p-2.5 lg:p-3 space-y-1">
          {sidebarItems.map((item) => {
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
                  <span className="hidden lg:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded bg-slate-200 dark:bg-[#262B36] text-slate-700 dark:text-slate-200 text-[11px] font-bold tabular-nums">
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
      <div className="flex-1 min-w-0 flex flex-col pb-24 md:pb-10">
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

      {/* Mobile 5-Slot Bottom Navigation Bar with Prominent Center '+' Button */}
      <nav
        aria-label="แถบนำทางหลักบนมือถือ"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#161920] border-t border-[#E5E5E0] dark:border-[#262B36] px-1.5 pt-1.5 pb-safe"
      >
        <div className="grid grid-cols-5 items-center gap-1">
          {/* Slot 1: Library */}
          <button
            type="button"
            onClick={() => onSelectTab('library')}
            aria-current={activeTab === 'library' ? 'page' : undefined}
            className={`relative min-h-[52px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
              activeTab === 'library'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Library className="w-5 h-5" />
            <span>คลัง</span>
            {updatesAvailableCount > 0 && (
              <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[9px] font-bold tabular-nums flex items-center justify-center">
                {updatesAvailableCount}
              </span>
            )}
          </button>

          {/* Slot 2: Central Book Catalog */}
          <button
            type="button"
            onClick={() => onSelectTab(showCatalogTab ? 'catalog' : 'library')}
            disabled={!showCatalogTab}
            aria-current={activeTab === 'catalog' ? 'page' : undefined}
            className={`min-h-[52px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors disabled:opacity-35 ${
              activeTab === 'catalog'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <BookMarked className="w-5 h-5" />
            <span>หนังสือ</span>
          </button>

          {/* Slot 3 (CENTER): Prominent '+' Quick Create / Scan Button */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={onCenterAdd}
              aria-label="สร้างกระดาษคำตอบใหม่หรือสแกน OMR ด่วน"
              className={`w-12 h-11 rounded-xl flex items-center justify-center transition-colors ${theme.btn}`}
            >
              <Plus className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </div>

          {/* Slot 4: Analytics & Mistake Bank */}
          <button
            type="button"
            onClick={() => onSelectTab('analytics')}
            aria-current={activeTab === 'analytics' ? 'page' : undefined}
            className={`relative min-h-[52px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
              activeTab === 'analytics'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span>สถิติ/ซ่อม</span>
            {mistakesCount > 0 && (
              <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold tabular-nums flex items-center justify-center">
                {mistakesCount > 99 ? '99+' : mistakesCount}
              </span>
            )}
          </button>

          {/* Slot 5: Settings & Cache */}
          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            className={`min-h-[52px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
              activeTab === 'settings'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>ตั้งค่า</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
