import React, { useEffect, useState } from 'react';
import { KhidkiLogo } from './KhidkiIcons';

interface BootScreenProps {
  onComplete: () => void;
}

const BOOT_MESSAGES = [
  'KHIDKI OS chalu ho raha hai...',
  'Files aur settings load ho rahi hain...',
  'Swagat hai — taiyaari poori!',
];

export const BootScreen: React.FC<BootScreenProps> = ({ onComplete }) => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setMsgIndex(1), 600);
    const t2 = setTimeout(() => setMsgIndex(2), 1250);
    const t3 = setTimeout(() => onComplete(), 1850);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white select-none">
      <div className="flex flex-col items-center">
        <KhidkiLogo size={88} className="drop-shadow-[0_0_24px_rgba(56,189,248,0.28)]" />

        <div className="mt-6 text-lg font-medium tracking-[0.26em] text-white/95">
          KHIDKI OS
        </div>

        {/* Classic Windows 11 spinning dot ring */}
        <div className="mt-16 win11-spinner" aria-label="Loading">
          {[0, 36, 72, 108, 144, 180].map((deg, idx) => (
            <span
              key={deg}
              style={{
                transform: `rotate(${deg}deg) translateY(-14px)`,
                opacity: 1 - idx * 0.14,
              }}
            />
          ))}
        </div>

        <p className="mt-6 text-xs text-white/60 transition-opacity duration-300">
          {BOOT_MESSAGES[msgIndex]}
        </p>
      </div>

      <div className="absolute bottom-7 text-[11px] tracking-wide text-white/35">
        Apni Duniya, Apni Khidki
      </div>
    </div>
  );
};
