import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Folder,
  Lock,
  Power,
  RotateCcw,
  Search,
  User,
} from 'lucide-react';
import { APP_LIST, KHIDKI_APPS } from '../constants/apps';
import { AppId, FsEntry, KhidkiSettings } from '../types/khidki';
import { AppIcon } from './KhidkiIcons';
import { khidkiService } from '../services/khidkiService';

interface StartMenuProps {
  settings: KhidkiSettings;
  onOpenApp: (appId: AppId, payload?: Record<string, unknown>) => void;
  onLock: () => void;
  onShutdown: () => void;
  onRestart: () => void;
  onClose: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  settings,
  onOpenApp,
  onLock,
  onShutdown,
  onRestart,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [showAllApps, setShowAllApps] = useState(false);
  const [showPowerMenu, setShowPowerMenu] = useState(false);
  const [fileResults, setFileResults] = useState<FsEntry[]>([]);

  const trimmed = query.trim().toLowerCase();

  useEffect(() => {
    if (!trimmed) {
      setFileResults([]);
      return;
    }
    let cancelled = false;
    khidkiService.fs.search(trimmed).then((res) => {
      if (!cancelled) setFileResults(res.slice(0, 6));
    });
    return () => {
      cancelled = true;
    };
  }, [trimmed]);

  const matchingApps = trimmed
    ? APP_LIST.filter(
        (app) =>
          app.name.toLowerCase().includes(trimmed) ||
          app.hinglishSubtitle.toLowerCase().includes(trimmed)
      )
    : APP_LIST;

  const pinnedApps = APP_LIST.filter((a) => a.pinnedOnStart);
  const allAppsSorted = [...APP_LIST].sort((a, b) => a.name.localeCompare(b.name));

  const launch = (appId: AppId, payload?: Record<string, unknown>) => {
    onOpenApp(appId, payload);
    onClose();
  };

  return (
    <div
      className={`win11-flyout fixed bottom-[60px] z-[900] flex h-[640px] max-h-[calc(100vh-74px)] w-[640px] max-w-[95vw] flex-col overflow-hidden rounded-lg animate-flyout-up ${
        settings.taskbarAlign === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-3'
      }`}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Top Windows 11 Search Pill: Dhoondo */}
      <div className="px-8 pt-7">
        <div className="flex h-9 items-center gap-2.5 rounded-full border border-black/[0.08] bg-white px-4 shadow-sm transition focus-within:border-[#0078d4] focus-within:ring-1 focus-within:ring-[#0078d4] dark:border-white/[0.08] dark:bg-[#1f1f1f]">
          <Search className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Dhoondo apps, settings, aur files"
            autoFocus
            className="w-full bg-transparent text-[13px] text-slate-800 placeholder-slate-500 outline-none dark:text-slate-100 dark:placeholder-slate-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              Saaf
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        {trimmed ? (
          <div className="space-y-5">
            <div>
              <h3 className="mb-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Apps ({matchingApps.length})
              </h3>
              {matchingApps.length === 0 ? (
                <p className="rounded-md bg-black/[0.04] px-4 py-3 text-xs text-slate-500 dark:bg-white/[0.05] dark:text-slate-400">
                  Is naam ka koi app nahi mila.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {matchingApps.map((app) => (
                    <button
                      key={app.id}
                      onClick={() => launch(app.id)}
                      className="flex items-center gap-3 rounded-md px-3 py-2 text-left transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                    >
                      <AppIcon appId={app.id} size={30} />
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-slate-800 dark:text-slate-100">
                          {app.name}
                        </div>
                        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {app.hinglishSubtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {fileResults.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Files ({fileResults.length})
                </h3>
                <div className="space-y-1">
                  {fileResults.map((file) => (
                    <button
                      key={file.path}
                      onClick={() =>
                        launch('files', {
                          initialPath: file.isDirectory
                            ? file.path
                            : file.path.split('/').slice(0, -1).join('/'),
                        })
                      }
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                    >
                      {file.isDirectory ? (
                        <Folder className="h-4 w-4 text-amber-500" />
                      ) : (
                        <FileText className="h-4 w-4 text-sky-500" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">
                          {file.name}
                        </div>
                        <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {file.path}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : showAllApps ? (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                Sabhi Apps
              </h3>
              <button
                onClick={() => setShowAllApps(false)}
                className="flex items-center gap-1 rounded-[4px] border border-black/[0.08] bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm transition hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.08] dark:text-slate-200 dark:hover:bg-white/[0.12]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Wapas
              </button>
            </div>
            <div className="space-y-0.5">
              {allAppsSorted.map((app) => (
                <button
                  key={app.id}
                  onClick={() => launch(app.id)}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                >
                  <AppIcon appId={app.id} size={26} />
                  <div>
                    <div className="text-[13px] font-normal text-slate-800 dark:text-slate-100">
                      {app.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {app.hinglishSubtitle}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-7">
            {/* Pinned Section — Windows 11 6-column grid */}
            <div>
              <div className="mb-3 flex items-center justify-between px-2">
                <h3 className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                  Pinned
                </h3>
                <button
                  onClick={() => setShowAllApps(true)}
                  className="flex items-center gap-1 rounded-[4px] border border-black/[0.08] bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm transition hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.08] dark:text-slate-200 dark:hover:bg-white/[0.12]"
                >
                  Sabhi Apps
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
              <div className="grid grid-cols-6 gap-y-2">
                {pinnedApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => launch(app.id)}
                    className="group flex flex-col items-center justify-center gap-1.5 rounded-md py-3 transition hover:bg-black/[0.05] active:scale-[0.95] dark:hover:bg-white/[0.07]"
                    title={app.hinglishSubtitle}
                  >
                    <AppIcon appId={app.id} size={36} className="transition-transform group-hover:scale-105" />
                    <span className="text-[11px] font-normal text-slate-800 dark:text-slate-100">
                      {app.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recommended / Jaldi Kholo — Windows 11 2-column grid */}
            <div>
              <div className="mb-3 px-2">
                <h3 className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                  Jaldi Kholo
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => launch('files', { initialPath: 'Users/Default/Documents' })}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                >
                  <AppIcon appId="files" size={32} />
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-slate-800 dark:text-slate-100">
                      KHIDKI_Guide.txt
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      Kagaz Folder
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => launch('jugaad', { section: 'about' })}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                >
                  <AppIcon appId={KHIDKI_APPS.jugaad.id} size={32} />
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-slate-800 dark:text-slate-100">
                      Hamare Baare Mein
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      KHIDKI OS v1.0
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => launch('likho')}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                >
                  <AppIcon appId="likho" size={32} />
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-slate-800 dark:text-slate-100">
                      Mere Notes
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      Haal hi mein khola
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => launch('command')}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                >
                  <AppIcon appId="command" size={32} />
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-slate-800 dark:text-slate-100">
                      Command Prompt
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      KHIDKI Shell
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Darker Windows 11 Footer Bar */}
      <div className="relative flex h-16 shrink-0 items-center justify-between border-t border-black/[0.07] bg-black/[0.04] px-10 dark:border-white/[0.07] dark:bg-black/25">
        <button
          onClick={() => launch('jugaad', { section: 'accounts' })}
          className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 transition hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0078d4] to-[#005a9e] text-white">
            <User className="h-4 w-4" />
          </div>
          <span className="text-[12px] font-normal text-slate-800 dark:text-slate-100">
            {settings.userFullName}
          </span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowPowerMenu((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            title="Power Options"
          >
            <Power className="h-4 w-4" />
          </button>

          {showPowerMenu && (
            <div className="win11-flyout absolute bottom-11 right-0 z-50 w-44 rounded-lg p-1">
              <button
                onClick={() => { onClose(); onLock(); }}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-slate-800 transition hover:bg-black/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.08]"
              >
                <Lock className="h-3.5 w-3.5" />
                Lock Karo
              </button>
              <button
                onClick={onRestart}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-slate-800 transition hover:bg-black/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.08]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Dobara Chalu
              </button>
              <div className="my-1 h-px bg-black/[0.08] dark:bg-white/[0.08]" />
              <button
                onClick={onShutdown}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-rose-600 transition hover:bg-rose-500/15 dark:text-rose-400"
              >
                <Power className="h-3.5 w-3.5" />
                Band Karo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
