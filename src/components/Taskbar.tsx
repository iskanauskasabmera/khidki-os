import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  ChevronUp,
  Search,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { APP_LIST } from '../constants/apps';
import { AppId, KhidkiSettings, WindowState } from '../types/khidki';
import { AppIcon, KhidkiLogo } from './KhidkiIcons';
import { formatDateShort, formatTimeClock } from '../utils/format';

interface TaskbarProps {
  settings: KhidkiSettings;
  windows: WindowState[];
  activeWindowId: string | null;
  startOpen: boolean;
  quickSettingsOpen: boolean;
  notificationsOpen: boolean;
  unreadCount: number;
  onToggleStart: () => void;
  onToggleQuickSettings: () => void;
  onToggleNotifications: () => void;
  onTaskbarAppClick: (appId: AppId) => void;
  onOpenSearch: () => void;
  onShowDesktop: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  settings,
  windows,
  activeWindowId,
  startOpen,
  quickSettingsOpen,
  notificationsOpen,
  unreadCount,
  onToggleStart,
  onToggleQuickSettings,
  onToggleNotifications,
  onTaskbarAppClick,
  onOpenSearch,
  onShowDesktop,
}) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const pinnedIds = new Set(APP_LIST.filter((a) => a.pinnedOnTaskbar).map((a) => a.id));
  const runningIds = Array.from(new Set(windows.map((w) => w.appId)));
  const taskbarAppIds = Array.from(new Set([...pinnedIds, ...runningIds]));

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[850] flex h-12 items-center justify-between border-t border-black/[0.08] px-3 acrylic-taskbar dark:border-white/[0.08]"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Left spacer for true Windows 11 center alignment */}
      {settings.taskbarAlign === 'center' && (
        <div className="hidden w-48 items-center md:flex" />
      )}

      {/* Center / Left app dock */}
      <div
        className={`flex items-center gap-1 ${
          settings.taskbarAlign === 'center' ? 'mx-auto' : ''
        }`}
      >
        {/* Shuru Button (clean icon-only, Windows 11 style) */}
        <button
          onClick={onToggleStart}
          title="Shuru"
          className={`flex h-10 w-10 items-center justify-center rounded-[5px] transition active:scale-[0.92] ${
            startOpen
              ? 'bg-black/[0.08] dark:bg-white/[0.12]'
              : 'hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
          }`}
        >
          <KhidkiLogo size={25} />
        </button>

        {/* Authentic Windows 11 Search Pill ("Dhoondo") */}
        <button
          onClick={onOpenSearch}
          title="Dhoondo"
          className="mx-0.5 hidden h-[32px] w-[196px] items-center gap-2 rounded-full border border-black/[0.08] bg-white/80 px-3 text-left text-[12px] text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition hover:bg-white sm:flex dark:border-white/[0.09] dark:bg-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.12]"
        >
          <Search className="h-3.5 w-3.5 shrink-0 opacity-80" />
          <span className="truncate">Dhoondo</span>
        </button>

        {/* Pinned & Running App Icons */}
        {taskbarAppIds.map((appId) => {
          const appWindows = windows.filter((w) => w.appId === appId);
          const isRunning = appWindows.length > 0;
          const isActive = appWindows.some((w) => w.id === activeWindowId && !w.isMinimized);

          return (
            <button
              key={appId}
              onClick={() => onTaskbarAppClick(appId)}
              title={appId.charAt(0).toUpperCase() + appId.slice(1)}
              className={`group relative flex h-10 w-10 items-center justify-center rounded-[5px] transition active:scale-[0.92] ${
                isActive
                  ? 'bg-black/[0.08] dark:bg-white/[0.12]'
                  : 'hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
              }`}
            >
              <AppIcon
                appId={appId}
                size={24}
                className="transition-transform duration-150 group-hover:scale-105"
              />
              {isRunning && (
                <span
                  className={`absolute bottom-[3px] h-[3px] rounded-full transition-all duration-200 ${
                    isActive ? 'w-4' : 'w-[6px] opacity-65'
                  }`}
                  style={{ backgroundColor: isActive ? settings.accentColor : '#94a3b8' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Right System Tray */}
      <div className="flex w-auto items-center justify-end gap-0.5 md:w-48">
        <button
          onClick={onToggleQuickSettings}
          title="Chhupa Hua Tray"
          className="hidden h-9 w-7 items-center justify-center rounded-[4px] text-slate-700 transition hover:bg-black/[0.05] sm:flex dark:text-slate-200 dark:hover:bg-white/[0.08]"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </button>

        {/* Grouped Wi-Fi + Volume + Battery pill */}
        <button
          onClick={onToggleQuickSettings}
          title="Quick Settings"
          className={`flex h-9 items-center gap-2 rounded-[4px] px-2 text-slate-800 transition dark:text-slate-100 ${
            quickSettingsOpen
              ? 'bg-black/[0.08] dark:bg-white/[0.12]'
              : 'hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
          }`}
        >
          {settings.wifiEnabled ? (
            <Wifi className="h-3.5 w-3.5" strokeWidth={1.8} />
          ) : (
            <WifiOff className="h-3.5 w-3.5 opacity-50" strokeWidth={1.8} />
          )}
          {settings.volume === 0 ? (
            <VolumeX className="h-3.5 w-3.5 opacity-70" strokeWidth={1.8} />
          ) : (
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.8} />
          )}
          <BatteryCharging className="h-4 w-4 text-emerald-500" strokeWidth={1.8} />
        </button>

        {/* Clock & Date */}
        <button
          onClick={onToggleNotifications}
          title="Soochanaayein aur Calendar"
          className={`relative flex h-9 flex-col items-end justify-center rounded-[4px] px-2 leading-[1.2] transition ${
            notificationsOpen
              ? 'bg-black/[0.08] dark:bg-white/[0.12]'
              : 'hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
          }`}
        >
          <span className="text-[11px] font-medium text-slate-800 dark:text-slate-100">
            {formatTimeClock(now)}
          </span>
          <span className="text-[11px] text-slate-700 dark:text-slate-300">
            {formatDateShort(now)}
          </span>
          {unreadCount > 0 && (
            <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-[#0078d4] ring-1 ring-white dark:ring-[#202020]" />
          )}
        </button>

        {/* Far-right Windows 11 Show Desktop sliver */}
        <button
          onClick={onShowDesktop}
          title="Desktop Dikhao"
          className="-mr-2 ml-1 h-12 w-2 border-l border-transparent transition hover:border-slate-400/40 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
        />
      </div>
    </div>
  );
};
