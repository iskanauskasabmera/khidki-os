export type AppId =
  | 'files'
  | 'browser'
  | 'hisab'
  | 'tasveer'
  | 'yaadein'
  | 'likho'
  | 'command'
  | 'jugaad'
  | 'kachra';

export type ScreenStage = 'boot' | 'login' | 'desktop';

export type SnapZone =
  | 'none'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'maximized';

export interface KhidkiSettings {
  theme: 'light' | 'dark';
  accentColor: string;
  wallpaperId: string;
  customWallpaperPath: string | null;
  userName: string;
  userFullName: string;
  userRole: string;
  pin: string;
  wifiEnabled: boolean;
  wifiName: string;
  bluetoothEnabled: boolean;
  nightMode: boolean;
  focusAssist: boolean;
  volume: number;
  brightness: number;
  animationsEnabled: boolean;
  soundEnabled: boolean;
  taskbarAlign: 'center' | 'left';
  autoLockMinutes: number;
  systemName: string;
  version: string;
  buildNumber: string;
  tagline: string;
}

export interface SystemInfo {
  osName: string;
  tagline: string;
  version: string;
  buildNumber: string;
  hostPlatform: string;
  arch: string;
  hostname: string;
  cpuModel: string;
  cpuCores: number;
  totalMemoryBytes: number;
  freeMemoryBytes: number;
  usedMemoryBytes: number;
  uptimeSeconds: number;
  khidkiRoot: string;
  khidkiStorageUsedBytes: number;
  khidkiStorageQuotaBytes: number;
  nodeVersion: string;
  electronVersion: string;
}

export interface FsEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  size: number;
  modifiedAt: string;
  createdAt?: string;
  extension: string;
}

export interface TrashItem {
  id: string;
  name: string;
  originalPath: string;
  storedPath: string;
  isDirectory: boolean;
  deletedAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  color: 'blue' | 'amber' | 'emerald' | 'rose' | 'violet';
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  app: string;
  time: string;
  read: boolean;
}

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  snapZone: SnapZone;
  prevBounds?: { x: number; y: number; width: number; height: number };
  launchPayload?: Record<string, unknown>;
}

export interface AppDefinition {
  id: AppId;
  name: string;
  hinglishSubtitle: string;
  category: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
  pinnedOnTaskbar: boolean;
  pinnedOnStart: boolean;
  showOnDesktop: boolean;
  desktopOrder: number;
}

export interface ContextMenuItem {
  label: string;
  shortcut?: string;
  danger?: boolean;
  divider?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface KhidkiAPI {
  system: {
    getInfo: () => Promise<SystemInfo>;
    shutdown: () => Promise<void>;
    restart: () => Promise<void>;
    log: (level: 'INFO' | 'WARN' | 'ERROR', msg: string) => Promise<void>;
    getLogs: () => Promise<string>;
  };
  settings: {
    get: () => Promise<KhidkiSettings>;
    save: (patch: Partial<KhidkiSettings>) => Promise<KhidkiSettings>;
  };
  notes: {
    getAll: () => Promise<NoteItem[]>;
    saveAll: (notes: NoteItem[]) => Promise<boolean>;
  };
  notifications: {
    getAll: () => Promise<NotificationItem[]>;
    saveAll: (list: NotificationItem[]) => Promise<boolean>;
  };
  fs: {
    list: (relPath?: string) => Promise<FsEntry[]>;
    readText: (relPath: string) => Promise<string>;
    writeText: (relPath: string, content: string) => Promise<boolean>;
    writeBase64: (relPath: string, base64Data: string) => Promise<{ path: string }>;
    readDataUrl: (relPath: string) => Promise<string>;
    mkdir: (relPath: string) => Promise<boolean>;
    rename: (oldRelPath: string, newRelPath: string) => Promise<boolean>;
    moveToTrash: (relPath: string) => Promise<boolean>;
    exists: (relPath: string) => Promise<boolean>;
    search: (query: string) => Promise<FsEntry[]>;
  };
  trash: {
    list: () => Promise<TrashItem[]>;
    restore: (id: string) => Promise<boolean>;
    deletePermanent: (id: string) => Promise<boolean>;
    empty: () => Promise<boolean>;
  };
}

declare global {
  interface Window {
    khidkiAPI?: KhidkiAPI;
  }
}
