import React, { useEffect, useRef, useState } from 'react';
import { Camera, FlipHorizontal, Images, Sparkles, RefreshCw } from 'lucide-react';
import { khidkiService } from '../services/khidkiService';

interface TasveerAppProps {
  onOpenYaadein: () => void;
  onNotify: (title: string, message: string, app?: string) => void;
}

const FILTERS = [
  { id: 'none', name: 'Asli', css: 'none' },
  { id: 'warm', name: 'Dhoop', css: 'sepia(0.35) saturate(1.25) brightness(1.05)' },
  { id: 'cool', name: 'Thanda', css: 'hue-rotate(15deg) saturate(1.15) brightness(1.02)' },
  { id: 'bw', name: 'Black & White', css: 'grayscale(1) contrast(1.12)' },
  { id: 'vintage', name: 'Purani Yaad', css: 'sepia(0.6) contrast(0.95) brightness(0.98)' },
];

export const TasveerApp: React.FC<TasveerAppProps> = ({ onOpenYaadein, onNotify }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [mirror, setMirror] = useState(true);
  const [filterId, setFilterId] = useState('none');
  const [flash, setFlash] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];

  const startCamera = async () => {
    setCameraError(null);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(media);
      if (videoRef.current) {
        videoRef.current.srcObject = media;
      }
    } catch {
      setCameraError(
        'Camera abhi available nahi hai. Aap neeche se KHIDKI Studio postcard tasveer kheench sakte ho!'
      );
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      setStream((curr) => {
        curr?.getTracks().forEach((t) => t.stop());
        return null;
      });
    };
  }, []);

  const capturePhoto = async () => {
    if (saving) return;
    setSaving(true);
    setFlash(true);
    setTimeout(() => setFlash(false), 180);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 1280;
    const h = 720;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (stream && videoRef.current && videoRef.current.readyState >= 2) {
      ctx.save();
      ctx.filter = activeFilter.css;
      if (mirror) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(videoRef.current, 0, 0, w, h);
      ctx.restore();
    } else {
      // Fallback: create a stylish KHIDKI Studio snapshot
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#0f2a5c');
      grad.addColorStop(0.55, '#2563eb');
      grad.addColorStop(1, '#f97316');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(980, 200, 190, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px system-ui, sans-serif';
      ctx.fillText('KHIDKI OS Moment', 74, 540);
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = '26px system-ui, sans-serif';
      ctx.fillText(
        `Apni Duniya, Apni Khidki  •  ${new Date().toLocaleString('en-IN')}`,
        74,
        595
      );
    }

    const dataUrl = canvas.toDataURL('image/png');
    const fileName = `Tasveer_${Date.now()}.png`;
    await khidkiService.fs.writeBase64(`Users/Default/Pictures/${fileName}`, dataUrl);
    setLastSaved(dataUrl);
    setSaving(false);
    onNotify('Tasveer Save Hui', `"${fileName}" Yaadein gallery mein aa gayi hai.`, 'Tasveer');
  };

  return (
    <div className="flex h-full w-full flex-col bg-[#090d16] text-white">
      {/* Viewfinder */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
        {cameraError ? (
          <div className="flex max-w-md flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400">
              <Sparkles className="h-8 w-8" />
            </div>
            <h3 className="text-base font-semibold">KHIDKI Studio Mode</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{cameraError}</p>
            <button
              onClick={startCamera}
              className="mt-4 flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-xs font-medium hover:bg-white/20"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Camera Dobara Try Karo
            </button>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
            style={{
              transform: mirror ? 'scaleX(-1)' : 'none',
              filter: activeFilter.css,
            }}
          />
        )}

        {/* Shutter Flash */}
        {flash && <div className="pointer-events-none absolute inset-0 bg-white/90" />}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Filters strip */}
      <div className="flex items-center justify-center gap-2 border-t border-white/10 bg-[#0d1320] px-4 py-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilterId(f.id)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              filterId === f.id
                ? 'bg-sky-500 text-white'
                : 'bg-white/8 text-slate-300 hover:bg-white/15'
            }`}
          >
            {f.name}
          </button>
        ))}
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between bg-[#090d16] px-6 py-4">
        <button
          onClick={onOpenYaadein}
          className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium transition hover:bg-white/18"
        >
          {lastSaved ? (
            <img src={lastSaved} alt="Last capture" className="h-7 w-7 rounded-md object-cover" />
          ) : (
            <Images className="h-4.5 w-4.5 text-sky-400" />
          )}
          <span>Yaadein Kholo</span>
        </button>

        <button
          onClick={capturePhoto}
          disabled={saving}
          title="Tasveer Kheecho"
          className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/80 bg-white/15 transition hover:scale-105 active:scale-95 disabled:opacity-60"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900">
            <Camera className="h-5 w-5" />
          </div>
        </button>

        <button
          onClick={() => setMirror((v) => !v)}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
            mirror ? 'bg-sky-500/25 text-sky-300' : 'bg-white/10 text-slate-300 hover:bg-white/15'
          }`}
        >
          <FlipHorizontal className="h-4 w-4" />
          <span>Mirror</span>
        </button>
      </div>
    </div>
  );
};
