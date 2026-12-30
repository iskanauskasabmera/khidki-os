import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  Wallpaper,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { khidkiService } from '../services/khidkiService';
import { formatBytes, isImageFile } from '../utils/format';

interface YaadeinAppProps {
  onSetWallpaper: (dataUrl: string, name: string) => void;
  onNotify: (title: string, message: string, app?: string) => void;
}

interface GalleryItem {
  name: string;
  path: string;
  size: number;
  dataUrl: string;
}

export const YaadeinApp: React.FC<YaadeinAppProps> = ({ onSetWallpaper, onNotify }) => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const files = await khidkiService.fs.list('Users/Default/Pictures');
      const images = files.filter((f) => !f.isDirectory && isImageFile(f.name));
      const loaded = await Promise.all(
        images.map(async (img) => ({
          name: img.name,
          path: img.path,
          size: img.size,
          dataUrl: await khidkiService.fs.readDataUrl(img.path),
        }))
      );
      setItems(loaded);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  const handleDelete = async (item: GalleryItem) => {
    await khidkiService.fs.moveToTrash(item.path);
    setActiveIndex(null);
    await loadPhotos();
    onNotify('Kachra mein Bheja', `"${item.name}" Kachra mein chala gaya.`, 'Yaadein');
  };

  return (
    <div className="flex h-full w-full flex-col text-slate-800 dark:text-slate-100">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200/70 bg-white/60 px-4 py-2.5 dark:border-white/10 dark:bg-slate-900/45">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-sky-500" />
          <span className="text-sm font-semibold">Yaadein Gallery</span>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {items.length} tasveerein
          </span>
        </div>
        <button
          onClick={loadPhotos}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-slate-900/8 dark:hover:bg-white/10"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Taza Karo
        </button>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Tasveerein load ho rahi hain...
          </div>
        ) : items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
            <ImageIcon className="mb-2 h-12 w-12 opacity-30" />
            <p className="text-sm font-medium">Abhi koi tasveer nahi hai.</p>
            <p className="mt-1 text-xs">Tasveer camera app se photo kheencho!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item, idx) => (
              <button
                key={item.path}
                onClick={() => {
                  setActiveIndex(idx);
                  setZoom(1);
                }}
                className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200/80 bg-slate-900 shadow-sm transition hover:scale-[1.02] dark:border-white/10"
              >
                <img
                  src={item.dataUrl}
                  alt={item.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 pb-2 pt-6 text-left">
                  <div className="truncate text-xs font-medium text-white">
                    {item.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ')}
                  </div>
                  <div className="text-[10px] text-white/75">{formatBytes(item.size)}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Viewer */}
      {activeItem && activeIndex !== null && (
        <div className="absolute inset-0 z-30 flex flex-col bg-slate-950/95 text-white backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <span className="truncate text-xs font-medium">{activeItem.name}</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
                className="rounded-lg p-1.5 hover:bg-white/10"
                title="Chhota Dekho"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-11 text-center text-[11px]">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(2.4, z + 0.2))}
                className="rounded-lg p-1.5 hover:bg-white/10"
                title="Bada Dekho"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                onClick={() => onSetWallpaper(activeItem.dataUrl, activeItem.name)}
                className="ml-2 flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium hover:bg-sky-500"
              >
                <Wallpaper className="h-3.5 w-3.5" />
                Wallpaper Set Karo
              </button>
              <button
                onClick={() => handleDelete(activeItem)}
                className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/20"
                title="Kachra mein Bhejo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActiveIndex(null)}
                className="rounded-lg p-1.5 hover:bg-white/10"
                title="Band Karo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-6">
            {items.length > 1 && (
              <button
                onClick={() => {
                  setActiveIndex((activeIndex - 1 + items.length) % items.length);
                  setZoom(1);
                }}
                className="absolute left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={activeItem.dataUrl}
              alt={activeItem.name}
              style={{ transform: `scale(${zoom})` }}
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl transition-transform duration-200"
            />

            {items.length > 1 && (
              <button
                onClick={() => {
                  setActiveIndex((activeIndex + 1) % items.length);
                  setZoom(1);
                }}
                className="absolute right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
