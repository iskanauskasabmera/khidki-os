import React, { useEffect, useRef } from 'react';
import { ContextMenuItem } from '../types/khidki';

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, items, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const menuWidth = 220;
  const estHeight = items.length * 34 + 12;
  const clampedX = Math.min(x, window.innerWidth - menuWidth - 10);
  const clampedY = Math.min(y, window.innerHeight - estHeight - 56);

  return (
    <div
      ref={ref}
      className="fixed z-[9999] min-w-[210px] rounded-xl border border-slate-300/60 bg-white/88 p-1.5 shadow-win-menu backdrop-blur-2xl animate-fade-in dark:border-white/15 dark:bg-slate-900/90"
      style={{ left: Math.max(8, clampedX), top: Math.max(8, clampedY) }}
    >
      {items.map((item, idx) =>
        item.divider ? (
          <div key={`div-${idx}`} className="my-1 h-px bg-slate-200 dark:bg-white/10" />
        ) : (
          <button
            key={item.label + idx}
            disabled={item.disabled}
            onClick={() => {
              if (!item.disabled) {
                item.onClick?.();
                onClose();
              }
            }}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-[13px] transition ${
              item.disabled
                ? 'cursor-not-allowed opacity-40'
                : item.danger
                  ? 'text-rose-600 hover:bg-rose-500/15 dark:text-rose-400'
                  : 'text-slate-800 hover:bg-slate-900/10 dark:text-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <span>{item.label}</span>
            {item.shortcut && (
              <span className="ml-4 text-[11px] text-slate-400">{item.shortcut}</span>
            )}
          </button>
        )
      )}
    </div>
  );
};
