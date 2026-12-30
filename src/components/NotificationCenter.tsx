import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { NotificationItem } from '../types/khidki';
import { formatDateFull, formatRelativeTime } from '../utils/format';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onMarkAllRead: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onDismiss,
  onClearAll,
  onMarkAllRead,
}) => {
  const [today, setToday] = useState(new Date());

  useEffect(() => {
    onMarkAllRead();
    const id = setInterval(() => setToday(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div
      className="fixed bottom-[60px] right-3 z-[900] flex max-h-[82vh] w-[348px] max-w-[94vw] flex-col gap-3 animate-flyout-up"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Notifications card */}
      <div className="win11-flyout flex max-h-[340px] flex-col overflow-hidden rounded-lg">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="h-3.5 w-3.5 text-[#0078d4]" />
            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
              Soochanaayein
            </span>
          </div>
          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="rounded-[4px] border border-black/[0.08] bg-white/75 px-2.5 py-0.5 text-[11px] text-slate-700 transition hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.08] dark:text-slate-200 dark:hover:bg-white/[0.12]"
            >
              Sab Saaf Karo
            </button>
          )}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
          {notifications.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Koi nayi soochana nahi hai.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="group relative rounded-md border border-black/[0.07] bg-white/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.05]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {n.app}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">
                      {formatRelativeTime(n.time)}
                    </span>
                    <button
                      onClick={() => onDismiss(n.id)}
                      className="rounded p-0.5 text-slate-400 opacity-0 transition hover:bg-black/10 group-hover:opacity-100 dark:hover:bg-white/10"
                      title="Hatao"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="mt-1 text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                  {n.title}
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {n.message}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Calendar card */}
      <div className="win11-flyout rounded-lg p-4">
        <div className="mb-3">
          <div className="text-[12px] text-slate-500 dark:text-slate-400">
            {formatDateFull(today)}
          </div>
          <div className="mt-1 text-[14px] font-semibold text-slate-800 dark:text-slate-100">
            {monthLabel}
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((d) => (
            <div key={d} className="pb-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">
              {d}
            </div>
          ))}
          {Array.from({ length: firstDay }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const isToday = day === today.getDate();
            return (
              <div
                key={day}
                className={`flex h-8 w-8 items-center justify-center justify-self-center rounded-full text-[12px] ${
                  isToday
                    ? 'bg-[#0078d4] font-semibold text-white'
                    : 'text-slate-800 hover:bg-black/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.08]'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
