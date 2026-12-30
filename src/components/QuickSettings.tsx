import React from 'react';
import {
  Bluetooth,
  Moon,
  Settings,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  BellOff,
  Sparkles,
  BatteryCharging,
} from 'lucide-react';
import { KhidkiSettings } from '../types/khidki';

interface QuickSettingsProps {
  settings: KhidkiSettings;
  onUpdateSettings: (patch: Partial<KhidkiSettings>) => void;
  onOpenJugaad: () => void;
  onClose: () => void;
}

export const QuickSettings: React.FC<QuickSettingsProps> = ({
  settings,
  onUpdateSettings,
  onOpenJugaad,
  onClose,
}) => {
  const tiles = [
    {
      label: 'Wi-Fi',
      active: settings.wifiEnabled,
      icon: Wifi,
      onClick: () => onUpdateSettings({ wifiEnabled: !settings.wifiEnabled }),
    },
    {
      label: 'Bluetooth',
      active: settings.bluetoothEnabled,
      icon: Bluetooth,
      onClick: () => onUpdateSettings({ bluetoothEnabled: !settings.bluetoothEnabled }),
    },
    {
      label: 'Raat Mode',
      active: settings.nightMode,
      icon: Sparkles,
      onClick: () => onUpdateSettings({ nightMode: !settings.nightMode }),
    },
    {
      label: 'Dhyan Mode',
      active: settings.focusAssist,
      icon: BellOff,
      onClick: () => onUpdateSettings({ focusAssist: !settings.focusAssist }),
    },
    {
      label: settings.theme === 'dark' ? 'Andhera' : 'Ujala',
      active: settings.theme === 'dark',
      icon: settings.theme === 'dark' ? Moon : Sun,
      onClick: () =>
        onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' }),
    },
    {
      label: 'Animations',
      active: settings.animationsEnabled,
      icon: Sparkles,
      onClick: () =>
        onUpdateSettings({ animationsEnabled: !settings.animationsEnabled }),
    },
  ];

  return (
    <div
      className="win11-flyout fixed bottom-[60px] right-3 z-[900] w-[360px] max-w-[94vw] overflow-hidden rounded-lg animate-flyout-up"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="p-5">
        <div className="grid grid-cols-3 gap-x-3 gap-y-4">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.label}
                onClick={tile.onClick}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <div
                  className={`flex h-12 w-full items-center justify-center rounded-[5px] border transition ${
                    tile.active
                      ? 'border-transparent text-white shadow-sm'
                      : 'border-black/[0.08] bg-white/75 text-slate-800 hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.07] dark:text-slate-100 dark:hover:bg-white/[0.12]'
                  }`}
                  style={tile.active ? { backgroundColor: settings.accentColor } : undefined}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <span className="text-[11px] font-normal text-slate-800 dark:text-slate-100">
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sliders */}
        <div className="mt-6 space-y-4 px-1">
          <div className="flex items-center gap-3">
            <Sun className="h-4 w-4 shrink-0 text-slate-700 dark:text-slate-300" />
            <input
              type="range"
              min={30}
              max={100}
              value={settings.brightness}
              onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
              className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-slate-300 accent-[#0078d4] dark:bg-slate-600"
              aria-label="Roshni"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                onUpdateSettings({ volume: settings.volume === 0 ? 60 : 0 })
              }
              className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              title="Awaaz"
            >
              {settings.volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.volume}
              onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) })}
              className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-slate-300 accent-[#0078d4] dark:bg-slate-600"
              aria-label="Awaaz"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex h-12 items-center justify-between border-t border-black/[0.07] bg-black/[0.04] px-5 dark:border-white/[0.07] dark:bg-black/25">
        <span className="flex items-center gap-1.5 text-[12px] text-slate-700 dark:text-slate-200">
          <BatteryCharging className="h-4 w-4 text-emerald-500" />
          92%
        </span>
        <button
          onClick={() => {
            onClose();
            onOpenJugaad();
          }}
          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          title="Jugaad Kholo"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
