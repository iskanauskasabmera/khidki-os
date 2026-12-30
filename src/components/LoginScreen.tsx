import React, { useEffect, useState } from 'react';
import { ArrowRight, Power, RotateCcw, User, Wifi } from 'lucide-react';
import { KhidkiSettings } from '../types/khidki';
import { formatDateFull, formatTimeClock } from '../utils/format';

interface LoginScreenProps {
  settings: KhidkiSettings;
  wallpaperStyle: React.CSSProperties;
  onUnlock: () => void;
  onShutdown: () => void;
  onRestart: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  settings,
  wallpaperStyle,
  onUnlock,
  onShutdown,
  onRestart,
}) => {
  const [now, setNow] = useState(new Date());
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');
  const [unlockedView, setUnlockedView] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!unlockedView && (e.key === 'Enter' || e.key === ' ')) {
        setUnlockedView(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [unlockedView]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (settings.pin && pinInput !== settings.pin) {
      setError('Galat PIN hai, dobara koshish karo.');
      return;
    }
    setError('');
    onUnlock();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-between overflow-hidden text-white select-none animate-fade-in"
      style={wallpaperStyle}
      onClick={() => {
        if (!unlockedView) setUnlockedView(true);
      }}
    >
      {/* Windows 11 lock blur overlay */}
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          unlockedView
            ? 'bg-black/32 backdrop-blur-2xl'
            : 'bg-black/10 backdrop-blur-0'
        }`}
      />

      {!unlockedView ? (
        /* Lock Screen: crisp centered Windows 11 clock & date */
        <div className="relative z-10 mt-20 flex flex-col items-center text-center">
          <div className="text-[96px] font-semibold leading-none tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
            {formatTimeClock(now).replace(/\s?(AM|PM|am|pm)/, '')}
          </div>
          <div className="mt-3 text-xl font-medium text-white/95 drop-shadow">
            {formatDateFull(now)}
          </div>
          <div className="mt-16 rounded-full bg-black/25 px-4 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md">
            Click karo ya Enter dabayein
          </div>
        </div>
      ) : (
        /* Sign-In Screen: centered circular avatar + sleek translucent pill */
        <div
          className="relative z-10 my-auto flex flex-col items-center animate-fade-in"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex h-36 w-36 items-center justify-center rounded-full border border-white/25 bg-white/15 shadow-2xl backdrop-blur-xl">
            <User className="h-16 w-16 text-white/90" strokeWidth={1.5} />
          </div>

          <h2 className="mt-5 text-[28px] font-semibold tracking-tight drop-shadow">
            {settings.userFullName}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col items-center gap-3">
            {settings.pin ? (
              <div className="flex h-9 w-64 items-center overflow-hidden rounded-[4px] border border-white/30 bg-black/45 px-3 backdrop-blur-xl focus-within:border-[#60cdff] focus-within:bg-black/60">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setError('');
                  }}
                  placeholder="PIN"
                  autoFocus
                  className="w-full bg-transparent text-sm text-white placeholder-white/60 outline-none"
                />
                <button
                  type="submit"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] bg-white/15 text-white transition hover:bg-white/25"
                  title="Andar Chalo"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="submit"
                className="flex h-9 items-center gap-2 rounded-[4px] border border-white/35 bg-white/18 px-9 text-sm font-medium text-white shadow-md backdrop-blur-md transition hover:bg-white/28 active:scale-[0.98]"
              >
                <span>Andar Chalo</span>
              </button>
            )}

            {error && (
              <p className="text-xs font-medium text-rose-300 drop-shadow">
                {error}
              </p>
            )}
          </form>
        </div>
      )}

      {/* Windows 11 bottom-right icon controls */}
      <div
        className="relative z-10 flex w-full items-center justify-end gap-1 px-6 pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex h-9 w-9 items-center justify-center rounded-[4px] text-white/90 hover:bg-white/15"
          title={settings.wifiEnabled ? `Wi-Fi: ${settings.wifiName}` : 'Wi-Fi band hai'}
        >
          <Wifi className="h-4 w-4" />
        </div>
        <button
          onClick={onRestart}
          className="flex h-9 w-9 items-center justify-center rounded-[4px] text-white/90 transition hover:bg-white/15"
          title="Dobara Chalu"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          onClick={onShutdown}
          className="flex h-9 w-9 items-center justify-center rounded-[4px] text-white/90 transition hover:bg-[#c42b1c]"
          title="Band Karo"
        >
          <Power className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
