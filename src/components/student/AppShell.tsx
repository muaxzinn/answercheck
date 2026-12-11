'use client';

import type { ReactNode } from 'react';
import {
  BookMarked,
  Camera,
  CheckCircle2,
  Home,
  Library,
  Plus,
  Settings,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { AccentPalette } from '@/components/theme';

export type ShellTab = 'home' | 'library' | 'catalog' | 'settings';

interface AppShellProps {
  activeTab: ShellTab;
  onSelectTab: (tab: ShellTab) => void;
  onCenterAction: () => void;
  appName: string;
  pageTitle: string;
  pageSubtitle?: string;
  headerLeading?: ReactNode;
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
  onCenterAction,
  appName,
  pageTitle,
  pageSubtitle,
  headerLeading,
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
    railLabel: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'home', label: 'หน้าหลัก', railLabel: 'หน้าหลัก', icon: Home },
    {
      id: 'library',
      label: 'คลัง & สถิติ',
      railLabel: 'คลัง',
      icon: Library,
      badge: mistakesCount > 0 ? mistakesCount : updatesAvailableCount > 0 ? updatesAvailableCount : undefined,
    },
    ...(showCatalogTab
      ? [{ id: 'catalog' as const, label: 'คลังหนังสือกลาง', railLabel: 'หนังสือ', icon: BookMarked }]
      : []),
    { id: 'settings', label: 'ตั้งค่า & แคช', railLabel: 'ตั้งค่า', icon: Settings },
  ];

  return (
    <div className="min-h-dvh flex flex-col md:flex-row">
      {/* Tablet & Desktop Fixed Left Sidebar */}
      <aside
        aria-label="แถบนำทางหลัก"
        className="no-print hidden md:flex md:flex-col md:w-[88px] lg:w-64 shrink-0 sticky top-0 h-dvh bg-white dark:bg-[#13161D] border-r border-black/[0.06] dark:border-white/[0.07]"
      >
        <div className="pt-safe pb-3 min-h-[68px] px-3 lg:px-5 flex items-center justify-center lg:justify-start gap-3 border-b border-black/[0.06] dark:border-white/[0.07]">
          <BrandLogo size={38} />
          <div className="hidden lg:block min-w-0">
            <div className="font-bold text-[15px] tracking-tight truncate">{appName}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Hybrid Answer Sheet</div>
          </div>
        </div>

        {/* Center-Equivalent Quick Action (+ / Camera) on Sidebar */}
        <div className="p-3 lg:px-4 lg:pt-4 lg:pb-2">
          <button
            type="button"
            data-tour="nav-create-desktop"
            onClick={onCenterAction}
            title="สร้างชุดใหม่ / สแกน OMR"
            className={`w-full min-h-[50px] lg:min-h-[44px] px-1.5 lg:px-3.5 py-1.5 lg:py-0 rounded-xl flex flex-col lg:flex-row items-center justify-center gap-1 lg:gap-2 text-xs lg:text-sm font-semibold transition-colors ${theme.btn}`}
          >
            <span className="inline-flex items-center gap-1">
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span className="opacity-60 font-normal">/</span>
              <Camera className="w-4 h-4" />
            </span>
            <span className="lg:hidden text-[10px] leading-none">สร้าง/สแกน</span>
            <span className="hidden lg:inline">สร้าง / สแกน</span>
          </button>
        </div>

        <nav className="flex-1 p-2.5 lg:px-3 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                title={item.label}
                data-tour={item.id === 'catalog' ? 'nav-catalog' : undefined}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`relative w-full min-h-[54px] lg:min-h-[44px] px-1.5 lg:px-3.5 py-1.5 lg:py-0 rounded-xl flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-1 lg:gap-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#F0F0EC] dark:bg-[#1C202B] text-[#18181B] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-[#F5F5F3] dark:hover:bg-[#1A1E28] hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                <span className="flex flex-col lg:flex-row items-center gap-1 lg:gap-3 min-w-0">
                  <Icon className="w-[19px] h-[19px] lg:w-[18px] lg:h-[18px] shrink-0" />
                  <span className="lg:hidden text-[10px] leading-none font-semibold truncate max-w-full">
                    {item.railLabel}
                  </span>
                  <span className="hidden lg:inline truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <>
                    <span className="lg:hidden absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
                    <span className="hidden lg:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[11px] font-bold tabular-nums">
                      {item.badge}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block px-5 py-4 border-t border-black/[0.06] dark:border-white/[0.07] text-[11px] text-slate-500">
          ข้อมูลคำตอบเก็บในแคชเครื่อง 100%
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 md:pb-12">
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

        {/* Refined Calm Top Header */}
        <header className="no-print sticky top-0 z-20 pt-safe pb-2.5 bg-[#F5F5F3]/85 dark:bg-[#0B0D11]/85 backdrop-blur-xl border-b border-black/[0.04] dark:border-white/[0.05]">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 min-h-[56px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {headerLeading && <div className="shrink-0">{headerLeading}</div>}
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight truncate">{pageTitle}</h1>
              {pageSubtitle && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {pageSubtitle}
                  </p>
                )}
              </div>
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 pt-7 sm:pt-9 pb-6">{children}</main>
      </div>

      {/* Mobile 5-Slot Bottom Navigation Bar with Center '+ / Camera' Capsule */}
      <nav
        aria-label="แถบนำทางหลักบนมือถือ"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#13161D] border-t border-black/[0.08] dark:border-white/[0.08] px-2 pt-2 pb-safe"
      >
        <div className="grid grid-cols-5 items-center gap-1">
          {/* Slot 1: Home */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            className={`min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
              activeTab === 'home'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>หน้าหลัก</span>
          </button>

          {/* Slot 2: Library & Stats */}
          <button
            type="button"
            onClick={() => onSelectTab('library')}
            aria-current={activeTab === 'library' ? 'page' : undefined}
            className={`relative min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
              activeTab === 'library'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Library className="w-5 h-5" />
            <span>คลัง</span>
            {(mistakesCount > 0 || updatesAvailableCount > 0) && (
              <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {/* Slot 3 (CENTER): Prominent '+ / Camera' Quick Action Button */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={onCenterAction}
              aria-label="สร้างชุดใหม่หรือสแกน OMR"
              className={`h-11 px-3 rounded-2xl inline-flex items-center justify-center gap-1 shadow-sm transition-colors ${theme.btn}`}
            >
              <Plus className="w-4 h-4" strokeWidth={2.6} />
              <span className="text-xs font-light opacity-65">/</span>
              <Camera className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>

          {/* Slot 4: Central Book Catalog */}
          <button
            type="button"
            onClick={() => onSelectTab(showCatalogTab ? 'catalog' : 'home')}
            disabled={!showCatalogTab}
            aria-current={activeTab === 'catalog' ? 'page' : undefined}
            className={`min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors disabled:opacity-35 ${
              activeTab === 'catalog'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <BookMarked className="w-5 h-5" />
            <span>หนังสือ</span>
          </button>

          {/* Slot 5: Settings */}
          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            className={`min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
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
