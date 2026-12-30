import {
  FsEntry,
  KhidkiAPI,
  KhidkiSettings,
  NoteItem,
  NotificationItem,
  SystemInfo,
  TrashItem,
} from '../types/khidki';

const DEFAULT_SETTINGS: KhidkiSettings = {
  theme: 'dark',
  accentColor: '#0078d4',
  wallpaperId: 'khidki-dusk',
  customWallpaperPath: null,
  userName: 'Aarav',
  userFullName: 'Aarav Sharma',
  userRole: 'Malik (Admin)',
  pin: '',
  wifiEnabled: true,
  wifiName: 'Ghar_WiFi_5G',
  bluetoothEnabled: true,
  nightMode: false,
  focusAssist: false,
  volume: 72,
  brightness: 88,
  animationsEnabled: true,
  soundEnabled: true,
  taskbarAlign: 'center',
  autoLockMinutes: 15,
  systemName: 'KHIDKI OS',
  version: '1.0.0',
  buildNumber: '2026.12.29',
  tagline: 'Apni Duniya, Apni Khidki',
};

const FALLBACK_INFO: SystemInfo = {
  osName: 'KHIDKI OS',
  tagline: 'Apni Duniya, Apni Khidki',
  version: '1.0.0',
  buildNumber: '2026.12.29',
  hostPlatform: 'darwin',
  arch: 'arm64',
  hostname: 'khidki-mac',
  cpuModel: 'KHIDKI Virtual Processor',
  cpuCores: 8,
  totalMemoryBytes: 16 * 1024 * 1024 * 1024,
  freeMemoryBytes: 8 * 1024 * 1024 * 1024,
  usedMemoryBytes: 8 * 1024 * 1024 * 1024,
  uptimeSeconds: 1840,
  khidkiRoot: '~/Library/Application Support/KHIDKI-OS',
  khidkiStorageUsedBytes: 142 * 1024,
  khidkiStorageQuotaBytes: 10 * 1024 * 1024 * 1024,
  nodeVersion: '24.x',
  electronVersion: '33.x',
};

const browserFallback: KhidkiAPI = {
  system: {
    getInfo: async () => FALLBACK_INFO,
    shutdown: async () => {
      window.location.reload();
    },
    restart: async () => {
      window.location.reload();
    },
    log: async () => {},
    getLogs: async () => '[INFO] Browser preview mode active.\n',
  },
  settings: {
    get: async () => {
      try {
        const raw = localStorage.getItem('khidki_settings');
        return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
      } catch {
        return DEFAULT_SETTINGS;
      }
    },
    save: async (patch) => {
      const curr = await browserFallback.settings.get();
      const next = { ...curr, ...patch };
      localStorage.setItem('khidki_settings', JSON.stringify(next));
      return next;
    },
  },
  notes: {
    getAll: async (): Promise<NoteItem[]> => {
      try {
        const raw = localStorage.getItem('khidki_notes');
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    },
    saveAll: async (notes) => {
      localStorage.setItem('khidki_notes', JSON.stringify(notes));
      return true;
    },
  },
  notifications: {
    getAll: async (): Promise<NotificationItem[]> => {
      try {
        const raw = localStorage.getItem('khidki_notifications');
        return raw
          ? JSON.parse(raw)
          : [
              {
                id: 'n1',
                title: 'KHIDKI OS Taiyaar Hai',
                message: 'Apni Duniya, Apni Khidki.',
                app: 'System',
                time: new Date().toISOString(),
                read: false,
              },
            ];
      } catch {
        return [];
      }
    },
    saveAll: async (list) => {
      localStorage.setItem('khidki_notifications', JSON.stringify(list));
      return true;
    },
  },
  fs: {
    list: async (): Promise<FsEntry[]> => [],
    readText: async () => '',
    writeText: async () => true,
    writeBase64: async (relPath) => ({ path: relPath }),
    readDataUrl: async () => '',
    mkdir: async () => true,
    rename: async () => true,
    moveToTrash: async () => true,
    exists: async () => false,
    search: async () => [],
  },
  trash: {
    list: async (): Promise<TrashItem[]> => [],
    restore: async () => true,
    deletePermanent: async () => true,
    empty: async () => true,
  },
};

export const khidkiService: KhidkiAPI =
  typeof window !== 'undefined' && window.khidkiAPI ? window.khidkiAPI : browserFallback;

export { DEFAULT_SETTINGS };
