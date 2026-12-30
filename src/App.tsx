import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppId,
  ContextMenuItem,
  KhidkiSettings,
  NotificationItem,
  ScreenStage,
  SnapZone,
  WindowState,
} from './types/khidki';
import { APP_LIST, KHIDKI_APPS } from './constants/apps';
import { KHIDKI_WALLPAPERS } from './constants/wallpapers';
import { DEFAULT_SETTINGS, khidkiService } from './services/khidkiService';
import { BootScreen } from './components/BootScreen';
import { LoginScreen } from './components/LoginScreen';
import { WindowFrame } from './components/WindowFrame';
import { Taskbar } from './components/Taskbar';
import { StartMenu } from './components/StartMenu';
import { QuickSettings } from './components/QuickSettings';
import { NotificationCenter } from './components/NotificationCenter';
import { ContextMenu } from './components/ContextMenu';
import { AppIcon } from './components/KhidkiIcons';
import { FilesApp } from './apps/FilesApp';
import { BrowserApp } from './apps/BrowserApp';
import { HisabApp } from './apps/HisabApp';
import { TasveerApp } from './apps/TasveerApp';
import { YaadeinApp } from './apps/YaadeinApp';
import { LikhoApp } from './apps/LikhoApp';
import { CommandApp } from './apps/CommandApp';
import { JugaadApp } from './apps/JugaadApp';
import { KachraApp } from './apps/KachraApp';

const TASKBAR_HEIGHT = 48;

function getSnapBounds(zone: SnapZone): { x: number; y: number; width: number; height: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight - TASKBAR_HEIGHT;
  const hw = Math.floor(vw / 2);
  const hh = Math.floor(vh / 2);
  switch (zone) {
    case 'left':
      return { x: 0, y: 0, width: hw, height: vh };
    case 'right':
      return { x: hw, y: 0, width: vw - hw, height: vh };
    case 'top-left':
      return { x: 0, y: 0, width: hw, height: hh };
    case 'top-right':
      return { x: hw, y: 0, width: vw - hw, height: hh };
    case 'bottom-left':
      return { x: 0, y: hh, width: hw, height: vh - hh };
    case 'bottom-right':
      return { x: hw, y: hh, width: vw - hw, height: vh - hh };
    case 'maximized':
    default:
      return { x: 0, y: 0, width: vw, height: vh };
  }
}

export default function App() {
  const [stage, setStage] = useState<ScreenStage>('boot');
  const [settings, setSettings] = useState<KhidkiSettings>(DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [selectedDesktopApps, setSelectedDesktopApps] = useState<Set<AppId>>(new Set());
  const [lastDesktopAnchor, setLastDesktopAnchor] = useState<AppId | null>(null);
  const [marquee, setMarquee] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);
  const desktopIconRefs = useRef<Partial<Record<AppId, HTMLButtonElement | null>>>({});
  const [startOpen, setStartOpen] = useState(false);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [previewSnap, setPreviewSnap] = useState<SnapZone>('none');
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    items: ContextMenuItem[];
  } | null>(null);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);
  const zCounter = useRef(10);

  // Load persisted settings and notifications
  useEffect(() => {
    khidkiService.settings.get().then((s) => setSettings(s));
    khidkiService.notifications.getAll().then((list) => setNotifications(list));
  }, []);

  // Apply light/dark class on root HTML element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [settings.theme]);

  const updateSettings = useCallback((patch: Partial<KhidkiSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      khidkiService.settings.save(patch);
      return next;
    });
  }, []);

  const pushNotification = useCallback(
    (title: string, message: string, app = 'KHIDKI OS') => {
      const item: NotificationItem = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        message,
        app,
        time: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => {
        const next = [item, ...prev].slice(0, 25);
        khidkiService.notifications.saveAll(next);
        return next;
      });
      if (!settings.focusAssist) {
        setToast({ title, message });
        window.setTimeout(() => {
          setToast((curr) => (curr?.title === title && curr?.message === message ? null : curr));
        }, 3200);
      }
    },
    [settings.focusAssist]
  );

  const wallpaperStyle: React.CSSProperties = useMemo(() => {
    if (settings.customWallpaperPath) {
      return {
        backgroundImage: `url("${settings.customWallpaperPath}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    const preset =
      KHIDKI_WALLPAPERS.find((w) => w.id === settings.wallpaperId) || KHIDKI_WALLPAPERS[0];
    return {
      background: preset.cssBackground,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }, [settings.customWallpaperPath, settings.wallpaperId]);

  const closeAllFlyouts = () => {
    setStartOpen(false);
    setQuickSettingsOpen(false);
    setNotificationsOpen(false);
    setContextMenu(null);
  };

  const openApp = useCallback((appId: AppId, payload?: Record<string, unknown>) => {
    const def = KHIDKI_APPS[appId];
    if (!def) return;
    zCounter.current += 1;
    const nextZ = zCounter.current;

    setWindows((prev) => {
      const existing = prev.find((w) => w.appId === appId && !payload);
      if (existing) {
        setActiveWindowId(existing.id);
        return prev.map((w) =>
          w.id === existing.id ? { ...w, isMinimized: false, zIndex: nextZ } : w
        );
      }

      const id = `${appId}-${Date.now()}`;
      const offset = (prev.length % 6) * 28;
      const vw = window.innerWidth;
      const vh = window.innerHeight - TASKBAR_HEIGHT;
      const width = Math.min(def.defaultWidth, vw - 40);
      const height = Math.min(def.defaultHeight, vh - 40);
      const x = Math.max(16, Math.round((vw - width) / 2) + offset - 40);
      const y = Math.max(14, Math.round((vh - height) / 2) + offset - 30);

      const win: WindowState = {
        id,
        appId,
        title: `${def.name} — KHIDKI OS`,
        x,
        y,
        width,
        height,
        minWidth: def.minWidth,
        minHeight: def.minHeight,
        zIndex: nextZ,
        isMinimized: false,
        isMaximized: false,
        snapZone: 'none',
        launchPayload: payload,
      };
      setActiveWindowId(id);
      return [...prev, win];
    });
    closeAllFlyouts();
  }, []);

  const focusWindow = useCallback((id: string) => {
    zCounter.current += 1;
    const nextZ = zCounter.current;
    setActiveWindowId(id);
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ } : w)));
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const snapWindow = useCallback((id: string, zone: SnapZone) => {
    const bounds = getSnapBounds(zone);
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const prevBounds =
          w.snapZone === 'none' && !w.isMaximized
            ? { x: w.x, y: w.y, width: w.width, height: w.height }
            : w.prevBounds;
        return {
          ...w,
          ...bounds,
          prevBounds,
          snapZone: zone,
          isMaximized: zone === 'maximized',
          isMinimized: false,
        };
      })
    );
  }, []);

  const toggleMaximize = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        if (w.isMaximized || w.snapZone === 'maximized') {
          const restore = w.prevBounds || {
            x: 120,
            y: 70,
            width: Math.min(920, window.innerWidth - 160),
            height: Math.min(600, window.innerHeight - 160),
          };
          return { ...w, ...restore, isMaximized: false, snapZone: 'none' };
        }
        const bounds = getSnapBounds('maximized');
        return {
          ...w,
          prevBounds: { x: w.x, y: w.y, width: w.width, height: w.height },
          ...bounds,
          isMaximized: true,
          snapZone: 'maximized',
        };
      })
    );
  }, []);

  const updateWindowBounds = useCallback((id: string, patch: Partial<WindowState>) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }, []);

  const handleTaskbarAppClick = useCallback(
    (appId: AppId) => {
      const appWin = windows.find((w) => w.appId === appId);
      if (!appWin) {
        openApp(appId);
        return;
      }
      if (appWin.id === activeWindowId && !appWin.isMinimized) {
        minimizeWindow(appWin.id);
      } else {
        setWindows((prev) =>
          prev.map((w) => (w.id === appWin.id ? { ...w, isMinimized: false } : w))
        );
        focusWindow(appWin.id);
      }
      closeAllFlyouts();
    },
    [windows, activeWindowId, openApp, minimizeWindow, focusWindow]
  );

  const handleShowDesktop = useCallback(() => {
    const anyVisible = windows.some((w) => !w.isMinimized);
    setWindows((prev) => prev.map((w) => ({ ...w, isMinimized: anyVisible })));
    if (anyVisible) setActiveWindowId(null);
  }, [windows]);

  // Global MacBook-mapped keyboard & function key shortcuts
  useEffect(() => {
    if (stage !== 'desktop') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      const cmd = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      // Always-safe Escape
      if (e.key === 'Escape') {
        closeAllFlyouts();
        if (!isTyping && !activeWindowId) {
          setSelectedDesktopApps(new Set());
        }
        return;
      }

      // Function keys (MacBook Fn + F1..F11 or direct F keys)
      if (e.key === 'F1') {
        e.preventDefault();
        openApp('jugaad', { section: 'shortcuts' });
        return;
      }
      if (e.key === 'F3') {
        e.preventDefault();
        setStartOpen((v) => !v);
        setQuickSettingsOpen(false);
        setNotificationsOpen(false);
        return;
      }
      if (e.key === 'F5' && !isTyping) {
        e.preventDefault();
        pushNotification('Taza Ho Gaya', 'Desktop refresh ho gaya hai.', 'KHIDKI OS');
        return;
      }
      if (e.key === 'F11' && activeWindowId) {
        e.preventDefault();
        toggleMaximize(activeWindowId);
        return;
      }

      // Option + Space -> Shuru / Dhoondo
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setStartOpen((v) => !v);
        setQuickSettingsOpen(false);
        setNotificationsOpen(false);
        return;
      }

      if (!cmd) return;

      // Cmd+Ctrl shortcuts (MacBook window snapping & lock)
      if (e.ctrlKey && e.metaKey) {
        if (key === 'q') {
          e.preventDefault();
          closeAllFlyouts();
          setStage('login');
          return;
        }
        if (key === 'f' && activeWindowId) {
          e.preventDefault();
          toggleMaximize(activeWindowId);
          return;
        }
        if (activeWindowId) {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            snapWindow(activeWindowId, 'left');
            return;
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            snapWindow(activeWindowId, 'right');
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            snapWindow(activeWindowId, 'maximized');
            return;
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            minimizeWindow(activeWindowId);
            return;
          }
        }
      }

      // Cmd+Shift app shortcuts
      if (e.shiftKey) {
        if (key === 't') {
          e.preventDefault();
          openApp('command');
          return;
        }
        if (key === 'n') {
          e.preventDefault();
          openApp('likho');
          return;
        }
        if (key === 'c') {
          e.preventDefault();
          openApp('hisab');
          return;
        }
      }

      // Cmd shortcuts
      if (key === 'k') {
        e.preventDefault();
        setStartOpen((v) => !v);
        setQuickSettingsOpen(false);
        setNotificationsOpen(false);
      } else if (key === 'e' && !isTyping) {
        e.preventDefault();
        openApp('files');
      } else if (key === 'b' && !isTyping) {
        e.preventDefault();
        openApp('browser');
      } else if (key === ',') {
        e.preventDefault();
        openApp('jugaad');
      } else if (key === 'd' && !isTyping) {
        e.preventDefault();
        handleShowDesktop();
      } else if (key === 'w' && activeWindowId && !isTyping) {
        e.preventDefault();
        closeWindow(activeWindowId);
      } else if (key === 'm' && activeWindowId && !isTyping) {
        e.preventDefault();
        minimizeWindow(activeWindowId);
      } else if (key === 'a' && !isTyping && !activeWindowId) {
        e.preventDefault();
        setSelectedDesktopApps(new Set(APP_LIST.filter((a) => a.showOnDesktop).map((a) => a.id)));
      } else if (key === 'r' && !isTyping && !activeWindowId) {
        e.preventDefault();
        pushNotification('Taza Ho Gaya', 'Desktop refresh ho gaya hai.', 'KHIDKI OS');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    stage,
    activeWindowId,
    openApp,
    closeWindow,
    minimizeWindow,
    toggleMaximize,
    snapWindow,
    handleShowDesktop,
    pushNotification,
  ]);

  const handleDesktopContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    closeAllFlyouts();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: 'Desktop Taza Karo', shortcut: 'Cmd+R', onClick: () => pushNotification('Taza Ho Gaya', 'Desktop refresh ho gaya hai.', 'KHIDKI OS') },
        { label: 'Sab Icons Chuno', shortcut: 'Cmd+A', onClick: () => setSelectedDesktopApps(new Set(APP_LIST.filter((a) => a.showOnDesktop).map((a) => a.id))) },
        { label: 'Naya Note Likho', shortcut: 'Cmd+Shift+N', onClick: () => openApp('likho') },
        { label: 'Files Kholo', shortcut: 'Cmd+E', onClick: () => openApp('files') },
        { divider: true, label: '' },
        {
          label: settings.theme === 'dark' ? 'Ujala Mode (Light)' : 'Andhera Mode (Dark)',
          onClick: () =>
            updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' }),
        },
        {
          label: 'Wallpaper Badlo',
          onClick: () => openApp('jugaad', { section: 'personalize' }),
        },
        { label: 'Shortcut Keys (MacBook)', shortcut: 'F1', onClick: () => openApp('jugaad', { section: 'shortcuts' }) },
        { label: 'Jugaad (Settings)', shortcut: 'Cmd+,', onClick: () => openApp('jugaad') },
        { divider: true, label: '' },
        { label: 'Command Kholo', shortcut: 'Cmd+Shift+T', onClick: () => openApp('command') },
        {
          label: 'Hamare Baare Mein',
          onClick: () => openApp('jugaad', { section: 'about' }),
        },
      ],
    });
  };

  const handleDesktopMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    closeAllFlyouts();
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
      setSelectedDesktopApps(new Set());
    }
    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;

    const onMove = (ev: MouseEvent) => {
      if (!moved && Math.abs(ev.clientX - startX) < 5 && Math.abs(ev.clientY - startY) < 5) return;
      moved = true;
      const rect = {
        left: Math.min(startX, ev.clientX),
        top: Math.min(startY, ev.clientY),
        right: Math.max(startX, ev.clientX),
        bottom: Math.max(startY, ev.clientY),
      };
      setMarquee({ x1: startX, y1: startY, x2: ev.clientX, y2: ev.clientY });

      const hits = new Set<AppId>();
      APP_LIST.filter((a) => a.showOnDesktop).forEach((app) => {
        const el = desktopIconRefs.current[app.id];
        if (!el) return;
        const r = el.getBoundingClientRect();
        const overlap =
          r.left < rect.right &&
          r.right > rect.left &&
          r.top < rect.bottom &&
          r.bottom > rect.top;
        if (overlap) hits.add(app.id);
      });
      setSelectedDesktopApps(hits);
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      setMarquee(null);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleIconMouseDown = (e: React.MouseEvent, appId: AppId) => {
    e.stopPropagation();
    closeAllFlyouts();
    const visibleApps = APP_LIST.filter((a) => a.showOnDesktop);
    if (e.shiftKey && lastDesktopAnchor) {
      const i1 = visibleApps.findIndex((a) => a.id === lastDesktopAnchor);
      const i2 = visibleApps.findIndex((a) => a.id === appId);
      if (i1 !== -1 && i2 !== -1) {
        const [from, to] = i1 < i2 ? [i1, i2] : [i2, i1];
        const next = new Set(e.metaKey || e.ctrlKey ? selectedDesktopApps : []);
        for (let i = from; i <= to; i++) next.add(visibleApps[i].id);
        setSelectedDesktopApps(next);
        return;
      }
    }
    if (e.metaKey || e.ctrlKey) {
      const next = new Set(selectedDesktopApps);
      if (next.has(appId)) next.delete(appId);
      else next.add(appId);
      setSelectedDesktopApps(next);
      setLastDesktopAnchor(appId);
    } else if (!selectedDesktopApps.has(appId)) {
      setSelectedDesktopApps(new Set([appId]));
      setLastDesktopAnchor(appId);
    }
  };

  const handleIconContextMenu = (e: React.MouseEvent, appId: AppId) => {
    e.preventDefault();
    e.stopPropagation();
    const currentSet = selectedDesktopApps.has(appId)
      ? selectedDesktopApps
      : new Set<AppId>([appId]);
    setSelectedDesktopApps(currentSet);
    closeAllFlyouts();
    if (currentSet.size > 1) {
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        items: [
          {
            label: `${currentSet.size} Apps Kholo`,
            onClick: () => currentSet.forEach((id) => openApp(id)),
          },
          {
            label: 'Selection Saaf Karo',
            onClick: () => setSelectedDesktopApps(new Set()),
          },
        ],
      });
    } else {
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        items: [
          { label: `${KHIDKI_APPS[appId].name} Kholo`, onClick: () => openApp(appId) },
          { divider: true, label: '' },
          {
            label: 'Jugaad mein Dekho',
            onClick: () => openApp('jugaad', { section: 'about' }),
          },
        ],
      });
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderAppContent = (win: WindowState) => {
    switch (win.appId) {
      case 'files':
        return (
          <FilesApp
            initialPath={win.launchPayload?.initialPath as string | undefined}
            onOpenKachra={() => openApp('kachra')}
            onOpenYaadein={() => openApp('yaadein')}
            onNotify={pushNotification}
          />
        );
      case 'browser':
        return <BrowserApp />;
      case 'hisab':
        return <HisabApp />;
      case 'tasveer':
        return (
          <TasveerApp
            onOpenYaadein={() => openApp('yaadein')}
            onNotify={pushNotification}
          />
        );
      case 'yaadein':
        return (
          <YaadeinApp
            onSetWallpaper={(dataUrl, name) => {
              updateSettings({ customWallpaperPath: dataUrl });
              pushNotification('Wallpaper Badal Gaya', `"${name}" ab aapka wallpaper hai.`, 'Yaadein');
            }}
            onNotify={pushNotification}
          />
        );
      case 'likho':
        return <LikhoApp onNotify={pushNotification} />;
      case 'command':
        return (
          <CommandApp
            settings={settings}
            onUpdateSettings={updateSettings}
            onOpenApp={(id) => openApp(id)}
          />
        );
      case 'jugaad':
        return (
          <JugaadApp
            settings={settings}
            initialSection={win.launchPayload?.section as string | undefined}
            onUpdateSettings={updateSettings}
            onNotify={pushNotification}
          />
        );
      case 'kachra':
        return <KachraApp onNotify={pushNotification} />;
    }
  };

  const handleShutdown = () => khidkiService.system.shutdown();
  const handleRestart = () => khidkiService.system.restart();

  const snapRect = previewSnap !== 'none' ? getSnapBounds(previewSnap) : null;

  if (stage === 'boot') {
    return <BootScreen onComplete={() => setStage('login')} />;
  }

  if (stage === 'login') {
    return (
      <LoginScreen
        settings={settings}
        wallpaperStyle={wallpaperStyle}
        onUnlock={() => setStage('desktop')}
        onShutdown={handleShutdown}
        onRestart={handleRestart}
      />
    );
  }

  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none"
      style={wallpaperStyle}
      onMouseDown={handleDesktopMouseDown}
      onContextMenu={handleDesktopContextMenu}
    >
      {/* Subtle Night Light overlay */}
      {settings.nightMode && (
        <div className="pointer-events-none fixed inset-0 z-[950] bg-amber-500/15 mix-blend-multiply" />
      )}

      {/* Brightness overlay */}
      {settings.brightness < 100 && (
        <div
          className="pointer-events-none fixed inset-0 z-[960] bg-black"
          style={{ opacity: ((100 - settings.brightness) / 100) * 0.55 }}
        />
      )}

      {/* Subtle watermark on wallpaper */}
      <div className="pointer-events-none fixed bottom-16 right-6 z-0 text-right opacity-45">
        <div className="text-xs font-semibold tracking-[0.22em] text-white/90 desktop-icon-shadow">
          KHIDKI OS
        </div>
        <div className="text-[10px] text-white/75 desktop-icon-shadow">
          Apni Duniya, Apni Khidki
        </div>
      </div>

      {/* Desktop Shortcuts (Windows 11 proportions + multi-select) */}
      <div className="relative z-10 grid h-[calc(100vh-48px)] w-fit grid-flow-col grid-rows-7 gap-1 p-2.5">
        {APP_LIST.filter((a) => a.showOnDesktop).map((app) => {
          const isSelected = selectedDesktopApps.has(app.id);
          return (
            <button
              key={app.id}
              ref={(el) => {
                desktopIconRefs.current[app.id] = el;
              }}
              onMouseDown={(e) => handleIconMouseDown(e, app.id)}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openApp(app.id);
              }}
              onContextMenu={(e) => handleIconContextMenu(e, app.id)}
              className={`group flex h-[84px] w-[78px] flex-col items-center justify-center gap-1 rounded-[4px] border px-1 py-1.5 text-center transition ${
                isSelected
                  ? 'border-[#60cdff]/80 bg-[#0078d4]/35'
                  : 'border-transparent hover:border-white/20 hover:bg-white/[0.12]'
              }`}
            >
              <AppIcon
                appId={app.id}
                size={42}
                className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:scale-[1.03]"
              />
              <span className="line-clamp-2 text-[11px] font-normal leading-tight text-white desktop-icon-shadow">
                {app.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Rubber-band (Marquee) Multi-Select Box */}
      {marquee && (
        <div
          className="pointer-events-none fixed z-[500] border border-[#60cdff] bg-[#0078d4]/25"
          style={{
            left: Math.min(marquee.x1, marquee.x2),
            top: Math.min(marquee.y1, marquee.y2),
            width: Math.abs(marquee.x2 - marquee.x1),
            height: Math.abs(marquee.y2 - marquee.y1),
          }}
        />
      )}

      {/* Live Snap Preview Ghost */}
      {snapRect && (
        <div
          className="snap-ghost pointer-events-none fixed z-[800] rounded-xl transition-all duration-100"
          style={{
            left: snapRect.x + 6,
            top: snapRect.y + 6,
            width: snapRect.width - 12,
            height: snapRect.height - 12,
          }}
        />
      )}

      {/* Windows Layer */}
      {windows.map((win) => (
        <WindowFrame
          key={win.id}
          win={win}
          isActive={win.id === activeWindowId}
          animationsEnabled={settings.animationsEnabled}
          onFocus={() => focusWindow(win.id)}
          onClose={() => closeWindow(win.id)}
          onMinimize={() => minimizeWindow(win.id)}
          onToggleMaximize={() => toggleMaximize(win.id)}
          onUpdateBounds={(bounds) => updateWindowBounds(win.id, bounds)}
          onSnap={(zone) => snapWindow(win.id, zone)}
          onPreviewSnap={setPreviewSnap}
        >
          {renderAppContent(win)}
        </WindowFrame>
      ))}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-16 right-4 z-[940] w-72 rounded-xl border border-slate-300/60 p-3.5 shadow-win-flyout mica-surface animate-flyout-up dark:border-white/15">
          <div className="text-xs font-semibold text-slate-900 dark:text-white">
            {toast.title}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            {toast.message}
          </div>
        </div>
      )}

      {/* Start Menu (Shuru) */}
      {startOpen && (
        <StartMenu
          settings={settings}
          onOpenApp={openApp}
          onLock={() => setStage('login')}
          onShutdown={handleShutdown}
          onRestart={handleRestart}
          onClose={() => setStartOpen(false)}
        />
      )}

      {/* Quick Settings */}
      {quickSettingsOpen && (
        <QuickSettings
          settings={settings}
          onUpdateSettings={updateSettings}
          onOpenJugaad={() => openApp('jugaad')}
          onClose={() => setQuickSettingsOpen(false)}
        />
      )}

      {/* Notification Center */}
      {notificationsOpen && (
        <NotificationCenter
          notifications={notifications}
          onDismiss={(id) => {
            setNotifications((prev) => {
              const next = prev.filter((n) => n.id !== id);
              khidkiService.notifications.saveAll(next);
              return next;
            });
          }}
          onClearAll={() => {
            setNotifications([]);
            khidkiService.notifications.saveAll([]);
          }}
          onMarkAllRead={() => {
            setNotifications((prev) => {
              const next = prev.map((n) => ({ ...n, read: true }));
              khidkiService.notifications.saveAll(next);
              return next;
            });
          }}
        />
      )}

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={() => setContextMenu(null)}
        />
      )}

      {/* Taskbar */}
      <Taskbar
        settings={settings}
        windows={windows}
        activeWindowId={activeWindowId}
        startOpen={startOpen}
        quickSettingsOpen={quickSettingsOpen}
        notificationsOpen={notificationsOpen}
        unreadCount={unreadCount}
        onToggleStart={() => {
          setStartOpen((v) => !v);
          setQuickSettingsOpen(false);
          setNotificationsOpen(false);
        }}
        onToggleQuickSettings={() => {
          setQuickSettingsOpen((v) => !v);
          setStartOpen(false);
          setNotificationsOpen(false);
        }}
        onToggleNotifications={() => {
          setNotificationsOpen((v) => !v);
          setStartOpen(false);
          setQuickSettingsOpen(false);
        }}
        onTaskbarAppClick={handleTaskbarAppClick}
        onOpenSearch={() => {
          setStartOpen(true);
          setQuickSettingsOpen(false);
          setNotificationsOpen(false);
        }}
        onShowDesktop={handleShowDesktop}
      />
    </div>
  );
}
