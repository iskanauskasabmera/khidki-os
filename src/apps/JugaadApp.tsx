import React, { useEffect, useState } from 'react';
import {
  Bluetooth,
  Cpu,
  HardDrive,
  Info,
  Keyboard,
  Monitor,
  Palette,
  Terminal,
  User,
  Wifi,
  Check,
} from 'lucide-react';
import { KhidkiSettings, SystemInfo } from '../types/khidki';
import { ACCENT_COLORS, KHIDKI_WALLPAPERS } from '../constants/wallpapers';
import { KhidkiLogo } from '../components/KhidkiIcons';
import { khidkiService } from '../services/khidkiService';
import { formatBytes, formatUptime } from '../utils/format';

type SectionId = 'system' | 'personalize' | 'network' | 'accounts' | 'storage' | 'shortcuts' | 'about';

interface JugaadAppProps {
  settings: KhidkiSettings;
  initialSection?: string;
  onUpdateSettings: (patch: Partial<KhidkiSettings>) => void;
  onNotify: (title: string, message: string, app?: string) => void;
}

const SECTIONS: Array<{ id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'system', label: 'System', icon: Monitor },
  { id: 'personalize', label: 'Rang aur Wallpaper', icon: Palette },
  { id: 'network', label: 'Wi-Fi aur Bluetooth', icon: Wifi },
  { id: 'accounts', label: 'User Profile', icon: User },
  { id: 'storage', label: 'Storage', icon: HardDrive },
  { id: 'shortcuts', label: 'Shortcut Keys', icon: Keyboard },
  { id: 'about', label: 'Hamare Baare Mein', icon: Info },
];

export const JugaadApp: React.FC<JugaadAppProps> = ({
  settings,
  initialSection,
  onUpdateSettings,
  onNotify,
}) => {
  const [section, setSection] = useState<SectionId>(
    (SECTIONS.some((s) => s.id === initialSection) ? initialSection : 'system') as SectionId
  );
  const [sysInfo, setSysInfo] = useState<SystemInfo | null>(null);
  const [logs, setLogs] = useState('');
  const [showLogs, setShowLogs] = useState(false);
  const [nameDraft, setNameDraft] = useState(settings.userFullName);
  const [pinDraft, setPinDraft] = useState(settings.pin);

  useEffect(() => {
    khidkiService.system.getInfo().then(setSysInfo);
  }, [section]);

  const toggleLogs = async () => {
    if (!showLogs) {
      const content = await khidkiService.system.getLogs();
      setLogs(content);
    }
    setShowLogs((v) => !v);
  };

  const ramUsedPct = sysInfo
    ? Math.round((sysInfo.usedMemoryBytes / Math.max(1, sysInfo.totalMemoryBytes)) * 100)
    : 48;

  const storagePct = sysInfo
    ? Math.max(
        2,
        Math.round((sysInfo.khidkiStorageUsedBytes / Math.max(1, sysInfo.khidkiStorageQuotaBytes)) * 100)
      )
    : 4;

  return (
    <div className="flex h-full w-full overflow-hidden text-slate-800 dark:text-slate-100">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-slate-200/70 bg-slate-50/75 p-3 dark:border-white/10 dark:bg-slate-950/35">
        <div className="mb-4 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-white">
            <User className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">{settings.userFullName}</div>
            <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
              {settings.userRole}
            </div>
          </div>
        </div>

        <nav className="space-y-1">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const active = section === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                  active
                    ? 'bg-sky-500/18 text-sky-700 dark:bg-sky-500/25 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-slate-900/8 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {section === 'system' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="text-xl font-semibold">System Jugaad</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Display, awaaz, taskbar aur animations control karo.
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Roshni (Brightness)</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Screen ki chamak adjust karo</div>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={30}
                    max={100}
                    value={settings.brightness}
                    onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
                    className="w-36 accent-sky-500"
                  />
                  <span className="w-9 text-right text-xs font-medium">{settings.brightness}%</span>
                </div>
              </div>

              <div className="h-px bg-slate-200/70 dark:bg-white/10" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Awaaz (Volume)</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">System sound level</div>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.volume}
                    onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) })}
                    className="w-36 accent-sky-500"
                  />
                  <span className="w-9 text-right text-xs font-medium">{settings.volume}%</span>
                </div>
              </div>

              <div className="h-px bg-slate-200/70 dark:bg-white/10" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Raat Mode (Night Light)</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Aankhon ke liye halki garam screen</div>
                </div>
                <button
                  onClick={() => onUpdateSettings({ nightMode: !settings.nightMode })}
                  className={`h-6 w-11 rounded-full p-0.5 transition ${
                    settings.nightMode ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <div
                    className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.nightMode ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="h-px bg-slate-200/70 dark:bg-white/10" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Smooth Animations</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Window aur menu transitions</div>
                </div>
                <button
                  onClick={() => onUpdateSettings({ animationsEnabled: !settings.animationsEnabled })}
                  className={`h-6 w-11 rounded-full p-0.5 transition ${
                    settings.animationsEnabled ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <div
                    className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.animationsEnabled ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="h-px bg-slate-200/70 dark:bg-white/10" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Taskbar Position</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Icons beech mein ya baayein</div>
                </div>
                <div className="flex rounded-lg border border-slate-300/60 p-0.5 dark:border-white/15">
                  <button
                    onClick={() => onUpdateSettings({ taskbarAlign: 'center' })}
                    className={`rounded-md px-3 py-1 text-xs font-medium ${
                      settings.taskbarAlign === 'center'
                        ? 'bg-sky-500 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Beech Mein
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ taskbarAlign: 'left' })}
                    className={`rounded-md px-3 py-1 text-xs font-medium ${
                      settings.taskbarAlign === 'left'
                        ? 'bg-sky-500 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Baayein
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {section === 'personalize' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-xl font-semibold">Rang aur Wallpaper</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Apni KHIDKI ko apne andaaz mein sajao.
              </p>
            </div>

            {/* Light / Dark */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
              <div className="mb-3 text-sm font-medium">Theme Chuno</div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                    settings.theme === 'light'
                      ? 'border-sky-500 bg-sky-500/10'
                      : 'border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">Ujala Mode (Light)</div>
                    <div className="text-[11px] text-slate-500">Saaf aur roshan</div>
                  </div>
                  {settings.theme === 'light' && <Check className="h-4 w-4 text-sky-500" />}
                </button>
                <button
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                    settings.theme === 'dark'
                      ? 'border-sky-500 bg-sky-500/10'
                      : 'border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">Andhera Mode (Dark)</div>
                    <div className="text-[11px] text-slate-400">Aankhon ke liye aaramdayak</div>
                  </div>
                  {settings.theme === 'dark' && <Check className="h-4 w-4 text-sky-500" />}
                </button>
              </div>
            </div>

            {/* Accent Colors */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
              <div className="mb-3 text-sm font-medium">Highlight Rang</div>
              <div className="flex flex-wrap gap-3">
                {ACCENT_COLORS.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => onUpdateSettings({ accentColor: color.value })}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      settings.accentColor === color.value
                        ? 'border-slate-400 bg-slate-900/8 dark:border-white/40 dark:bg-white/12'
                        : 'border-slate-200/70 dark:border-white/10'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full shadow-sm"
                      style={{ backgroundColor: color.value }}
                    />
                    <span>{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Wallpapers */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
              <div className="mb-3 text-sm font-medium">KHIDKI Wallpapers</div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {KHIDKI_WALLPAPERS.map((wp) => {
                  const active = !settings.customWallpaperPath && settings.wallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      onClick={() =>
                        onUpdateSettings({ wallpaperId: wp.id, customWallpaperPath: null })
                      }
                      className={`overflow-hidden rounded-xl border text-left transition hover:scale-[1.02] ${
                        active ? 'border-sky-500 ring-2 ring-sky-500/30' : 'border-slate-200/70 dark:border-white/10'
                      }`}
                    >
                      <div
                        className="h-20 w-full"
                        style={{ background: wp.previewGradient }}
                      />
                      <div className="bg-white/70 px-2.5 py-2 dark:bg-slate-900/60">
                        <div className="text-xs font-semibold">{wp.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {wp.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {section === 'network' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Wi-Fi aur Bluetooth</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Network aur nearby devices manage karo.
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
                    <Wifi className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Wi-Fi</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {settings.wifiEnabled ? `Connected: ${settings.wifiName}` : 'Band hai'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onUpdateSettings({ wifiEnabled: !settings.wifiEnabled })}
                  className={`h-6 w-11 rounded-full p-0.5 transition ${
                    settings.wifiEnabled ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <div
                    className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.wifiEnabled ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="h-px bg-slate-200/70 dark:bg-white/10" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
                    <Bluetooth className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Bluetooth</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {settings.bluetoothEnabled ? 'Chalu hai — devices dhoondne ke liye ready' : 'Band hai'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() =>
                    onUpdateSettings({ bluetoothEnabled: !settings.bluetoothEnabled })
                  }
                  className={`h-6 w-11 rounded-full p-0.5 transition ${
                    settings.bluetoothEnabled ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <div
                    className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.bluetoothEnabled ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {section === 'accounts' && (
          <div className="max-w-xl space-y-5">
            <div>
              <h2 className="text-xl font-semibold">User Profile</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Apna naam aur optional login PIN set karo.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white/70 p-5 dark:border-white/10 dark:bg-white/5">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Poora Naam
                </label>
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300/80 bg-transparent px-3 py-2 text-sm outline-none focus:border-sky-500 dark:border-white/15"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Login PIN (khali chhodoge to bina PIN ke khulega)
                </label>
                <input
                  type="password"
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value)}
                  placeholder="Optional 4-digit PIN"
                  className="mt-1.5 w-full rounded-lg border border-slate-300/80 bg-transparent px-3 py-2 text-sm outline-none focus:border-sky-500 dark:border-white/15"
                />
              </div>

              <button
                onClick={() => {
                  const first = nameDraft.trim().split(' ')[0] || 'User';
                  onUpdateSettings({
                    userFullName: nameDraft.trim() || 'KHIDKI User',
                    userName: first,
                    pin: pinDraft,
                  });
                  onNotify('Profile Update Hui', 'Aapki profile details save ho gayi hain.', 'Jugaad');
                }}
                className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500"
              >
                Save Karo
              </button>
            </div>
          </div>
        )}

        {section === 'storage' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Storage</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                KHIDKI-OS apna independent folder use karta hai.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-5 dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <HardDrive className="h-7 w-7 text-sky-500" />
                  <div>
                    <div className="text-sm font-semibold">KHIDKI-OS Disk</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {sysInfo?.khidkiRoot || '~/Library/Application Support/KHIDKI-OS'}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  {sysInfo ? formatBytes(sysInfo.khidkiStorageUsedBytes) : '...'} used
                </span>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all"
                  style={{ width: `${storagePct}%` }}
                />
              </div>

              <div className="mt-2 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{storagePct}% bhara hua</span>
                <span>Quota: {sysInfo ? formatBytes(sysInfo.khidkiStorageQuotaBytes) : '10 GB'}</span>
              </div>
            </div>
          </div>
        )}

        {section === 'shortcuts' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Shortcut Keys (MacBook Mapped)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Windows shortcuts ko aapke MacBook ke Command (Cmd), Option (Opt), Control (Ctrl) aur Fn keys par map kiya gaya hai.
              </p>
            </div>

            {[
              {
                title: 'Desktop aur System',
                rows: [
                  { keys: 'Cmd + K  /  Opt + Space', action: 'Shuru menu aur Dhoondo kholo' },
                  { keys: 'Cmd + D', action: 'Desktop Dikhao / Chhupao' },
                  { keys: 'Cmd + Ctrl + Q', action: 'KHIDKI OS Lock Karo' },
                  { keys: 'Cmd + ,', action: 'Jugaad (Settings) kholo' },
                  { keys: 'Cmd + R  /  F5', action: 'Desktop ya Files Taza Karo' },
                  { keys: 'Esc', action: 'Menu ya selection band karo' },
                ],
              },
              {
                title: 'Windows aur Snapping',
                rows: [
                  { keys: 'Cmd + W', action: 'Active window Band Karo' },
                  { keys: 'Cmd + M', action: 'Active window Chhota Karo (Minimize)' },
                  { keys: 'Cmd + Ctrl + F  /  F11', action: 'Active window Bada Karo (Maximize)' },
                  { keys: 'Cmd + Ctrl + Left Arrow', action: 'Window Left Snap' },
                  { keys: 'Cmd + Ctrl + Right Arrow', action: 'Window Right Snap' },
                  { keys: 'Cmd + Ctrl + Up Arrow', action: 'Window Maximize' },
                  { keys: 'Cmd + Ctrl + Down Arrow', action: 'Window Minimize' },
                ],
              },
              {
                title: 'Apps aur Multi-Select',
                rows: [
                  { keys: 'Cmd + E', action: 'Files Explorer kholo' },
                  { keys: 'Cmd + B', action: 'Browser (Chrome) kholo' },
                  { keys: 'Cmd + Shift + T', action: 'Command (Terminal) kholo' },
                  { keys: 'Cmd + Shift + N', action: 'Likho (Notes) kholo' },
                  { keys: 'Cmd + Shift + C', action: 'Hisab (Calculator) kholo' },
                  { keys: 'Cmd + A', action: 'Sab icons / files chuno' },
                  { keys: 'Cmd + Click', action: 'Ek se zyada cheezein chuno' },
                  { keys: 'Shift + Click', action: 'Range select karo' },
                  { keys: 'Cmd + Backspace', action: 'Chuni hui files Kachra mein bhejo' },
                  { keys: 'F1', action: 'Yeh Shortcut Keys page kholo' },
                  { keys: 'F2', action: 'Selected file ka naam badlo' },
                  { keys: 'F3', action: 'Dhoondo (Search) kholo' },
                ],
              },
            ].map((group) => (
              <div
                key={group.title}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/5"
              >
                <div className="border-b border-slate-200/70 bg-black/[0.03] px-4 py-2 text-xs font-semibold dark:border-white/10 dark:bg-white/[0.04]">
                  {group.title}
                </div>
                <div className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {group.rows.map((row) => (
                    <div
                      key={row.keys}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                    >
                      <span className="text-slate-700 dark:text-slate-200">{row.action}</span>
                      <kbd className="shrink-0 rounded-md border border-slate-300/80 bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-800 dark:border-white/15 dark:bg-slate-800 dark:text-slate-100">
                        {row.keys}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {section === 'about' && (
          <div className="max-w-2xl space-y-5">
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-sky-500/12 via-blue-500/10 to-orange-500/12 p-5 dark:border-white/10">
              <KhidkiLogo size={64} />
              <div>
                <h2 className="text-2xl font-bold tracking-wide">KHIDKI OS</h2>
                <p className="text-sm font-medium text-sky-600 dark:text-sky-400">
                  Apni Duniya, Apni Khidki
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Version {settings.version} &bull; Build {settings.buildNumber}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white/70 p-4 text-xs dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center justify-between py-1">
                <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Cpu className="h-4 w-4" /> CPU
                </span>
                <span className="font-medium">
                  {sysInfo ? `${sysInfo.cpuModel} (${sysInfo.cpuCores} cores)` : '...'}
                </span>
              </div>
              <div className="h-px bg-slate-200/70 dark:bg-white/10" />
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">RAM</span>
                <span className="font-medium">
                  {sysInfo
                    ? `${formatBytes(sysInfo.totalMemoryBytes)} (${ramUsedPct}% in use)`
                    : '...'}
                </span>
              </div>
              <div className="h-px bg-slate-200/70 dark:bg-white/10" />
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Language</span>
                <span className="font-medium">Hinglish (English Alphabet)</span>
              </div>
              <div className="h-px bg-slate-200/70 dark:bg-white/10" />
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Uptime</span>
                <span className="font-medium">
                  {sysInfo ? formatUptime(sysInfo.uptimeSeconds) : '...'}
                </span>
              </div>
              <div className="h-px bg-slate-200/70 dark:bg-white/10" />
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Runtime</span>
                <span className="font-medium">
                  Electron {sysInfo?.electronVersion || '-'} &bull; Node {sysInfo?.nodeVersion || '-'}
                </span>
              </div>
            </div>

            <div>
              <button
                onClick={toggleLogs}
                className="flex items-center gap-2 rounded-lg border border-slate-300/70 px-3 py-1.5 text-xs font-medium hover:bg-slate-900/8 dark:border-white/15 dark:hover:bg-white/10"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>{showLogs ? 'Logs Chhupao' : 'System Logs Dekho'}</span>
              </button>
              {showLogs && (
                <pre className="mt-3 max-h-48 overflow-auto rounded-xl bg-[#0c111d] p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
                  {logs || 'Koi logs abhi available nahi hain.'}
                </pre>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
