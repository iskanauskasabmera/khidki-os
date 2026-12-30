import React, { useCallback, useEffect, useState } from 'react';
import { Folder, FileText, RotateCcw, Trash2, RefreshCw } from 'lucide-react';
import { TrashItem } from '../types/khidki';
import { khidkiService } from '../services/khidkiService';
import { formatRelativeTime } from '../utils/format';

interface KachraAppProps {
  onNotify: (title: string, message: string, app?: string) => void;
}

export const KachraApp: React.FC<KachraAppProps> = ({ onNotify }) => {
  const [items, setItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await khidkiService.trash.list();
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const restore = async (item: TrashItem) => {
    await khidkiService.trash.restore(item.id);
    await load();
    onNotify('Wapas Aa Gaya', `"${item.name}" apni asli jagah par restore ho gaya.`, 'Kachra');
  };

  const removeForever = async (item: TrashItem) => {
    await khidkiService.trash.deletePermanent(item.id);
    await load();
    onNotify('Pakka Hat Gaya', `"${item.name}" hamesha ke liye delete ho gaya.`, 'Kachra');
  };

  const emptyAll = async () => {
    await khidkiService.trash.empty();
    await load();
    onNotify('Kachra Saaf Hua', 'Recycle Bin ab poori tarah khali hai.', 'Kachra');
  };

  return (
    <div className="flex h-full w-full flex-col text-slate-800 dark:text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-200/70 bg-white/60 px-4 py-2.5 dark:border-white/10 dark:bg-slate-900/45">
        <div className="flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-slate-500" />
          <span className="text-sm font-semibold">Kachra (Recycle Bin)</span>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {items.length} items
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-slate-900/8 dark:hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Taza Karo
          </button>
          <button
            onClick={emptyAll}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-rose-500 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Kachra Khali Karo
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
            <Trash2 className="mb-2 h-12 w-12 opacity-25" />
            <p className="text-sm font-medium">Kachra bilkul saaf hai!</p>
            <p className="mt-1 text-xs">Delete ki gayi files yahan dikhengi.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.isDirectory ? (
                    <Folder className="h-5 w-5 shrink-0 fill-amber-400/90 text-amber-500" />
                  ) : (
                    <FileText className="h-5 w-5 shrink-0 text-sky-500" />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold">{item.name}</div>
                    <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                      {item.originalPath} &bull; {formatRelativeTime(item.deletedAt)}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => restore(item)}
                    className="flex items-center gap-1 rounded-lg bg-sky-500/15 px-2.5 py-1.5 text-xs font-medium text-sky-600 transition hover:bg-sky-500/25 dark:text-sky-400"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Wapas Lao
                  </button>
                  <button
                    onClick={() => removeForever(item)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-500 transition hover:bg-rose-500/15"
                  >
                    Pakka Hatao
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
