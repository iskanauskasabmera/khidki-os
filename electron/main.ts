import { app, BrowserWindow, ipcMain, session } from 'electron';
import fs from 'fs';
import path from 'path';
import os from 'os';

const APP_NAME = 'KHIDKI OS';
const KHIDKI_ROOT = path.join(os.homedir(), 'Library', 'Application Support', 'KHIDKI-OS');

const REQUIRED_DIRS = [
  'System',
  'Users/Default/Desktop',
  'Users/Default/Documents',
  'Users/Default/Downloads',
  'Users/Default/Pictures',
  'Users/Default/Videos',
  'Database',
  'Logs',
];

const DB_DIR = path.join(KHIDKI_ROOT, 'Database');
const LOGS_DIR = path.join(KHIDKI_ROOT, 'Logs');
const SETTINGS_FILE = path.join(DB_DIR, 'settings.json');
const NOTES_FILE = path.join(DB_DIR, 'notes.json');
const TRASH_FILE = path.join(DB_DIR, 'trash.json');
const NOTIFICATIONS_FILE = path.join(DB_DIR, 'notifications.json');
const LOG_FILE = path.join(LOGS_DIR, 'khidki-system.log');

let mainWindow: BrowserWindow | null = null;

function writeLog(level: 'INFO' | 'WARN' | 'ERROR', message: string): void {
  try {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
    const entry = `[${new Date().toISOString()}] [${level}] ${message}\n`;
    fs.appendFileSync(LOG_FILE, entry, 'utf8');
  } catch {
    // Ignore log write failures so app stays responsive
  }
}

function resolveSafePath(relativePath: string): string {
  const cleaned = relativePath.replace(/^\/+/, '').replace(/\\/g, '/');
  const resolved = path.resolve(KHIDKI_ROOT, cleaned);
  const rootWithSep = KHIDKI_ROOT.endsWith(path.sep) ? KHIDKI_ROOT : KHIDKI_ROOT + path.sep;
  if (resolved !== KHIDKI_ROOT && !resolved.startsWith(rootWithSep)) {
    throw new Error('Access denied: Path KHIDKI-OS ke bahar hai.');
  }
  return resolved;
}

function toRelativeKhidkiPath(fullPath: string): string {
  const rel = path.relative(KHIDKI_ROOT, fullPath);
  return rel.split(path.sep).join('/');
}

function createSampleSvgPhoto(title: string, subtitle: string, c1: string, c2: string, c3: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="55%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c3}"/>
    </linearGradient>
    <radialGradient id="sun" cx="72%" cy="28%" r="40%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="750" fill="url(#bg)"/>
  <circle cx="860" cy="210" r="260" fill="url(#sun)"/>
  <path d="M0 540 Q300 420 620 520 T1200 470 L1200 750 L0 750 Z" fill="rgba(255,255,255,0.14)"/>
  <path d="M0 600 Q360 500 760 610 T1200 540 L1200 750 L0 750 Z" fill="rgba(10,18,35,0.22)"/>
  <g transform="translate(80, 560)">
    <text x="0" y="0" fill="#ffffff" font-family="Segoe UI, system-ui, sans-serif" font-size="44" font-weight="700">${title}</text>
    <text x="0" y="42" fill="rgba(255,255,255,0.84)" font-family="Segoe UI, system-ui, sans-serif" font-size="22">${subtitle}</text>
  </g>
</svg>`;
}

function defaultSettings() {
  return {
    theme: 'dark',
    accentColor: '#0078d4',
    wallpaperId: 'khidki-dusk',
    customWallpaperPath: null as string | null,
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
}

function defaultNotes() {
  const now = new Date().toISOString();
  return [
    {
      id: 'note-welcome',
      title: 'KHIDKI OS mein Swagat Hai',
      content:
        'Namaste!\n\nYeh aapka apna KHIDKI OS hai — "Apni Duniya, Apni Khidki".\n\nKuch khaas cheezein:\n- Shuru menu se sabhi apps kholen\n- Dhoondo bar se turant search karein\n- Jugaad mein theme aur wallpaper badlein\n- Hisab, Tasveer, Yaadein aur Command sab ready hain!\n\nMast kaam karo!',
      color: 'blue',
      pinned: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'note-tasks',
      title: 'Aaj ke Kaam',
      content:
        '- KHIDKI desktop wallpaper try karna\n- Tasveer app se ek mast photo lena\n- Command terminal mein "help" chala kar dekhna\n- Likho mein apni planning save karna',
      color: 'amber',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function defaultNotifications() {
  return [
    {
      id: 'notif-welcome',
      title: 'KHIDKI OS Taiyaar Hai',
      message: 'Apni Duniya, Apni Khidki — sabhi apps aur files surakshit load ho gayi hain.',
      app: 'System',
      time: new Date().toISOString(),
      read: false,
    },
    {
      id: 'notif-storage',
      title: 'Storage Surakshit Hai',
      message: 'KHIDKI-OS folder ~/Library/Application Support/KHIDKI-OS/ mein set ho gaya hai.',
      app: 'Files',
      time: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      read: false,
    },
  ];
}

function initializeKhidkiFilesystem(): void {
  fs.mkdirSync(KHIDKI_ROOT, { recursive: true });
  for (const dir of REQUIRED_DIRS) {
    fs.mkdirSync(path.join(KHIDKI_ROOT, dir), { recursive: true });
  }

  // System manifest
  const manifestPath = path.join(KHIDKI_ROOT, 'System', 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    fs.writeFileSync(
      manifestPath,
      JSON.stringify(
        {
          osName: 'KHIDKI',
          displayName: 'KHIDKI OS',
          tagline: 'Apni Duniya, Apni Khidki',
          version: '1.0.0',
          language: 'Hinglish',
          createdAt: new Date().toISOString(),
        },
        null,
        2
      ),
      'utf8'
    );
  }

  // Seed friendly files
  const desktopNote = path.join(KHIDKI_ROOT, 'Users/Default/Desktop/Namaste.txt');
  if (!fs.existsSync(desktopNote)) {
    fs.writeFileSync(
      desktopNote,
      'Namaste! KHIDKI OS mein aapka swagat hai.\n\nTagline: Apni Duniya, Apni Khidki\nYeh file aapke KHIDKI-OS/Users/Default/Desktop/ folder mein saved hai.\n',
      'utf8'
    );
  }

  const guidePath = path.join(KHIDKI_ROOT, 'Users/Default/Documents/KHIDKI_Guide.txt');
  if (!fs.existsSync(guidePath)) {
    fs.writeFileSync(
      guidePath,
      [
        '=== KHIDKI OS — Chhoti Si Guide ===',
        '',
        'Shuru    -> Start Menu',
        'Dhoondo  -> Search',
        'Jugaad   -> System Settings',
        'Hisab    -> Calculator',
        'Tasveer  -> Camera',
        'Yaadein  -> Photos Gallery',
        'Likho    -> Notes App',
        'Command  -> Custom Terminal',
        'Kachra   -> Recycle Bin',
        'Kagaz    -> Documents',
        'Utaaro   -> Downloads',
        'Tasveerein -> Pictures',
        '',
        'Apni Duniya, Apni Khidki!',
      ].join('\n'),
      'utf8'
    );
  }

  const readmeDownload = path.join(KHIDKI_ROOT, 'Users/Default/Downloads/Sample_Notes.txt');
  if (!fs.existsSync(readmeDownload)) {
    fs.writeFileSync(
      readmeDownload,
      'Utaaro (Downloads) folder taiyaar hai. Yahan aapki sabhi downloaded files save hongi.\n',
      'utf8'
    );
  }

  // Seed sample gallery images in Pictures
  const samples = [
    {
      name: 'Subah_Ki_Khidki.svg',
      content: createSampleSvgPhoto(
        'Subah Ki Khidki',
        'KHIDKI OS Original Artwork — Savera Collection',
        '#ff8a4c',
        '#f59e0b',
        '#1e3a8a'
      ),
    },
    {
      name: 'Neela_Aasmaan.svg',
      content: createSampleSvgPhoto(
        'Neela Aasmaan',
        'KHIDKI OS Original Artwork — Aasmaan Collection',
        '#0ea5e9',
        '#2563eb',
        '#1e1b4b'
      ),
    },
    {
      name: 'Shaam_Ka_Rang.svg',
      content: createSampleSvgPhoto(
        'Shaam Ka Rang',
        'KHIDKI OS Original Artwork — Sandhya Collection',
        '#7c3aed',
        '#db2777',
        '#0f172a'
      ),
    },
  ];

  for (const sample of samples) {
    const filePath = path.join(KHIDKI_ROOT, 'Users/Default/Pictures', sample.name);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, sample.content, 'utf8');
    }
  }

  if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings(), null, 2), 'utf8');
  }
  if (!fs.existsSync(NOTES_FILE)) {
    fs.writeFileSync(NOTES_FILE, JSON.stringify(defaultNotes(), null, 2), 'utf8');
  }
  if (!fs.existsSync(TRASH_FILE)) {
    fs.writeFileSync(TRASH_FILE, JSON.stringify([], null, 2), 'utf8');
  }
  if (!fs.existsSync(NOTIFICATIONS_FILE)) {
    fs.writeFileSync(NOTIFICATIONS_FILE, JSON.stringify(defaultNotifications(), null, 2), 'utf8');
  }

  writeLog('INFO', 'KHIDKI OS filesystem initialized successfully at ' + KHIDKI_ROOT);
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch (err) {
    writeLog('ERROR', `Failed to read JSON ${filePath}: ${String(err)}`);
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const map: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.bmp': 'image/bmp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.txt': 'text/plain',
    '.md': 'text/markdown',
    '.json': 'application/json',
  };
  return map[ext] || 'application/octet-stream';
}

function getDirSize(dirPath: string): number {
  let total = 0;
  if (!fs.existsSync(dirPath)) return 0;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    try {
      if (entry.isDirectory()) {
        total += getDirSize(full);
      } else {
        total += fs.statSync(full).size;
      }
    } catch {
      // skip inaccessible
    }
  }
  return total;
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: APP_NAME,
    backgroundColor: '#0b1220',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true,
      spellcheck: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers(): void {
  // System info
  ipcMain.handle('system:getInfo', () => {
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const khidkiBytes = getDirSize(KHIDKI_ROOT);
    return {
      osName: 'KHIDKI OS',
      tagline: 'Apni Duniya, Apni Khidki',
      version: '1.0.0',
      buildNumber: '2026.12.29',
      hostPlatform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
      cpuModel: cpus[0]?.model || 'KHIDKI Virtual Processor',
      cpuCores: cpus.length || 4,
      totalMemoryBytes: totalMem,
      freeMemoryBytes: freeMem,
      usedMemoryBytes: totalMem - freeMem,
      uptimeSeconds: os.uptime(),
      khidkiRoot: KHIDKI_ROOT,
      khidkiStorageUsedBytes: khidkiBytes,
      khidkiStorageQuotaBytes: 10 * 1024 * 1024 * 1024, // 10 GB virtual display quota
      nodeVersion: process.versions.node,
      electronVersion: process.versions.electron,
    };
  });

  ipcMain.handle('system:shutdown', () => {
    writeLog('INFO', 'User initiated Band Karo (Shutdown)');
    app.quit();
  });

  ipcMain.handle('system:restart', () => {
    writeLog('INFO', 'User initiated Dobara Chalu (Restart)');
    app.relaunch();
    app.exit(0);
  });

  ipcMain.handle('system:log', (_e, level: 'INFO' | 'WARN' | 'ERROR', msg: string) => {
    writeLog(level, msg);
  });

  ipcMain.handle('system:getLogs', () => {
    try {
      if (!fs.existsSync(LOG_FILE)) return '';
      const content = fs.readFileSync(LOG_FILE, 'utf8');
      const lines = content.split('\n');
      return lines.slice(-150).join('\n');
    } catch {
      return '';
    }
  });

  // Settings
  ipcMain.handle('settings:get', () => {
    return { ...defaultSettings(), ...readJsonFile(SETTINGS_FILE, {}) };
  });

  ipcMain.handle('settings:save', (_e, patch: Record<string, unknown>) => {
    const current = { ...defaultSettings(), ...readJsonFile(SETTINGS_FILE, {}) };
    const next = { ...current, ...patch };
    writeJsonFile(SETTINGS_FILE, next);
    writeLog('INFO', `Settings updated: ${Object.keys(patch).join(', ')}`);
    return next;
  });

  // Notes (Likho)
  ipcMain.handle('notes:getAll', () => readJsonFile(NOTES_FILE, defaultNotes()));
  ipcMain.handle('notes:saveAll', (_e, notes: unknown[]) => {
    writeJsonFile(NOTES_FILE, notes);
    return true;
  });

  // Notifications
  ipcMain.handle('notifications:getAll', () => readJsonFile(NOTIFICATIONS_FILE, defaultNotifications()));
  ipcMain.handle('notifications:saveAll', (_e, list: unknown[]) => {
    writeJsonFile(NOTIFICATIONS_FILE, list);
    return true;
  });

  // Filesystem
  ipcMain.handle('fs:list', (_e, relPath = '') => {
    const target = resolveSafePath(relPath);
    if (!fs.existsSync(target)) {
      return [];
    }
    const entries = fs.readdirSync(target, { withFileTypes: true });
    return entries
      .filter((entry) => !entry.name.startsWith('.DS_Store'))
      .map((entry) => {
        const full = path.join(target, entry.name);
        const stat = fs.statSync(full);
        return {
          name: entry.name,
          path: toRelativeKhidkiPath(full),
          isDirectory: entry.isDirectory(),
          size: entry.isDirectory() ? 0 : stat.size,
          modifiedAt: stat.mtime.toISOString(),
          createdAt: stat.birthtime.toISOString(),
          extension: entry.isDirectory() ? '' : path.extname(entry.name).toLowerCase(),
        };
      })
      .sort((a, b) => {
        if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
  });

  ipcMain.handle('fs:readText', (_e, relPath: string) => {
    const target = resolveSafePath(relPath);
    return fs.readFileSync(target, 'utf8');
  });

  ipcMain.handle('fs:writeText', (_e, relPath: string, content: string) => {
    const target = resolveSafePath(relPath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content, 'utf8');
    writeLog('INFO', `Saved file: ${relPath}`);
    return true;
  });

  ipcMain.handle('fs:writeBase64', (_e, relPath: string, base64Data: string) => {
    const target = resolveSafePath(relPath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const stripped = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    fs.writeFileSync(target, Buffer.from(stripped, 'base64'));
    writeLog('INFO', `Saved media file: ${relPath}`);
    return { path: toRelativeKhidkiPath(target) };
  });

  ipcMain.handle('fs:readDataUrl', (_e, relPath: string) => {
    const target = resolveSafePath(relPath);
    const mime = getMimeType(target);
    const buffer = fs.readFileSync(target);
    return `data:${mime};base64,${buffer.toString('base64')}`;
  });

  ipcMain.handle('fs:mkdir', (_e, relPath: string) => {
    const target = resolveSafePath(relPath);
    fs.mkdirSync(target, { recursive: true });
    writeLog('INFO', `Created folder: ${relPath}`);
    return true;
  });

  ipcMain.handle('fs:rename', (_e, oldRelPath: string, newRelPath: string) => {
    const oldTarget = resolveSafePath(oldRelPath);
    const newTarget = resolveSafePath(newRelPath);
    fs.renameSync(oldTarget, newTarget);
    writeLog('INFO', `Renamed ${oldRelPath} -> ${newRelPath}`);
    return true;
  });

  ipcMain.handle('fs:moveToTrash', (_e, relPath: string) => {
    const target = resolveSafePath(relPath);
    if (!fs.existsSync(target)) return false;
    const trashStore = path.join(KHIDKI_ROOT, 'System', '.kachra');
    fs.mkdirSync(trashStore, { recursive: true });
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const originalName = path.basename(target);
    const storedName = `${id}__${originalName}`;
    const dest = path.join(trashStore, storedName);
    const isDirectory = fs.statSync(target).isDirectory();
    fs.renameSync(target, dest);

    const trashList = readJsonFile<Array<Record<string, unknown>>>(TRASH_FILE, []);
    trashList.unshift({
      id,
      name: originalName,
      originalPath: toRelativeKhidkiPath(target),
      storedPath: toRelativeKhidkiPath(dest),
      isDirectory,
      deletedAt: new Date().toISOString(),
    });
    writeJsonFile(TRASH_FILE, trashList);
    writeLog('INFO', `Moved to Kachra: ${relPath}`);
    return true;
  });

  ipcMain.handle('trash:list', () => {
    return readJsonFile(TRASH_FILE, []);
  });

  ipcMain.handle('trash:restore', (_e, id: string) => {
    const trashList = readJsonFile<Array<{ id: string; originalPath: string; storedPath: string }>>(TRASH_FILE, []);
    const item = trashList.find((x) => x.id === id);
    if (!item) return false;
    const src = resolveSafePath(item.storedPath);
    const dest = resolveSafePath(item.originalPath);
    if (fs.existsSync(src)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.renameSync(src, dest);
    }
    writeJsonFile(
      TRASH_FILE,
      trashList.filter((x) => x.id !== id)
    );
    writeLog('INFO', `Restored from Kachra: ${item.originalPath}`);
    return true;
  });

  ipcMain.handle('trash:deletePermanent', (_e, id: string) => {
    const trashList = readJsonFile<Array<{ id: string; storedPath: string }>>(TRASH_FILE, []);
    const item = trashList.find((x) => x.id === id);
    if (!item) return false;
    const src = resolveSafePath(item.storedPath);
    if (fs.existsSync(src)) {
      fs.rmSync(src, { recursive: true, force: true });
    }
    writeJsonFile(
      TRASH_FILE,
      trashList.filter((x) => x.id !== id)
    );
    writeLog('INFO', `Permanently deleted from Kachra: ${id}`);
    return true;
  });

  ipcMain.handle('trash:empty', () => {
    const trashList = readJsonFile<Array<{ id: string; storedPath: string }>>(TRASH_FILE, []);
    for (const item of trashList) {
      try {
        const src = resolveSafePath(item.storedPath);
        if (fs.existsSync(src)) fs.rmSync(src, { recursive: true, force: true });
      } catch {
        // skip
      }
    }
    writeJsonFile(TRASH_FILE, []);
    writeLog('INFO', 'Kachra emptied');
    return true;
  });

  ipcMain.handle('fs:exists', (_e, relPath: string) => {
    try {
      return fs.existsSync(resolveSafePath(relPath));
    } catch {
      return false;
    }
  });

  ipcMain.handle('fs:search', (_e, query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ name: string; path: string; isDirectory: boolean; size: number; extension: string }> = [];
    const walk = (dir: string, depth: number) => {
      if (depth > 5 || results.length > 40) return;
      if (!fs.existsSync(dir)) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        const full = path.join(dir, entry.name);
        if (entry.name.toLowerCase().includes(q)) {
          let size = 0;
          try {
            if (!entry.isDirectory()) size = fs.statSync(full).size;
          } catch {
            // ignore
          }
          results.push({
            name: entry.name,
            path: toRelativeKhidkiPath(full),
            isDirectory: entry.isDirectory(),
            size,
            extension: entry.isDirectory() ? '' : path.extname(entry.name).toLowerCase(),
          });
        }
        if (entry.isDirectory()) {
          walk(full, depth + 1);
        }
      }
    };
    walk(path.join(KHIDKI_ROOT, 'Users/Default'), 0);
    return results;
  });
}

app.whenReady().then(() => {
  initializeKhidkiFilesystem();
  registerIpcHandlers();

  // Grant camera/audio permissions for Tasveer app inside KHIDKI OS
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'media' || permission === 'clipboard-read') {
      callback(true);
    } else {
      callback(false);
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
